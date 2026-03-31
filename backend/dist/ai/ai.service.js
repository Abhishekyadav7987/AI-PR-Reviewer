"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = exports.ReviewResultSchema = exports.ReviewCommentSchema = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
exports.ReviewCommentSchema = zod_1.z.object({
    file: zod_1.z.string(),
    line: zod_1.z.number(),
    severity: zod_1.z.enum(["critical", "high", "medium", "low"]),
    category: zod_1.z.enum(["bug", "security", "performance", "style", "suggestion"]),
    message: zod_1.z.string(),
    suggestion: zod_1.z.string().optional(),
});
exports.ReviewResultSchema = zod_1.z.object({
    summary: zod_1.z.string(),
    riskScore: zod_1.z.number().min(0).max(100),
    comments: zod_1.z.array(exports.ReviewCommentSchema),
});
let AiService = AiService_1 = class AiService {
    logger = new common_1.Logger(AiService_1.name);
    ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    modelName = 'qwen2.5:7b-instruct';
    async reviewCode(prTitle, files) {
        const diffContent = files
            .filter((f) => f.patch)
            .map((f) => `### ${f.filename} (${f.status})\n\`\`\`diff\n${f.patch}\n\`\`\``)
            .join("\n\n");
        if (!diffContent.trim()) {
            return {
                summary: "No code changes to review (binary files or empty diff).",
                riskScore: 0,
                comments: [],
            };
        }
        const systemPrompt = `You are an expert code reviewer. Analyze the provided pull request diff and provide a structured review.
1. Identify bugs, security issues, performance problems, and code style issues
2. Provide a brief summary of the changes
3. Assign a risk score (0-100) based on the complexity and potential issues
4. Give specific, actionable feedback with line numbers

RESPOND ONLY WITH VALID JSON MATCHING THIS EXACT EXACT SCHEMA. DO NOT OUTPUT ANY OTHER TEXT:
{
  "summary": "Brief summary of changes and overall assessment",
  "riskScore": 25,
  "comments": [
    {
      "file": "path/to/file.ts",
      "line": 42,
      "severity": "critical" | "high" | "medium" | "low",
      "category": "bug" | "security" | "performance" | "style" | "suggestion",
      "message": "What the issue is",
      "suggestion": "How to fix it (optional)"
    }
  ]
}

Severity guide:
- critical: Security vulnerabilities, data loss, crashes
- high: Bugs that will cause issues in production
- medium: Should be fixed but won't break things
- low: Style issues, minor improvements`;
        const userPrompt = `Review this pull request:\n\n**Title:** ${prTitle}\n\n**Changes:**\n${diffContent}`;
        try {
            const response = await fetch(`${this.ollamaUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: this.modelName,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt }
                    ],
                    format: 'json',
                    stream: false,
                    options: {
                        temperature: 0.3
                    }
                })
            });
            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
            }
            const data = await response.json();
            const content = data.message?.content;
            if (!content) {
                throw new Error("No response from Ollama");
            }
            const parsed = JSON.parse(content);
            const validated = exports.ReviewResultSchema.parse(parsed);
            return validated;
        }
        catch (e) {
            this.logger.error("Failed to generate AI review from Ollama:", e);
            return {
                summary: "Failed to parse AI review response from Ollama.",
                riskScore: 0,
                comments: []
            };
        }
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)()
], AiService);
//# sourceMappingURL=ai.service.js.map