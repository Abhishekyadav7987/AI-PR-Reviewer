"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGitHubAccessToken = getGitHubAccessToken;
exports.fetchGitHubRepos = fetchGitHubRepos;
exports.fetchPullRequests = fetchPullRequests;
exports.fetchPullRequest = fetchPullRequest;
exports.fetchPullRequestFiles = fetchPullRequestFiles;
const client_1 = require("@prisma/client");
const db = new client_1.PrismaClient();
async function getGitHubAccessToken(userId) {
    const account = await db.account.findFirst({
        where: { userId, providerId: "github" },
        select: { accessToken: true },
    });
    return account?.accessToken ?? null;
}
async function fetchGitHubRepos(accessToken) {
    const repos = [];
    let page = 1;
    while (true) {
        const response = await fetch(`https://api.github.com/user/repos?per_page=100&page=${page}&sort=updated`, {
            headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github.v3+json" },
        });
        if (!response.ok)
            throw new Error(`Failed to fetch GitHub repos: ${response.status}`);
        const data = (await response.json());
        repos.push(...data);
        if (data.length < 100)
            break;
        page++;
    }
    return repos;
}
async function fetchPullRequests(accessToken, owner, repo, state = "open") {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls?state=${state}&per_page=30&sort=updated&direction=desc`, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github.v3+json" },
    });
    if (!response.ok)
        throw new Error(`GitHub API error: ${response.status}`);
    const pulls = (await response.json());
    const detailed = await Promise.all(pulls.map((pr) => fetchPullRequest(accessToken, owner, repo, pr.number)));
    return detailed;
}
async function fetchPullRequest(accessToken, owner, repo, prNumber) {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github.v3+json" },
    });
    if (!response.ok)
        throw new Error(`GitHub API error: ${response.status}`);
    return (await response.json());
}
async function fetchPullRequestFiles(accessToken, owner, repo, prNumber) {
    const files = [];
    let page = 1;
    while (true) {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files?per_page=100&page=${page}`, {
            headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github.v3+json" },
        });
        if (!response.ok)
            throw new Error(`GitHub API error: ${response.status}`);
        const data = (await response.json());
        files.push(...data);
        if (data.length < 100)
            break;
        page++;
    }
    return files;
}
//# sourceMappingURL=github-utils.js.map