import { describe, it, expect, vi } from 'vitest';
import { ExponentialBackoffRetry } from '@/infrastructure/retry-strategy';

describe('ExponentialBackoffRetry', () => {
  const retryStrategy = new ExponentialBackoffRetry({
    maxRetries: 3,
    baseDelayMs: 100,
    retryableStatuses: [429, 503],
  });

  it('should return result on first success without retries', async () => {
    const fn = vi.fn().mockResolvedValue('success');

    const result = await retryStrategy.execute(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should retry on retryable status and succeed', async () => {
    const error429 = Object.assign(new Error('Rate limited'), { status: 429 });
    const fn = vi
      .fn()
      .mockRejectedValueOnce(error429)
      .mockResolvedValue('success');

    const result = await retryStrategy.execute(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should throw after max retries exhausted', async () => {
    const error503 = Object.assign(new Error('Over capacity'), { status: 503 });
    const fn = vi.fn().mockRejectedValue(error503);

    await expect(retryStrategy.execute(fn)).rejects.toThrow('Over capacity');
    expect(fn).toHaveBeenCalledTimes(4); // 1 initial + 3 retries
  });

  it('should not retry on non-retryable status', async () => {
    const error400 = Object.assign(new Error('Bad request'), { status: 400 });
    const fn = vi.fn().mockRejectedValue(error400);

    await expect(retryStrategy.execute(fn)).rejects.toThrow('Bad request');
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
