import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import {
  fetchGitHubRepos,
  getGitHubAccessToken,
} from "../github-utils";

export const repositoryRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    const repositories = await ctx.db.repository.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "desc" },
    });
    return repositories;
  }),

  fetchFromGithub: protectedProcedure.query(async ({ ctx }) => {
    try {
      const accessToken = await getGitHubAccessToken(ctx.user.id);
      
      console.log(`[DEBUG] Attempting to fetch Github Repos for userId: ${ctx.user.id}. Access token found? ${!!accessToken}`);

      if (!accessToken) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "User has not authorized GitHub access",
        });
      }

      console.log(`[DEBUG] Calling GitHub API with token...`);
      const repos = await fetchGitHubRepos(accessToken);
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
    } catch (e: any) {
      console.error("[DEBUG] Error fetching github repos:", e);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: e.message });
    }
  }),

  connect: protectedProcedure
    .input(
      z.object({
        repos: z.array(
          z.object({
            githubId: z.number(),
            name: z.string(),
            fullName: z.string(),
            private: z.boolean(),
            htmlUrl: z.string(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const result = await Promise.all(
        input.repos.map((repo) =>
          ctx.db.repository.upsert({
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
          }),
        ),
      );
      return { connected: result.length };
    }),

  disconnect: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.repository.delete({
        where: { id: input.id, userId: ctx.user.id },
      });
      return { success: true };
    }),
});
