import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  // Database
  MONGO_URI: z.string().default('mongodb://localhost:27017/groweasy'),

  // AI Provider
  GEMINI_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  AI_PROVIDER: z.enum(['gemini', 'openai']).default('gemini'),
  AI_MODEL: z.string().default('gemini-1.5-flash'),

  // Upload limits
  MAX_FILE_SIZE_MB: z.coerce.number().default(5),
  MAX_ROWS_PER_BATCH: z.coerce.number().default(20),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000), // 15 min
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(50),

  // Auth & Security
  JWT_SECRET: z.string().default('fallback_secret'),
  JWT_EXPIRE: z.string().default('30d'),
  OWNER_ACCESS_CODE: z.string().default('OWNER-ACTIVATE-2024'),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parseResult.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parseResult.data;
