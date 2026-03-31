import { Controller, Get, Post, Param, Query, Body, Headers, UnauthorizedException, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GithubService } from '../review/github.service';
import { ClientProxy } from '@nestjs/microservices';

@Controller('api/repositories')
export class RepositoryController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly githubService: GithubService,
    @Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy,
  ) {}

  private async getUserId(headers: any): Promise<string> {
    const sessionRes = await fetch('http://localhost:3000/api/auth/get-session', {
      headers: { cookie: headers.cookie || '' }
    });
    if (!sessionRes.ok) throw new UnauthorizedException();
    const data = await sessionRes.json();
    if (!data || !data.user) throw new UnauthorizedException();
    return data.user.id;
  }

  @Get()
  async list(@Headers() headers: any) {
    const userId = await this.getUserId(headers);
    return this.prisma.repository.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  }

  @Post()
  async create(@Headers() headers: any, @Body() body: { name: string; fullName: string; githubId: number; private: boolean; htmlUrl: string }) {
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

  @Get('github')
  async listGithub(@Headers() headers: any) {
    const userId = await this.getUserId(headers);
    const accessToken = await this.githubService.getGitHubAccessToken(userId);
    if (!accessToken) throw new BadRequestException("GitHub account not connected");
    return this.githubService.fetchGitHubRepos(JSON.parse(accessToken as any) || accessToken); // Handle any encoding
  }
}
