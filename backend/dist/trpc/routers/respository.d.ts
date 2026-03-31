import { z } from "zod";
export declare const repositoryRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        input: void;
        output: {
            githubId: number;
            name: string;
            fullName: string;
            private: boolean;
            htmlUrl: string;
            id: string;
            userId: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        meta: object;
    }>;
    fetchFromGithub: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            githubId: number;
            name: string;
            fullName: string;
            private: boolean;
            htmlUrl: string;
            description: string | null;
            language: string | null;
            stars: number;
            updatedAt: string;
        }[];
        meta: object;
    }>;
    connect: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            repos: {
                githubId: number;
                name: string;
                fullName: string;
                private: boolean;
                htmlUrl: string;
            }[];
        };
        output: {
            connected: number;
        };
        meta: object;
    }>;
    disconnect: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
    }>;
}>>;
