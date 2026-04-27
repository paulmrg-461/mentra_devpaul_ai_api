import { describe, it, expect, vi } from 'vitest';
import { AnalyzeImage } from '@/domain/use-cases/analyze-image';
import { IAIGateway } from '@/domain/repositories/ai-gateway';

describe('AnalyzeImage Use Case', () => {
  const mockAIGateway: IAIGateway = {
    generateResponse: vi.fn(),
    analyzeImage: vi.fn(),
  };

  const analyzeImage = new AnalyzeImage(mockAIGateway, {
    languagePrompt: ' Responde siempre en español.',
    defaultImagePrompt: 'Describe esta imagen de forma concisa.',
    maxPromptLength: 5000,
    maxBase64Size: 10485760,
  });

  it('should return a description from the AI gateway when valid input is provided', async () => {
    const prompt = '¿Qué hay en la imagen?';
    const imageBase64 = 'base64-data';
    const expectedOutput = 'Veo una gafa inteligente en la imagen.';

    vi.mocked(mockAIGateway.analyzeImage).mockResolvedValue(expectedOutput);

    const result = await analyzeImage.execute(prompt, imageBase64);

    expect(result).toBe(expectedOutput);
    expect(mockAIGateway.analyzeImage).toHaveBeenCalledWith(
      prompt + ' Responde siempre en español.',
      imageBase64,
    );
  });

  it('should use a default prompt if none is provided', async () => {
    const imageBase64 = 'base64-data';
    const expectedOutput = 'Una descripción de la imagen.';

    vi.mocked(mockAIGateway.analyzeImage).mockResolvedValue(expectedOutput);

    const result = await analyzeImage.execute('', imageBase64);

    expect(result).toBe(expectedOutput);
    expect(mockAIGateway.analyzeImage).toHaveBeenCalledWith(
      'Describe esta imagen de forma concisa. Responde siempre en español.',
      imageBase64,
    );
  });

  it('should throw an error if imageBase64 is empty', async () => {
    await expect(analyzeImage.execute('test', '')).rejects.toThrow(
      'Image data cannot be empty',
    );
  });

  it('should throw an error if imageBase64 exceeds maximum size', async () => {
    const oversizedImage = 'A'.repeat(10485761);

    await expect(analyzeImage.execute('test', oversizedImage)).rejects.toThrow(
      'Image size exceeds maximum',
    );
  });

  it('should throw an error if prompt exceeds maximum length', async () => {
    const longPrompt = 'A'.repeat(5001);

    await expect(analyzeImage.execute(longPrompt, 'base64-data')).rejects.toThrow(
      'Prompt exceeds maximum length',
    );
  });
});
