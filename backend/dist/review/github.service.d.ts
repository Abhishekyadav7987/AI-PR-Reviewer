import { PrismaService } from '../prisma/prisma.service';
export interface GitHubPullRequestFile {
    sha: string;
    filename: string;
    status: "added" | "removed" | "modified" | "renamed" | "copied" | "changed" | "unchanged";
    additions: number;
    deletions: number;
    changes: number;
    patch?: string;
    previous_filename?: string;
}
export interface GitHubUser {
    login: string;
    avatar_url: string;
}
export interface GitHubPullRequest {
    id: number;
    number: number;
    title: string;
    state: "open" | "closed";
    html_url: string;
    user: GitHubUser;
    created_at: string;
    updated_at: string;
    merged_at: string | null;
    draft: boolean;
    head: {
        ref: string;
        sha: string;
    };
    base: {
        ref: string;
    };
    additions: number;
    deletions: number;
    changed_files: number;
}
export interface GitHubRepo {
    id: number;
    name: string;
    full_name: string;
    private: boolean;
    html_url: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    updated_at: string;
}
export declare class GithubService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getGitHubAccessToken(userId: string): Promise<string | null>;
    fetchPullRequest(accessToken: string, owner: string, repo: string, prNumber: number): Promise<GitHubPullRequest>;
    fetchPullRequestFiles(accessToken: string, owner: string, repo: string, prNumber: number): Promise<GitHubPullRequestFile[]>;
    fetchGitHubRepos(accessToken: string): Promise<GitHubRepo[]>;
}
