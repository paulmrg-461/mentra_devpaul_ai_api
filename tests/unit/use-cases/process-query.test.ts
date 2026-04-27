import { describe, it, expect, vi } from 'vitest';
import { ProcessQuery } from '@/domain/use-cases/process-query';
import { IAIGateway } from '@/domain/repositories/ai-gateway';

describe('ProcessQuery Use Case', () => {
  const mockAIGateway: IAIGateway = {
    generateResponse: vi.fn(),
    analyzeImage: vi.fn(),
  };

  const processQuery = new ProcessQuery(mockAIGateway, {
    languagePrompt: ' Responde siempre en español.',
    maxQueryLength: 10000,
  });

  it('should return a response from the AI gateway when valid input is provided', async () => {
    const input = '¿Cuál es el clima hoy?';
    const expectedOutput = 'El clima es soleado.';

    vi.mocked(mockAIGateway.generateResponse).mockResolvedValue(expectedOutput);

    const result = await processQuery.execute(input);

    expect(result).toBe(expectedOutput);
    expect(mockAIGateway.generateResponse).toHaveBeenCalledWith(
      input + ' Responde siempre en español.',
    );
  });

  it('should throw an error if the query is empty', async () => {
    await expect(processQuery.execute('')).rejects.toThrow('Query cannot be empty');
  });

  it('should handle errors from the AI gateway gracefully', async () => {
    vi.mocked(mockAIGateway.generateResponse).mockRejectedValue(
      new Error('AI Service Unavailable'),
    );

    await expect(processQuery.execute('test')).rejects.toThrow(
      'AI Service Unavailable',
    );
  });

  it('should throw an error if the query exceeds maximum length', async () => {
    const longQuery = 'A'.repeat(10001);

    await expect(processQuery.execute(longQuery)).rejects.toThrow(
      'Query exceeds maximum length',
    );
  });
});
