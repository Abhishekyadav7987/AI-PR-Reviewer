import { z } from 'zod';
export declare const ReviewCommentSchema: z.ZodObject<{
    file: z.ZodString;
    line: z.ZodNumber;
    severity: z.ZodEnum<{
        critical: "critical";
        high: "high";
        medium: "medium";
        low: "low";
    }>;
    category: z.ZodEnum<{
        bug: "bug";
        security: "security";
        performance: "performance";
        style: "style";
        suggestion: "suggestion";
    }>;
    message: z.ZodString;
    suggestion: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const ReviewResultSchema: z.ZodObject<{
    summary: z.ZodString;
    riskScore: z.ZodNumber;
    comments: z.ZodArray<z.ZodObject<{
        file: z.ZodString;
        line: z.ZodNumber;
        severity: z.ZodEnum<{
            critical: "critical";
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        category: z.ZodEnum<{
            bug: "bug";
            security: "security";
            performance: "performance";
            style: "style";
            suggestion: "suggestion";
        }>;
        message: z.ZodString;
        suggestion: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type ReviewResult = z.infer<typeof ReviewResultSchema>;
interface FileChange {
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    patch?: string;
}
export declare class AiService {
    private readonly logger;
    private readonly ollamaUrl;
    private readonly modelName;
    reviewCode(prTitle: string, files: FileChange[]): Promise<ReviewResult>;
}
export {};
