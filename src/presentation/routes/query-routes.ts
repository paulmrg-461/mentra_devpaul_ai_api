import { FastifyInstance } from 'fastify';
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
  const processQuery = new ProcessQuery(
    deps.aiGateway,
    deps.processQueryConfig,
  );
  const analyzeImage = new AnalyzeImage(
    deps.aiGateway,
    deps.analyzeImageConfig,
  );

  const queryController = new QueryController(processQuery);
  const imageController = new ImageController(analyzeImage);

  fastify.post('/query', (request, reply) =>
    queryController.handle(request, reply),
  );
  fastify.post('/analyze-image', (request, reply) =>
    imageController.handle(request, reply),
  );
}
