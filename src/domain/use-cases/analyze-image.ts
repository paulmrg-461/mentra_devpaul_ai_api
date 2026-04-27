import { IAIGateway } from '../repositories/ai-gateway';

export interface AnalyzeImageConfig {
  languagePrompt: string;
  defaultImagePrompt: string;
  maxPromptLength: number;
  maxBase64Size: number;
}

export class AnalyzeImage {
  constructor(
    private aiGateway: IAIGateway,
    private config: AnalyzeImageConfig,
  ) {}

  async execute(prompt: string, imageBase64: string): Promise<string> {
    this.validateInputs(prompt, imageBase64);

    const finalPrompt =
      (prompt || this.config.defaultImagePrompt) + this.config.languagePrompt;

    return this.aiGateway.analyzeImage(finalPrompt, imageBase64);
  }

  private validateInputs(prompt: string, imageBase64: string): void {
    if (!imageBase64 || imageBase64.trim().length === 0) {
      throw new Error('Image data cannot be empty');
    }

    if (imageBase64.length > this.config.maxBase64Size) {
      throw new Error(
        `Image size exceeds maximum of ${this.config.maxBase64Size} bytes`,
      );
    }

    if (prompt && prompt.length > this.config.maxPromptLength) {
      throw new Error(
        `Prompt exceeds maximum length of ${this.config.maxPromptLength} characters`,
      );
    }
  }
}
