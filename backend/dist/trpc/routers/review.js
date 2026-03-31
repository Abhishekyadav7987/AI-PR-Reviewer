"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
const microservices_1 = require("@nestjs/microservices");
const github_utils_1 = require("../github-utils");
const rabbitClient = microservices_1.ClientProxyFactory.create({
    transport: 5,
    options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
        queue: 'reviewer_queue',
        queueOptions: { durable: true },
    },
});
exports.reviewRouter = (0, trpc_1.createTRPCRouter)({
    trigger: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string(),
        prNumber: zod_1.z.number(),
    }))
        .mutation(async ({ ctx, input }) => {
        const repository = await ctx.db.repository.findUnique({
            where: { id: input.repositoryId, userId: ctx.user.id },
        });
        if (!repository) {
            throw new server_1.TRPCError({
                code: "NOT_FOUND",
                message: "Repository not found",
            });
        }
        const accessToken = await (0, github_utils_1.getGitHubAccessToken)(ctx.user.id);
        if (!accessToken) {
            throw new server_1.TRPCError({
                code: "PRECONDITION_FAILED",
                message: "GitHub account not connected",
            });
        }
        const [owner, repo] = repository.fullName.split("/");
        if (!owner || !repo) {
            throw new server_1.TRPCError({
                code: "BAD_REQUEST",
                message: "Invalid repository name",
            });
        }
        const pr = await (0, github_utils_1.fetchPullRequest)(accessToken, owner, repo, input.prNumber);
        const review = await ctx.db.review.create({
            data: {
                repositoryId: repository.id,
                userId: ctx.user.id,
                prNumber: pr.number,
                prTitle: pr.title,
                prUrl: pr.html_url,
                status: "PENDING",
            },
        });
        rabbitClient.emit('review.requested', {
            reviewId: review.id,
            repositoryId: repository.id,
            prNumber: pr.number,
            userId: ctx.user.id,
        });
        return { reviewId: review.id };
    }),
    get: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.string() }))
        .query(async ({ ctx, input }) => {
        const review = await ctx.db.review.findUnique({
            where: { id: input.id, userId: ctx.user.id },
            include: { repository: true },
        });
        if (!review) {
            throw new server_1.TRPCError({
                code: "NOT_FOUND",
                message: "Review not found",
            });
        }
        return review;
    }),
    list: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string().optional(),
        limit: zod_1.z.number().min(1).max(50).default(20),
    }))
        .query(async ({ ctx, input }) => {
        const reviews = await ctx.db.review.findMany({
            where: {
                userId: ctx.user.id,
                ...(input.repositoryId && { repositoryId: input.repositoryId }),
            },
            include: { repository: true },
            orderBy: { createdAt: "desc" },
            take: input.limit,
        });
        return reviews;
    }),
    getLatestForPR: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string(),
        prNumber: zod_1.z.number(),
    }))
        .query(async ({ ctx, input }) => {
        const review = await ctx.db.review.findFirst({
            where: {
                repositoryId: input.repositoryId,
                prNumber: input.prNumber,
                userId: ctx.user.id,
            },
            orderBy: { createdAt: "desc" },
        });
        return review;
    }),
});
//# sourceMappingURL=review.js.map