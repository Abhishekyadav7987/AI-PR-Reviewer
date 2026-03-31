"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pullRequestRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
const github_utils_1 = require("../github-utils");
exports.pullRequestRouter = (0, trpc_1.createTRPCRouter)({
    list: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string(),
        state: zod_1.z.enum(["open", "closed", "all"]).default("open"),
    }))
        .query(async ({ ctx, input }) => {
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
                message: "Github account not connected",
            });
        }
        const [owner, repo] = repository.fullName.split("/");
        if (!owner || !repo) {
            throw new server_1.TRPCError({
                code: "BAD_REQUEST",
                message: "Invalid repository name",
            });
        }
        const prs = await (0, github_utils_1.fetchPullRequests)(accessToken, owner, repo, input.state);
        const existingReviews = await ctx.db.review.findMany({
            where: {
                repositoryId: repository.id,
                prNumber: { in: prs.map((pr) => pr.number) },
            },
            select: {
                prNumber: true,
                status: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        });
        const reviewMap = new Map(existingReviews.map((r) => [r.prNumber, r]));
        return prs.map((pr) => ({
            id: pr.id,
            number: pr.number,
            title: pr.title,
            state: pr.state,
            draft: pr.draft,
            htmlUrl: pr.html_url,
            author: {
                login: pr.user.login,
                avatarUrl: pr.user.avatar_url,
            },
            headRef: pr.head.ref,
            baseRef: pr.base.ref,
            additions: pr.additions,
            deletions: pr.deletions,
            changedFiles: pr.changed_files,
            createdAt: pr.created_at,
            updatedAt: pr.updated_at,
            mergedAt: pr.merged_at,
            review: reviewMap.get(pr.number) ?? null,
        }));
    }),
    get: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string(),
        prNumber: zod_1.z.number(),
    }))
        .query(async ({ ctx, input }) => {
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
        const existingReview = await ctx.db.review.findFirst({
            where: {
                repositoryId: repository.id,
                prNumber: pr.number,
            },
            orderBy: { createdAt: "desc" },
        });
        return {
            id: pr.id,
            number: pr.number,
            title: pr.title,
            state: pr.state,
            draft: pr.draft,
            htmlUrl: pr.html_url,
            author: {
                login: pr.user.login,
                avatarUrl: pr.user.avatar_url,
            },
            headRef: pr.head.ref,
            headSha: pr.head.sha,
            baseRef: pr.base.ref,
            additions: pr.additions,
            deletions: pr.deletions,
            changedFiles: pr.changed_files,
            createdAt: pr.created_at,
            updatedAt: pr.updated_at,
            mergedAt: pr.merged_at,
            review: existingReview,
        };
    }),
    files: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repositoryId: zod_1.z.string(),
        prNumber: zod_1.z.number(),
    }))
        .query(async ({ ctx, input }) => {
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
        const files = await (0, github_utils_1.fetchPullRequestFiles)(accessToken, owner, repo, input.prNumber);
        return files.map((file) => ({
            sha: file.sha,
            filename: file.filename,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
            changes: file.changes,
            patch: file.patch,
            previousFilename: file.previous_filename,
        }));
    }),
});
//# sourceMappingURL=pull-request.js.map