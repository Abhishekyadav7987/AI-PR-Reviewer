"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.repositoryRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
const github_utils_1 = require("../github-utils");
exports.repositoryRouter = (0, trpc_1.createTRPCRouter)({
    list: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const repositories = await ctx.db.repository.findMany({
            where: { userId: ctx.user.id },
            orderBy: { createdAt: "desc" },
        });
        return repositories;
    }),
    fetchFromGithub: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        try {
            const accessToken = await (0, github_utils_1.getGitHubAccessToken)(ctx.user.id);
            console.log(`[DEBUG] Attempting to fetch Github Repos for userId: ${ctx.user.id}. Access token found? ${!!accessToken}`);
            if (!accessToken) {
                throw new server_1.TRPCError({
                    code: "PRECONDITION_FAILED",
                    message: "User has not authorized GitHub access",
                });
            }
            console.log(`[DEBUG] Calling GitHub API with token...`);
            const repos = await (0, github_utils_1.fetchGitHubRepos)(accessToken);
            console.log(`[DEBUG] Successfully fetched ${repos.length} repos from GitHub!`);
            return repos.map((repo) => ({
                githubId: repo.id,
                name: repo.name,
                fullName: repo.full_name,
                private: repo.private,
                htmlUrl: repo.html_url,
                description: repo.description,
                language: repo.language,
                stars: repo.stargazers_count,
                updatedAt: repo.updated_at,
            }));
        }
        catch (e) {
            console.error("[DEBUG] Error fetching github repos:", e);
            throw new server_1.TRPCError({ code: "INTERNAL_SERVER_ERROR", message: e.message });
        }
    }),
    connect: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        repos: zod_1.z.array(zod_1.z.object({
            githubId: zod_1.z.number(),
            name: zod_1.z.string(),
            fullName: zod_1.z.string(),
            private: zod_1.z.boolean(),
            htmlUrl: zod_1.z.string(),
        })),
    }))
        .mutation(async ({ ctx, input }) => {
        const result = await Promise.all(input.repos.map((repo) => ctx.db.repository.upsert({
            where: { githubId: repo.githubId },
            create: {
                userId: ctx.user.id,
                githubId: repo.githubId,
                name: repo.name,
                fullName: repo.fullName,
                private: repo.private,
                htmlUrl: repo.htmlUrl,
            },
            update: {
                name: repo.name,
                fullName: repo.fullName,
                private: repo.private,
                htmlUrl: repo.htmlUrl,
                updatedAt: new Date(),
            },
        })));
        return { connected: result.length };
    }),
    disconnect: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.string() }))
        .mutation(async ({ ctx, input }) => {
        await ctx.db.repository.delete({
            where: { id: input.id, userId: ctx.user.id },
        });
        return { success: true };
    }),
});
//# sourceMappingURL=respository.js.map