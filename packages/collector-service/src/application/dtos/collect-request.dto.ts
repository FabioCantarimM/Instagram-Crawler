import { z } from 'zod';

export const CollectRequestSchema = z.object({
  targetProfile: z.string().min(1),
  maxPosts: z.number().int().positive().default(12),
  delayMin: z.number().int().positive().default(2000),
  delayMax: z.number().int().positive().default(5000),
});

export type CollectRequestDto = z.infer<typeof CollectRequestSchema>;
