import { AxiosError } from 'axios';

export async function withRetry<T>(request: () => Promise<T>, retries = 2, delayMs = 300): Promise<T> {
  let attempt = 0;

  while (true) {
    try {
      return await request();
    } catch (error) {
      const isRetryable = error instanceof AxiosError && [408, 429, 500, 502, 503, 504].includes(error.response?.status ?? 0);
      if (!isRetryable || attempt >= retries) {
        throw error;
      }

      attempt += 1;
      await new Promise((resolve) => window.setTimeout(resolve, delayMs * attempt));
    }
  }
}
