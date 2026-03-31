import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient(); // Single TRPC instance

export const createTRPCContext = async (opts: { req?: any; headers?: Headers }) => {
  const cookie = opts.req ? opts.req.headers.cookie : undefined;
  let session: any = null;
  if (cookie) {
    try {
      const res = await fetch("http://localhost:3000/api/auth/get-session", {
        headers: { cookie }
      });
      if (res.ok) {
        const data = await res.json();
        session = data;
      }
    } catch (e) {}
  }
  return {
    db,
    session,
    headers: opts.headers,
  };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({
    ctx: {
      ...ctx,
      session: ctx.session,
      user: ctx.session.user,
    },
  });
});
