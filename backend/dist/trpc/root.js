"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCaller = exports.appRouter = void 0;
const pull_request_1 = require("./routers/pull-request");
const respository_1 = require("./routers/respository");
const review_1 = require("./routers/review");
const trpc_1 = require("./trpc");
exports.appRouter = (0, trpc_1.createTRPCRouter)({
    health: trpc_1.publicProcedure.query(() => {
        return { status: "ok", timestamps: new Date() };
    }),
    repository: respository_1.repositoryRouter,
    pullRequest: pull_request_1.pullRequestRouter,
    review: review_1.reviewRouter,
});
exports.createCaller = (0, trpc_1.createCallerFactory)(exports.appRouter);
//# sourceMappingURL=root.js.map