import { z } from 'zod';

export const InvalidateRequestSchema = z.object({
  sessionId: z.string().uuid(),
  reason: z.string().min(1),
});

export type InvalidateRequestDto = z.infer<typeof InvalidateRequestSchema>;
