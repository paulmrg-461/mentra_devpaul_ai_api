import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from '@/infrastructure/config';
import { parseCorsOrigins, buildCorsOptions } from '@/infrastructure/cors-config';
import { GroqGateway, GroqGatewayConfig } from '@/data/repositories/groq-gateway';
import { createRouteDependencies } from '@/presentation/routes/query-routes';
import { addRequestIdPlugin } from '@/infrastructure/request-id-plugin';

const fastify = Fastify({
  logger: true,
});

const start = async () => {
  try {
    // Register request ID tracking
    addRequestIdPlugin(fastify);

    // Register CORS
    const corsOrigins = parseCorsOrigins(config.CORS_ORIGINS);
    await fastify.register(cors, buildCorsOptions(corsOrigins));

    // Compose dependencies (Composition Root)
    const gatewayConfig: GroqGatewayConfig = {
      apiKey: config.GROQ_API_KEY,
      textModel: config.TEXT_MODEL,
      visionModel: config.VISION_MODEL,
      systemPrompt: config.AI_SYSTEM_PROMPT,
      languagePrompt: config.AI_LANGUAGE_PROMPT,
      maxRetries: parseInt(config.AI_MAX_RETRIES),
      retryBaseDelayMs: parseInt(config.AI_RETRY_BASE_DELAY_MS),
    };

    const aiGateway = new GroqGateway(gatewayConfig);

    const routeDeps = {
      aiGateway,
      processQueryConfig: {
        languagePrompt: config.AI_LANGUAGE_PROMPT,
        maxQueryLength: parseInt(config.MAX_QUERY_LENGTH),
      },
      analyzeImageConfig: {
        languagePrompt: config.AI_LANGUAGE_PROMPT,
        defaultImagePrompt: config.AI_DEFAULT_IMAGE_PROMPT,
        maxPromptLength: parseInt(config.MAX_PROMPT_LENGTH),
        maxBase64Size: parseInt(config.MAX_BASE64_SIZE),
      },
    };

    // Register Routes
    await fastify.register(
      async (fastifyInstance) => {
        createRouteDependencies(fastifyInstance, routeDeps);
      },
      { prefix: '/api/v1' },
    );

    // Health Check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    const port = parseInt(config.PORT);
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 Server listening on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
