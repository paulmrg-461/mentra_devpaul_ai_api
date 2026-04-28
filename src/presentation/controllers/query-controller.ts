import { FastifyRequest, FastifyReply } from 'fastify';
import { ProcessQuery } from '@/domain/use-cases/process-query';
import { z } from 'zod';

export class QueryController {
  constructor(private processQuery: ProcessQuery) {}

  async handle(request: FastifyRequest, reply: FastifyReply) {
    const bodySchema = z.object({
      query: z.string().min(1, 'La consulta no puede estar vacía'),
      context: z.string().optional(),
    });

    const parsed = bodySchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        error: 'Petición inválida',
        details: parsed.error.format(),
      });
    }

    try {
      const fullQuery = parsed.data.context
        ? `${parsed.data.query}\n\nContexto:\n${parsed.data.context}`
        : parsed.data.query;
      const response = await this.processQuery.execute(fullQuery);
      return reply.send({ response });
    } catch (error: any) {
      console.error('Error handling query:', error);

      if (error.message.includes('exceeds maximum')) {
        return reply.status(400).send({
          error: 'Petición inválida',
          message: error.message,
        });
      }

      return reply.status(500).send({
        error: 'Error interno del servidor',
        message: error.message,
      });
    }
  }
}
