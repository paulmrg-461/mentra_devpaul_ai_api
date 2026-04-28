import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { QueryController } from '@/presentation/controllers/query-controller';
import { ImageController } from '@/presentation/controllers/image-controller';
import { ProcessQuery } from '@/domain/use-cases/process-query';
import { AnalyzeImage } from '@/domain/use-cases/analyze-image';
import { IAIGateway } from '@/domain/repositories/ai-gateway';
import { ProcessQueryConfig } from '@/domain/use-cases/process-query';
import { AnalyzeImageConfig } from '@/domain/use-cases/analyze-image';

export interface RouteDependencies {
  aiGateway: IAIGateway;
  processQueryConfig: ProcessQueryConfig;
  analyzeImageConfig: AnalyzeImageConfig;
}

export function createRouteDependencies(
  fastify: FastifyInstance,
  deps: RouteDependencies,
) {
  const processQuery = new ProcessQuery(deps.aiGateway, deps.processQueryConfig);
  const analyzeImage = new AnalyzeImage(deps.aiGateway, deps.analyzeImageConfig);

  const queryController = new QueryController(processQuery);
  const imageController = new ImageController(analyzeImage);

  fastify.post('/query', (request, reply) =>
    queryController.handle(request, reply),
  );

  fastify.post('/query/stream', async (request, reply) => {
    const bodySchema = z.object({
      query: z.string().min(1, 'La consulta no puede estar vacía'),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Petición inválida', details: parsed.error.format() });
    }

    const finalQuery = parsed.data.query + deps.processQueryConfig.languagePrompt;

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    try {
      await deps.aiGateway.generateResponseStream(finalQuery, (chunk) => {
        reply.raw.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      });
    } catch (err: any) {
      reply.raw.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    } finally {
      reply.raw.write('data: [DONE]\n\n');
      reply.raw.end();
    }
  });

  fastify.post('/analyze-image', (request, reply) =>
    imageController.handle(request, reply),
  );
}
