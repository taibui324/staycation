interface ContentItem {
  id: string
  title: string
  primaryMetric: number
  secondaryMetrics?: Record<string, number>
}

/**
 * Returns the content item with the highest primary metric.
 * In case of ties, returns the first match.
 */
export function findTopPerformer<T extends ContentItem>(items: T[]): T | null {
  if (!items.length) return null
  return items.reduce((best, item) =>
    item.primaryMetric > best.primaryMetric ? item : best
  )
}
