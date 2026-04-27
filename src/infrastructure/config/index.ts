import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  GROQ_API_KEY: z.string(),
  PORT: z.string().default('3000'),
  NODE_ENV: z.string().default('development'),
  CORS_ORIGINS: z.string().default('*'),
  MAX_QUERY_LENGTH: z.string().default('10000'),
  MAX_BASE64_SIZE: z.string().default('10485760'),
  MAX_PROMPT_LENGTH: z.string().default('5000'),
  TEXT_MODEL: z.string().default('llama-3.3-70b-versatile'),
  VISION_MODEL: z.string().default('meta-llama/llama-4-scout-17b-16e-instruct'),
  AI_SYSTEM_PROMPT: z
    .string()
    .default(
      'Eres un asistente inteligente para unas gafas Mentra Glasses. Responde de forma concisa y útil.',
    ),
  AI_LANGUAGE_PROMPT: z.string().default(' Responde siempre en español.'),
  AI_DEFAULT_IMAGE_PROMPT: z
    .string()
    .default('Describe esta imagen de forma concisa.'),
  AI_MAX_RETRIES: z.string().default('5'),
  AI_RETRY_BASE_DELAY_MS: z.string().default('1000'),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const config = parsed.data;
