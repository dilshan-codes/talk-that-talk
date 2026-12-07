// Cache key: lower-case, single spaces, no trailing punctuation.
export function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?。！？]+$/u, '')
    .toLowerCase();
}

// Only short messages get cached. They repeat across users, and short text
// is far less likely to contain anything personal.
export const MAX_CACHEABLE_CHARS = 60;
export const isCacheable = (text: string) => normalize(text).length <= MAX_CACHEABLE_CHARS;