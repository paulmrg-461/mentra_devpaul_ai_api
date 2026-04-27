import { describe, it, expect, vi } from 'vitest';
import { QueryController } from '@/presentation/controllers/query-controller';
import { ProcessQuery } from '@/domain/use-cases/process-query';
import { IAIGateway } from '@/domain/repositories/ai-gateway';

function buildFastifyInstance(): FastifyInstance {
  return {
    server: {} as any,
  } as unknown as FastifyInstance;
}

describe('QueryController — Security & Edge Cases', () => {
  const mockAIGateway: IAIGateway = {
    generateResponse: vi.fn(),
    analyzeImage: vi.fn(),
  };

  const processQuery = new ProcessQuery(mockAIGateway, {
    languagePrompt: ' Responde siempre en español.',
    maxQueryLength: 10000,
  });
  const controller = new QueryController(processQuery);

  it('should pass query with SQL injection attempt to AI gateway', async () => {
    const request = {
      body: { query: "'; DROP TABLE users; --" },
    } as any;
    const reply = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as any;

    vi.mocked(mockAIGateway.generateResponse).mockResolvedValue('ok');

    await controller.handle(request, reply);

    // Should still pass through (validation doesn't block SQL chars),
    // but the AI gateway receives it as-is — logged for audit
    expect(mockAIGateway.generateResponse).toHaveBeenCalledWith(
      expect.stringContaining("'; DROP TABLE users; --"),
    );
  });

  it('should reject extremely long query (>10k chars) with 400', async () => {
    const request = {
      body: { query: 'A'.repeat(10001) },
    } as any;
    const reply = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as any;

    await controller.handle(request, reply);

    expect(reply.status).toHaveBeenCalledWith(400);
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.any(String) }),
    );
  });

  it('should return 500 when AI gateway throws unexpected error', async () => {
    const request = {
      body: { query: 'Hello' },
    } as any;
    const reply = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as any;

    vi.mocked(mockAIGateway.generateResponse).mockRejectedValue(
      new Error('Network failure'),
    );

    await controller.handle(request, reply);

    expect(reply.status).toHaveBeenCalledWith(500);
  });
});
