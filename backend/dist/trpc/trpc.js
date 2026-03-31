"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protectedProcedure = exports.publicProcedure = exports.createTRPCRouter = exports.createCallerFactory = exports.createTRPCContext = void 0;
const server_1 = require("@trpc/server");
const superjson_1 = __importDefault(require("superjson"));
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const db = new client_1.PrismaClient();
const createTRPCContext = async (opts) => {
    const cookie = opts.req ? opts.req.headers.cookie : undefined;
    let session = null;
    if (cookie) {
        try {
            const res = await fetch("http://localhost:3000/api/auth/get-session", {
                headers: { cookie }
            });
            if (res.ok) {
                const data = await res.json();
                session = data;
            }
        }
        catch (e) { }
    }
    return {
        db,
        session,
        headers: opts.headers,
    };
};
exports.createTRPCContext = createTRPCContext;
const t = server_1.initTRPC.context().create({
    transformer: superjson_1.default,
    errorFormatter({ shape, error }) {
        return {
            ...shape,
            data: {
                ...shape.data,
                zodError: error.cause instanceof zod_1.ZodError ? error.cause.flatten() : null,
            },
        };
    },
});
exports.createCallerFactory = t.createCallerFactory;
exports.createTRPCRouter = t.router;
exports.publicProcedure = t.procedure;
exports.protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
    if (!ctx.session?.user) {
        throw new server_1.TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({
        ctx: {
            ...ctx,
            session: ctx.session,
            user: ctx.session.user,
        },
    });
});
//# sourceMappingURL=trpc.js.map