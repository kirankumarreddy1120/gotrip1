type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const requestCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

export function clearRequestCache() {
  requestCache.clear();
  inFlightRequests.clear();
}

export async function getCachedRequest<T>(
  key: string,
  ttlMs: number,
  request: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const cached = requestCache.get(key) as CacheEntry<T> | undefined;

  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const pending = inFlightRequests.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const task = request()
    .then((value) => {
      requestCache.set(key, { value, expiresAt: now + ttlMs });
      return value;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, task);

  return task as Promise<T>;
}
