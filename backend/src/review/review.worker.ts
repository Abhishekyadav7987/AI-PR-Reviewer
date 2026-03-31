import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { GithubService } from './github.service';

export interface ReviewRequestedEvent {
  reviewId: string;
  repositoryId: string;
  prNumber: number;
  userId: string;
}

@Controller()
export class ReviewWorker {
  private readonly logger = new Logger(ReviewWorker.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly githubService: GithubService,
  ) {}

  @EventPattern('review.requested')
  async handleReviewRequested(@Payload() data: ReviewRequestedEvent) {
    this.logger.log(`Processing review.requested job for review ID: ${data.reviewId}`);
    const { reviewId, repositoryId, prNumber, userId } = data;

    try {
      await this.prisma.review.update({
        where: { id: reviewId },
        data: { status: "PROCESSING" },
      });

      const repository = await this.prisma.repository.findUnique({
        where: { id: repositoryId },
      });

      if (!repository) {
        await this.markFailed(reviewId, "No repository found");
        return;
      }

      const accessToken = await this.githubService.getGitHubAccessToken(userId);

      if (!accessToken) {
        await this.markFailed(reviewId, "GitHub access token not found");
        return;
      }

      const [owner, repo] = repository.fullName.split("/");
      if (!owner || !repo) {
        await this.markFailed(reviewId, "Invalid repository name");
        return;
      }

      this.logger.log(`Fetching files for PR #${prNumber} from GitHub...`);
      const files = await this.githubService.fetchPullRequestFiles(accessToken, owner, repo, prNumber);
      const pr = await this.githubService.fetchPullRequest(accessToken, owner, repo, prNumber);

      this.logger.log(`Successfully fetched ${files.length} changed files. Sending diff to local Ollama AI (This may take 30-60 seconds depending on your hardware!)...`);

      const reviewResult = await this.aiService.reviewCode(
        pr.title,
        files.map((f) => ({
          filename: f.filename,
          status: f.status,
          additions: f.additions,
          deletions: f.deletions,
          patch: f.patch,
        })),
      );

      this.logger.log(`Ollama AI returned the review successfully! Saving to database...`);

      await this.prisma.review.update({
        where: { id: reviewId },
        data: {
          status: "COMPLETED",
          summary: reviewResult.summary,
          riskScore: reviewResult.riskScore,
          comments: reviewResult.comments as any,
        },
      });

      this.logger.log(`Review ${reviewId} successfully completed.`);
    } catch (e: any) {
      this.logger.error(`Failed executing review ${reviewId}:`, e.stack);
      await this.markFailed(reviewId, e.message || "Unknown error occurred");
    }
  }

  private async markFailed(reviewId: string, error: string) {
    try {
      await this.prisma.review.update({
        where: { id: reviewId },
        data: { status: "FAILED", error },
      });
    } catch (e) {
      this.logger.error(`Failed to mark review ${reviewId} as FAILED:`, (e as Error).stack);
    }
  }
}
