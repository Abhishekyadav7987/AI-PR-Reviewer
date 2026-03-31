"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ReviewWorker_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewWorker = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_service_1 = require("../ai/ai.service");
const github_service_1 = require("./github.service");
let ReviewWorker = ReviewWorker_1 = class ReviewWorker {
    prisma;
    aiService;
    githubService;
    logger = new common_1.Logger(ReviewWorker_1.name);
    constructor(prisma, aiService, githubService) {
        this.prisma = prisma;
        this.aiService = aiService;
        this.githubService = githubService;
    }
    async handleReviewRequested(data) {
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
            const reviewResult = await this.aiService.reviewCode(pr.title, files.map((f) => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions,
                deletions: f.deletions,
                patch: f.patch,
            })));
            this.logger.log(`Ollama AI returned the review successfully! Saving to database...`);
            await this.prisma.review.update({
                where: { id: reviewId },
                data: {
                    status: "COMPLETED",
                    summary: reviewResult.summary,
                    riskScore: reviewResult.riskScore,
                    comments: reviewResult.comments,
                },
            });
            this.logger.log(`Review ${reviewId} successfully completed.`);
        }
        catch (e) {
            this.logger.error(`Failed executing review ${reviewId}:`, e.stack);
            await this.markFailed(reviewId, e.message || "Unknown error occurred");
        }
    }
    async markFailed(reviewId, error) {
        try {
            await this.prisma.review.update({
                where: { id: reviewId },
                data: { status: "FAILED", error },
            });
        }
        catch (e) {
            this.logger.error(`Failed to mark review ${reviewId} as FAILED:`, e.stack);
        }
    }
};
exports.ReviewWorker = ReviewWorker;
__decorate([
    (0, microservices_1.EventPattern)('review.requested'),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewWorker.prototype, "handleReviewRequested", null);
exports.ReviewWorker = ReviewWorker = ReviewWorker_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService,
        github_service_1.GithubService])
], ReviewWorker);
//# sourceMappingURL=review.worker.js.map