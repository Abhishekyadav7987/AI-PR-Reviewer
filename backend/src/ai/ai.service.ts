import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';

export const ReviewCommentSchema = z.object({
  file: z.string(),
  line: z.number(),
  severity: z.enum(["critical", "high", "medium", "low"]),
  category: z.enum(["bug", "security", "performance", "style", "suggestion"]),
  message: z.string(),
  suggestion: z.string().optional(),
});

export const ReviewResultSchema = z.object({
  summary: z.string(),
  riskScore: z.number().min(0).max(100),
  comments: z.array(ReviewCommentSchema),
});

export type ReviewResult = z.infer<typeof ReviewResultSchema>;

interface FileChange {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  private readonly modelName = 'qwen2.5:7b-instruct';

  async reviewCode(prTitle: string, files: FileChange[]): Promise<ReviewResult> {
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
      const validated = ReviewResultSchema.parse(parsed);

      return validated;
    } catch (e) {
      this.logger.error("Failed to generate AI review from Ollama:", e);
      // Fallback response so the flow completes
      return {
        summary: "Failed to parse AI review response from Ollama.",
        riskScore: 0,
        comments: []
      }
    }
  }
}
