/**
 * Exponential backoff delay with optional jitter.
 * Formula: min(base_delay × 2^(n-1) + jitter, max_delay)
 */
export function exponentialBackoff(
  attempt: number,
  baseDelay = 1000,
  maxDelay = 30_000,
  jitterMs = 0
): number {
  if (attempt <= 0) return baseDelay
  const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay)
  return delay + jitterMs
}
