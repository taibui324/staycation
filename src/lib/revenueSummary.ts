import type { DailyMetric, ManualEntry } from '@/types'

interface RevenueBreakdown {
  byChannel: Record<string, number>
  byManual: number
  total: number
}

/**
 * Aggregates revenue from metrics + manual entries.
 */
export function aggregateRevenue(
  metrics: DailyMetric[],
  manualEntries: ManualEntry[]
): RevenueBreakdown {
  const byChannel: Record<string, number> = {}
  for (const m of metrics) {
    byChannel[m.channel_id] = (byChannel[m.channel_id] ?? 0) + m.revenue
  }

  const byManual = manualEntries.reduce((sum, e) => sum + e.revenue, 0)
  const channelTotal = Object.values(byChannel).reduce((a, b) => a + b, 0)

  return {
    byChannel,
    byManual,
    total: channelTotal + byManual,
  }
}
