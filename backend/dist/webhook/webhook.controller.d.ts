import { ClientProxy } from '@nestjs/microservices';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
export declare class WebhookController {
    private readonly prisma;
    private readonly client;
    private readonly logger;
    constructor(prisma: PrismaService, client: ClientProxy);
    private verifySignature;
    handleGithubWebhook(request: Request, response: Response, signature?: string, event?: string): Promise<Response<any, Record<string, any>>>;
}
