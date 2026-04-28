import OpenAI from 'openai';
import { IAIGateway } from '@/domain/repositories/ai-gateway';
import { ExponentialBackoffRetry } from '@/infrastructure/retry-strategy';

export interface GroqGatewayConfig {
  apiKey: string;
  textModel: string;
  visionModel: string;
  systemPrompt: string;
  languagePrompt: string;
  maxRetries: number;
  retryBaseDelayMs: number;
}

export class GroqGateway implements IAIGateway {
  private readonly client: OpenAI;
  private readonly retryStrategy: ExponentialBackoffRetry;

  constructor(
    private readonly config: GroqGatewayConfig,
  ) {
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    });

    this.retryStrategy = new ExponentialBackoffRetry({
      maxRetries: config.maxRetries,
      baseDelayMs: config.retryBaseDelayMs,
      retryableStatuses: [429, 503],
    });
  }

  async generateResponse(prompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: this.config.systemPrompt,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      model: this.config.textModel,
    });

    this.logTokenUsage(response.usage, 'Text');

    return (
      response.choices[0]?.message?.content ||
      'No se pudo generar una respuesta.'
    );
  }

  async generateResponseStream(prompt: string, onChunk: (chunk: string) => void): Promise<void> {
    const stream = await this.client.chat.completions.create({
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        { role: 'user', content: prompt },
      ],
      model: this.config.textModel,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) onChunk(content);
    }
  }

  async analyzeImage(prompt: string, imageBase64: string): Promise<string> {
    const formattedBase64 = imageBase64.startsWith('data:image')
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    return this.retryStrategy.execute(async () => {
      const response = await this.client.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: formattedBase64,
                },
              },
            ],
          } as any,
        ],
        model: this.config.visionModel,
      });

      this.logTokenUsage(response.usage, 'Vision');

      return (
        response.choices[0]?.message?.content ||
        'No se pudo analizar la imagen.'
      );
    });
  }

  private logTokenUsage(
    usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number } | undefined,
    context: string,
  ): void {
    if (usage) {
      console.info(
        `[Token Usage ${context}] Prompt: ${usage.prompt_tokens}, Completion: ${usage.completion_tokens}, Total: ${usage.total_tokens}`,
      );
    }
  }
}
