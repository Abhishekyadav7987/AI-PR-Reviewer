import { PrismaService } from '../prisma/prisma.service';
import { GithubService } from '../review/github.service';
import { ClientProxy } from '@nestjs/microservices';
export declare class RepositoryController {
    private readonly prisma;
    private readonly githubService;
    private readonly client;
    constructor(prisma: PrismaService, githubService: GithubService, client: ClientProxy);
    private getUserId;
    list(headers: any): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        githubId: number;
        fullName: string;
        private: boolean;
        htmlUrl: string;
    }[]>;
    create(headers: any, body: {
        name: string;
        fullName: string;
        githubId: number;
        private: boolean;
        htmlUrl: string;
    }): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        githubId: number;
        fullName: string;
        private: boolean;
        htmlUrl: string;
    }>;
    listGithub(headers: any): Promise<import("../review/github.service").GitHubRepo[]>;
}
