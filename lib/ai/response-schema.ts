import { z } from "zod";

export const analysisExplanationSchema = z.object({
  summary: z.string().min(10).max(1200),
  duplicates: z.array(z.string().min(3).max(180)).max(12),
  recommendations: z.array(z.string().min(3).max(180)).max(12)
});

export type AnalysisExplanationPayload = z.infer<typeof analysisExplanationSchema>;
