import { describe, expect, it, vi } from 'vitest';
import { clearRequestCache, getCachedRequest } from './requestCache';

describe('request cache', () => {
  it('deduplicates concurrent requests for the same key', async () => {
    clearRequestCache();
    const fetcher = vi.fn().mockImplementation(async () => ({ ok: true }));

    const first = getCachedRequest('demo', 1000, fetcher);
    const second = getCachedRequest('demo', 1000, fetcher);

    await expect(first).resolves.toEqual({ ok: true });
    await expect(second).resolves.toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('returns a cached value before the ttl expires', async () => {
    clearRequestCache();
    const fetcher = vi.fn().mockResolvedValueOnce({ value: 1 });

    const first = await getCachedRequest('cached', 1000, fetcher);
    const second = await getCachedRequest('cached', 1000, fetcher);

    expect(first).toEqual({ value: 1 });
    expect(second).toEqual({ value: 1 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
