type RetryableError = Error & { status?: number };

export interface IRetryStrategy {
  execute<T>(fn: () => Promise<T>): Promise<T>;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelayMs: number;
  retryableStatuses: number[];
}

export class ExponentialBackoffRetry implements IRetryStrategy {
  constructor(private readonly config: RetryConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: RetryableError | undefined;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as RetryableError;

        if (!this.shouldRetry(lastError)) {
          throw lastError;
        }

        if (attempt < this.config.maxRetries) {
          const delay = this.calculateDelay(attempt);
          await this.sleep(delay);
        }
      }
    }

    throw lastError!;
  }

  private shouldRetry(error: RetryableError): boolean {
    if (!error.status) return false;
    return this.config.retryableStatuses.includes(error.status);
  }

  private calculateDelay(attempt: number): number {
    return Math.pow(2, attempt) * this.config.baseDelayMs;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
