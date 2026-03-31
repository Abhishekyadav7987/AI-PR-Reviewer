"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RepositoryController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const github_service_1 = require("../review/github.service");
const microservices_1 = require("@nestjs/microservices");
let RepositoryController = class RepositoryController {
    prisma;
    githubService;
    client;
    constructor(prisma, githubService, client) {
        this.prisma = prisma;
        this.githubService = githubService;
        this.client = client;
    }
    async getUserId(headers) {
        const sessionRes = await fetch('http://localhost:3000/api/auth/get-session', {
            headers: { cookie: headers.cookie || '' }
        });
        if (!sessionRes.ok)
            throw new common_1.UnauthorizedException();
        const data = await sessionRes.json();
        if (!data || !data.user)
            throw new common_1.UnauthorizedException();
        return data.user.id;
    }
    async list(headers) {
        const userId = await this.getUserId(headers);
        return this.prisma.repository.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
        });
    }
    async create(headers, body) {
        const userId = await this.getUserId(headers);
        return this.prisma.repository.create({
            data: {
                userId,
                name: body.name,
                fullName: body.fullName,
                githubId: body.githubId,
                private: body.private,
                htmlUrl: body.htmlUrl,
            },
        });
    }
    async listGithub(headers) {
        const userId = await this.getUserId(headers);
        const accessToken = await this.githubService.getGitHubAccessToken(userId);
        if (!accessToken)
            throw new common_1.BadRequestException("GitHub account not connected");
        return this.githubService.fetchGitHubRepos(JSON.parse(accessToken) || accessToken);
    }
};
exports.RepositoryController = RepositoryController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RepositoryController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RepositoryController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('github'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RepositoryController.prototype, "listGithub", null);
exports.RepositoryController = RepositoryController = __decorate([
    (0, common_1.Controller)('api/repositories'),
    __param(2, (0, common_1.Inject)('RABBITMQ_SERVICE')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        github_service_1.GithubService,
        microservices_1.ClientProxy])
], RepositoryController);
//# sourceMappingURL=repository.controller.js.map