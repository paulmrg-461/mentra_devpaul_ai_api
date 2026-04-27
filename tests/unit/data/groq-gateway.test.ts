import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GroqGateway, GroqGatewayConfig } from '@/data/repositories/groq-gateway';

const mockCreateCompletion = vi.fn();

vi.mock('openai', () => ({
  default: class MockOpenAI {
    constructor() {}
    chat = {
      completions: {
        create: mockCreateCompletion,
      },
    };
  },
}));

function buildConfig(overrides?: Partial<GroqGatewayConfig>): GroqGatewayConfig {
  return {
    apiKey: 'test-api-key',
    textModel: 'test-text-model',
    visionModel: 'test-vision-model',
    systemPrompt: 'Test system prompt',
    languagePrompt: ' Test language prompt',
    maxRetries: 3,
    retryBaseDelayMs: 10,
    ...overrides,
  };
}

describe('GroqGateway', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateResponse', () => {
    it('should call OpenAI client with correct parameters', async () => {
      mockCreateCompletion.mockResolvedValue({
        choices: [{ message: { content: 'AI response' } }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      });

      const config = buildConfig();
      const gateway = new GroqGateway(config);

      const result = await gateway.generateResponse('User query');

      expect(result).toBe('AI response');
      expect(mockCreateCompletion).toHaveBeenCalledWith({
        messages: [
          { role: 'system', content: 'Test system prompt' },
          { role: 'user', content: 'User query' },
        ],
        model: 'test-text-model',
      });
    });

    it('should return fallback message when content is empty', async () => {
      mockCreateCompletion.mockResolvedValue({
        choices: [{ message: { content: '' } }],
        usage: undefined,
      });

      const gateway = new GroqGateway(buildConfig());
      const result = await gateway.generateResponse('test');

      expect(result).toBe('No se pudo generar una respuesta.');
    });

    it('should throw error when API call fails', async () => {
      mockCreateCompletion.mockRejectedValue(new Error('API failure'));

      const gateway = new GroqGateway(buildConfig());

      await expect(gateway.generateResponse('test')).rejects.toThrow(
        'API failure',
      );
    });
  });

  describe('analyzeImage', () => {
    it('should call OpenAI vision API with formatted base64', async () => {
      mockCreateCompletion.mockResolvedValue({
        choices: [{ message: { content: 'Image description' } }],
        usage: { prompt_tokens: 100, completion_tokens: 20, total_tokens: 120 },
      });

      const gateway = new GroqGateway(buildConfig());
      const result = await gateway.analyzeImage('Describe it', 'rawbase64');

      expect(result).toBe('Image description');
      expect(mockCreateCompletion).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'test-vision-model',
          messages: expect.arrayContaining([
            expect.objectContaining({
              content: expect.arrayContaining([
                { type: 'text', text: 'Describe it' },
                {
                  type: 'image_url',
                  image_url: { url: 'data:image/jpeg;base64,rawbase64' },
                },
              ]),
            }),
          ]),
        }),
      );
    });

    it('should preserve data:image prefix when already present', async () => {
      mockCreateCompletion.mockResolvedValue({
        choices: [{ message: { content: 'OK' } }],
        usage: undefined,
      });

      const gateway = new GroqGateway(buildConfig());
      await gateway.analyzeImage('test', 'data:image/png;base64,abc123');

      expect(mockCreateCompletion).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: expect.arrayContaining([
            expect.objectContaining({
              content: expect.arrayContaining([
                expect.objectContaining({
                  image_url: { url: 'data:image/png;base64,abc123' },
                }),
              ]),
            }),
          ]),
        }),
      );
    });

    it('should retry on 429 status and succeed', async () => {
      const rateLimitError = Object.assign(new Error('Rate limited'), {
        status: 429,
      });

      mockCreateCompletion
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce({
          choices: [{ message: { content: 'Success after retry' } }],
          usage: undefined,
        });

      const gateway = new GroqGateway(buildConfig({ maxRetries: 2 }));
      const result = await gateway.analyzeImage('test', 'base64');

      expect(result).toBe('Success after retry');
      expect(mockCreateCompletion).toHaveBeenCalledTimes(2);
    });

    it('should retry on 503 status and succeed', async () => {
      const capacityError = Object.assign(new Error('Over capacity'), {
        status: 503,
      });

      mockCreateCompletion
        .mockRejectedValueOnce(capacityError)
        .mockResolvedValueOnce({
          choices: [{ message: { content: 'OK' } }],
          usage: undefined,
        });

      const gateway = new GroqGateway(buildConfig({ maxRetries: 2 }));
      const result = await gateway.analyzeImage('test', 'base64');

      expect(result).toBe('OK');
      expect(mockCreateCompletion).toHaveBeenCalledTimes(2);
    });

    it('should throw after max retries exhausted', async () => {
      const error = Object.assign(new Error('Persistent failure'), {
        status: 429,
      });

      mockCreateCompletion.mockRejectedValue(error);

      const gateway = new GroqGateway(buildConfig({ maxRetries: 2 }));

      await expect(gateway.analyzeImage('test', 'base64')).rejects.toThrow(
        'Persistent failure',
      );
      expect(mockCreateCompletion).toHaveBeenCalledTimes(3); // 1 + 2 retries
    });

    it('should not retry on non-retryable status (e.g., 400)', async () => {
      const badRequestError = Object.assign(new Error('Bad request'), {
        status: 400,
      });

      mockCreateCompletion.mockRejectedValue(badRequestError);

      const gateway = new GroqGateway(buildConfig({ maxRetries: 3 }));

      await expect(gateway.analyzeImage('test', 'base64')).rejects.toThrow(
        'Bad request',
      );
      expect(mockCreateCompletion).toHaveBeenCalledTimes(1);
    });
  });
});
