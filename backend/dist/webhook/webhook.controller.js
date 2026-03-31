"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var WebhookController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const crypto = __importStar(require("crypto"));
const prisma_service_1 = require("../prisma/prisma.service");
let WebhookController = WebhookController_1 = class WebhookController {
    prisma;
    client;
    logger = new common_1.Logger(WebhookController_1.name);
    constructor(prisma, client) {
        this.prisma = prisma;
        this.client = client;
    }
    verifySignature(payload, signature) {
        const secret = process.env.GITHUB_WEBHOOK_SECRET;
        if (!secret) {
            this.logger.warn("GITHUB_WEBHOOK_SECRET not set, skipping verification");
            return true;
        }
        if (!signature) {
            return false;
        }
        const hmac = crypto.createHmac("sha256", secret);
        const digest = "sha256=" + hmac.update(payload).digest("hex");
        return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
    }
    async handleGithubWebhook(request, response, signature, event) {
        const rawBody = request.rawBody || JSON.stringify(request.body);
        if (!this.verifySignature(rawBody, signature)) {
            return response.status(common_1.HttpStatus.UNAUTHORIZED).json({ error: "Invalid signature" });
        }
        if (event !== "pull_request") {
            return response.status(common_1.HttpStatus.OK).json({ message: "Event ignored" });
        }
        const data = request.body;
        if (!["opened", "synchronize", "reopened"].includes(data.action)) {
            return response.status(common_1.HttpStatus.OK).json({ message: `Action '${data.action}' ignored` });
        }
        if (data.pull_request.draft) {
            return response.status(common_1.HttpStatus.OK).json({ message: "Draft PR ignored" });
        }
        const repository = await this.prisma.repository.findUnique({
            where: { githubId: data.repository.id },
            include: { user: true },
        });
        if (!repository) {
            return response.status(common_1.HttpStatus.OK).json({ message: "Repository not connected" });
        }
        const existingReview = await this.prisma.review.findFirst({
            where: {
                repositoryId: repository.id,
                prNumber: data.pull_request.number,
                status: { in: ["PENDING", "PROCESSING"] },
            },
        });
        if (existingReview) {
            return response.status(common_1.HttpStatus.OK).json({ message: "Review already in progress" });
        }
        const review = await this.prisma.review.create({
            data: {
                repositoryId: repository.id,
                userId: repository.userId,
                prNumber: data.pull_request.number,
                prTitle: data.pull_request.title,
                prUrl: data.pull_request.html_url,
                status: "PENDING",
            },
        });
        this.client.emit('review.requested', {
            reviewId: review.id,
            repositoryId: repository.id,
            prNumber: data.pull_request.number,
            userId: repository.userId,
        });
        this.logger.log(`Emitted review.requested event for Review ${review.id}`);
        return response.status(common_1.HttpStatus.OK).json({ message: "Review triggered", reviewId: review.id });
    }
};
exports.WebhookController = WebhookController;
__decorate([
    (0, common_1.Post)('github'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Headers)('x-hub-signature-256')),
    __param(3, (0, common_1.Headers)('x-github-event')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", Promise)
], WebhookController.prototype, "handleGithubWebhook", null);
exports.WebhookController = WebhookController = WebhookController_1 = __decorate([
    (0, common_1.Controller)('api/webhooks'),
    __param(1, (0, common_1.Inject)('RABBITMQ_SERVICE')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        microservices_1.ClientProxy])
], WebhookController);
//# sourceMappingURL=webhook.controller.js.map