import { IAIGateway } from '../repositories/ai-gateway';

export interface ProcessQueryConfig {
  languagePrompt: string;
  maxQueryLength: number;
}

export class ProcessQuery {
  constructor(
    private aiGateway: IAIGateway,
    private config: ProcessQueryConfig,
  ) {}

  async execute(query: string): Promise<string> {
    this.validateQuery(query);

    const finalQuery = query + this.config.languagePrompt;

    return this.aiGateway.generateResponse(finalQuery);
  }

  private validateQuery(query: string): void {
    if (!query || query.trim().length === 0) {
      throw new Error('Query cannot be empty');
    }

    if (query.length > this.config.maxQueryLength) {
      throw new Error(
        `Query exceeds maximum length of ${this.config.maxQueryLength} characters`,
      );
    }
  }
}
