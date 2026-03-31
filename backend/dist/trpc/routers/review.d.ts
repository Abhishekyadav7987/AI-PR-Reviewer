import { z } from "zod";
export declare const reviewRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    trigger: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            repositoryId: string;
            prNumber: number;
        };
        output: {
            reviewId: string;
        };
        meta: object;
    }>;
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            repository: {
                id: string;
                userId: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                githubId: number;
                fullName: string;
                private: boolean;
                htmlUrl: string;
            };
        } & {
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
        };
        meta: object;
    }>;
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            repositoryId?: string | undefined;
            limit?: number | undefined;
        };
        output: ({
            repository: {
                id: string;
                userId: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                githubId: number;
                fullName: string;
                private: boolean;
                htmlUrl: string;
            };
        } & {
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
        })[];
        meta: object;
    }>;
    getLatestForPR: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            repositoryId: string;
            prNumber: number;
        };
        output: {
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
        meta: object;
    }>;
}>>;
