export interface IAIGateway {
  generateResponse(prompt: string): Promise<string>;
  analyzeImage(prompt: string, imageBase64: string): Promise<string>;
}
