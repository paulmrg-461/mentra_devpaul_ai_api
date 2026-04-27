import { FastifyRequest, FastifyReply } from 'fastify';
import { AnalyzeImage } from '@/domain/use-cases/analyze-image';
import { z } from 'zod';

export class ImageController {
  constructor(private analyzeImage: AnalyzeImage) {}

  async handle(request: FastifyRequest, reply: FastifyReply) {
    const bodySchema = z.object({
      image: z.string().min(1, 'La imagen en base64 es requerida'),
      prompt: z.string().optional(),
    });

    const parsed = bodySchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        error: 'Petición inválida',
        details: parsed.error.format(),
      });
    }

    try {
      const response = await this.analyzeImage.execute(
        parsed.data.prompt || '',
        parsed.data.image,
      );
      return reply.send({ response });
    } catch (error: any) {
      console.error('Error analyzing image:', error);

      if (
        error.message.includes('exceeds maximum') ||
        error.message.includes('cannot be empty')
      ) {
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
