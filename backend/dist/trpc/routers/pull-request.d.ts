import { z } from "zod";
export declare const pullRequestRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: {
        db: import("@prisma/client").PrismaClient<import("@prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
        session: any;
        headers: Headers | undefined;
    };
    meta: object;
    errorShape: {
        data: {
            zodError: z.core.$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: true;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            repositoryId: string;
            state?: "open" | "closed" | "all" | undefined;
        };
        output: {
            id: number;
            number: number;
            title: string;
            state: "open" | "closed";
            draft: boolean;
            htmlUrl: string;
            author: {
                login: string;
                avatarUrl: string;
            };
            headRef: string;
            baseRef: string;
            additions: number;
            deletions: number;
            changedFiles: number;
            createdAt: string;
            updatedAt: string;
            mergedAt: string | null;
            review: {
                createdAt: Date;
                prNumber: number;
                status: import("@prisma/client").$Enums.ReviewStatus;
            } | null;
        }[];
        meta: object;
    }>;
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            repositoryId: string;
            prNumber: number;
        };
        output: {
            id: number;
            number: number;
            title: string;
            state: "open" | "closed";
            draft: boolean;
            htmlUrl: string;
            author: {
                login: string;
                avatarUrl: string;
            };
            headRef: string;
            headSha: string;
            baseRef: string;
            additions: number;
            deletions: number;
            changedFiles: number;
            createdAt: string;
            updatedAt: string;
            mergedAt: string | null;
            review: {
                error: string | null;
                id: string;
                userId: string;
                createdAt: Date;
                updatedAt: Date;
                repositoryId: string;
                prNumber: number;
                prTitle: string;
                prUrl: string;
                status: import("@prisma/client").$Enums.ReviewStatus;
                summary: string | null;
                riskScore: number | null;
                comments: import("@prisma/client/runtime/library").JsonValue | null;
            } | null;
        };
        meta: object;
    }>;
    files: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            repositoryId: string;
            prNumber: number;
        };
        output: {
            sha: string;
            filename: string;
            status: string;
            additions: number;
            deletions: number;
            changes: number;
            patch: string | undefined;
            previousFilename: string | undefined;
        }[];
        meta: object;
    }>;
}>>;
