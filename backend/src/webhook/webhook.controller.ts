import { Controller, Post, Req, Res, Headers, HttpStatus, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import type { Request, Response } from 'express';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

interface PullRequestPayload {
  action: string;
  number: number;
  pull_request: {
    id: number;
    number: number;
    title: string;
    html_url: string;
    state: string;
    draft: boolean;
  };
  repository: {
    id: number;
    full_name: string;
  };
}

@Controller('api/webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy,
  ) {}

  private verifySignature(payload: string, signature: string | undefined): boolean {
    const secret = process.env.GITHUB_WEBHOOK_SECRET;
    if (!secret) {
      this.logger.warn("GITHUB_WEBHOOK_SECRET not set, skipping verification");
      return true;
    }

    if (!signature) {
      return false;
    }

    const hmac = crypto.createHmac("sha256", secret);
    const digest = "sha256=" + hmac.update(payload).digest("hex");

    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
  }

  @Post('github')
  async handleGithubWebhook(
    @Req() request: Request,
    @Res() response: Response,
    @Headers('x-hub-signature-256') signature?: string,
    @Headers('x-github-event') event?: string,
  ) {
    // Need raw body for HMAC verification. For NestJS, usually we configure raw body in main.ts
    // For simplicity here, assuming request.body is an object or request.rawBody is available
    const rawBody = (request as any).rawBody || JSON.stringify(request.body);
    
    if (!this.verifySignature(rawBody, signature)) {
      return response.status(HttpStatus.UNAUTHORIZED).json({ error: "Invalid signature" });
    }

    if (event !== "pull_request") {
      return response.status(HttpStatus.OK).json({ message: "Event ignored" });
    }

    const data = request.body as PullRequestPayload;

    if (!["opened", "synchronize", "reopened"].includes(data.action)) {
      return response.status(HttpStatus.OK).json({ message: `Action '${data.action}' ignored` });
    }

    if (data.pull_request.draft) {
      return response.status(HttpStatus.OK).json({ message: "Draft PR ignored" });
    }

    const repository = await this.prisma.repository.findUnique({
      where: { githubId: data.repository.id },
      include: { user: true },
    });

    if (!repository) {
      return response.status(HttpStatus.OK).json({ message: "Repository not connected" });
    }

    const existingReview = await this.prisma.review.findFirst({
      where: {
        repositoryId: repository.id,
        prNumber: data.pull_request.number,
        status: { in: ["PENDING", "PROCESSING"] },
      },
    });

    if (existingReview) {
      return response.status(HttpStatus.OK).json({ message: "Review already in progress" });
    }

    const review = await this.prisma.review.create({
      data: {
        repositoryId: repository.id,
        userId: repository.userId,
        prNumber: data.pull_request.number,
        prTitle: data.pull_request.title,
        prUrl: data.pull_request.html_url,
        status: "PENDING",
      },
    });

    // Fire & Forget event to RabbitMQ
    this.client.emit('review.requested', {
      reviewId: review.id,
      repositoryId: repository.id,
      prNumber: data.pull_request.number,
      userId: repository.userId,
    });

    this.logger.log(`Emitted review.requested event for Review ${review.id}`);

    return response.status(HttpStatus.OK).json({ message: "Review triggered", reviewId: review.id });
  }
}
