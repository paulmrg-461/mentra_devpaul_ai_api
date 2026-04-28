export interface IAIGateway {
  generateResponse(prompt: string): Promise<string>;
  generateResponseStream(prompt: string, onChunk: (chunk: string) => void): Promise<void>;
  analyzeImage(prompt: string, imageBase64: string): Promise<string>;
}
