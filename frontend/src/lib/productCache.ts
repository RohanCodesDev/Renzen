import type { DbProductRecord } from '@/data/renzenProducts';

const CACHE_TTL_MS = 45_000;

let cachedProducts: DbProductRecord[] | null = null;
let cachedAt = 0;
let inFlightRequest: Promise<DbProductRecord[] | null> | null = null;

/**
 * Deduplicates concurrent and back-to-back GET /api/products requests across routes
 * so switching between Paramanna and Renzen avoids redundant database queries.
 */
export async function fetchCatalogProducts(force = false): Promise<DbProductRecord[] | null> {
  const now = Date.now();
  if (!force && cachedProducts && now - cachedAt < CACHE_TTL_MS) {
    return cachedProducts;
  }

  if (!force && inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = fetch('/api/products')
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;
      cachedProducts = data as DbProductRecord[];
      cachedAt = Date.now();
      return cachedProducts;
    })
    .catch(() => null)
    .finally(() => {
      inFlightRequest = null;
    });

  return inFlightRequest;
}

export function invalidateCatalogProductsCache(): void {
  cachedProducts = null;
  cachedAt = 0;
}
