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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GithubService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let GithubService = class GithubService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getGitHubAccessToken(userId) {
        const account = await this.prisma.account.findFirst({
            where: {
                userId,
                providerId: "github",
            },
            select: {
                accessToken: true,
            },
        });
        return account?.accessToken ?? null;
    }
    async fetchPullRequest(accessToken, owner, repo, prNumber) {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/vnd.github.v3+json",
            },
        });
        if (!response.ok) {
            throw new Error(`GitHub API error: ${response.status}`);
        }
        return (await response.json());
    }
    async fetchPullRequestFiles(accessToken, owner, repo, prNumber) {
        const files = [];
        let page = 1;
        const perPage = 100;
        while (true) {
            const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files?per_page=${perPage}&page=${page}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: "application/vnd.github.v3+json",
                },
            });
            if (!response.ok) {
                throw new Error(`GitHub API error: ${response.status}`);
            }
            const data = (await response.json());
            files.push(...data);
            if (data.length < perPage)
                break;
            page++;
        }
        return files;
    }
    async fetchGitHubRepos(accessToken) {
        const repos = [];
        let page = 1;
        const perPage = 100;
        while (true) {
            const response = await fetch(`https://api.github.com/user/repos?per_page=${perPage}&page=${page}&sort=updated`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: "application/vnd.github.v3+json",
                },
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch GitHub repos: ${response.status}`);
            }
            const data = (await response.json());
            repos.push(...data);
            if (data.length < perPage)
                break;
            page++;
        }
        return repos;
    }
};
exports.GithubService = GithubService;
exports.GithubService = GithubService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GithubService);
//# sourceMappingURL=github.service.js.map