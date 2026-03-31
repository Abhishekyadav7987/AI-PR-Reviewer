import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { GithubService } from './github.service';
export interface ReviewRequestedEvent {
    reviewId: string;
    repositoryId: string;
    prNumber: number;
    userId: string;
}
export declare class ReviewWorker {
    private readonly prisma;
    private readonly aiService;
    private readonly githubService;
    private readonly logger;
    constructor(prisma: PrismaService, aiService: AiService, githubService: GithubService);
    handleReviewRequested(data: ReviewRequestedEvent): Promise<void>;
    private markFailed;
}
