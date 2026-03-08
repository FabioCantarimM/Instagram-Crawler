import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3002),
  SESSION_SERVICE_URL: z.string().default('http://localhost:3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export const env = envSchema.parse(process.env);
