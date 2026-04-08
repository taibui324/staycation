import { supabase } from '@/lib/supabase'
import type { Channel, DailyMetric, DateRange, MetricsByChannel, TrendDataPoint, ChannelMixEntry } from '@/types'
import { subDays, format } from 'date-fns'

const DATE_RANGE_DAYS: Record<DateRange, number> = { '7d': 7, '30d': 30, '90d': 90 }

function dateRangeStart(range: DateRange): string {
  return format(subDays(new Date(), DATE_RANGE_DAYS[range]), 'yyyy-MM-dd')
}

function dateRangeStartPrev(range: DateRange): string {
  return format(subDays(new Date(), DATE_RANGE_DAYS[range] * 2), 'yyyy-MM-dd')
}

export const metricsService = {
  async getMetricsByDateRange(dateRange: DateRange): Promise<MetricsByChannel[]> {
    const channels = await supabase.from('channels').select('*').eq('is_active', true)
    if (!channels.data?.length) return []

    const currentStart = dateRangeStart(dateRange)
    const previousStart = dateRangeStartPrev(dateRange)

    const metricsPromises = channels.data.map(async (ch: Channel) => {
      const { data: currentMetrics } = await supabase
        .from('metrics').select('*')
        .eq('channel_id', ch.id)
        .gte('date', currentStart)
        .lte('date', format(new Date(), 'yyyy-MM-dd'))

      const { data: previousMetrics } = await supabase
        .from('metrics').select('*')
        .eq('channel_id', ch.id)
        .gte('date', previousStart)
        .lt('date', currentStart)

      const sum = (metrics: DailyMetric[]) => ({
        impressions: metrics.reduce((a, m) => a + m.impressions, 0),
        reach:       metrics.reduce((a, m) => a + m.reach, 0),
        engagement:  metrics.reduce((a, m) => a + m.engagement, 0),
        bookings:    metrics.reduce((a, m) => a + m.bookings, 0),
        revenue:     metrics.reduce((a, m) => a + m.revenue, 0),
      })

      const currentPeriod = sum(currentMetrics as DailyMetric[] ?? [])
      const previousPeriod = sum(previousMetrics as DailyMetric[] ?? [])
      const primaryMetric = currentPeriod.reach + currentPeriod.engagement
      const prevPrimaryMetric = previousPeriod.reach + previousPeriod.engagement

      const percentChange = prevPrimaryMetric > 0
        ? ((primaryMetric - prevPrimaryMetric) / prevPrimaryMetric) * 100
        : 0

      const sparklineData = (currentMetrics as DailyMetric[] ?? [])
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(m => m.reach + m.engagement)

      return {
        channel: ch,
        currentPeriod,
        previousPeriod,
        percentChange,
        sparklineData,
      } satisfies MetricsByChannel
    })

    return Promise.all(metricsPromises)
  },

  async getChannelMetrics(channelId: string, dateRange: DateRange): Promise<DailyMetric[]> {
    const start = dateRangeStart(dateRange)
    const { data, error } = await supabase
      .from('metrics').select('*')
      .eq('channel_id', channelId)
      .gte('date', start)
      .order('date', { ascending: true })
    if (error) throw error
    return (data ?? []) as DailyMetric[]
  },

  async getTrendData(dateRange: DateRange): Promise<TrendDataPoint[]> {
    const start = dateRangeStart(dateRange)
    const { data, error } = await supabase
      .from('metrics').select('date, impressions, engagement')
      .gte('date', start)
      .order('date', { ascending: true })
    if (error) throw error
    return (data ?? []) as TrendDataPoint[]
  },

  async getChannelMix(dateRange: DateRange): Promise<ChannelMixEntry[]> {
    const start = dateRangeStart(dateRange)
    const { data, error } = await supabase
      .from('metrics').select('channel_id, impressions, engagement')
      .gte('date', start)
    if (error) throw error

    const metrics = data as (DailyMetric & { channel_id: string })[]
    if (!metrics?.length) return []

    // Group by channel
    const byChannel = new Map<string, { impressions: number; engagement: number }>()
    for (const m of metrics) {
      const existing = byChannel.get(m.channel_id) ?? { impressions: 0, engagement: 0 }
      byChannel.set(m.channel_id, {
        impressions: existing.impressions + m.impressions,
        engagement:  existing.engagement  + m.engagement,
      })
    }

    const totalMetric = [...byChannel.values()].reduce((sum, v) => sum + v.impressions + v.engagement, 0)
    if (totalMetric === 0) return []

    const { data: channels } = await supabase.from('channels').select('id, platform')
    const channelMap = new Map(channels?.map(c => [c.id, c.platform]) ?? [])

    return [...byChannel.entries()].map(([channelId, vals]) => ({
      platform: channelMap.get(channelId) ?? 'booking',
      totalMetric: vals.impressions + vals.engagement,
      percentage: ((vals.impressions + vals.engagement) / totalMetric) * 100,
    })) satisfies ChannelMixEntry[]
  },

  subscribeToMetricUpdates(callback: (metric: DailyMetric) => void) {
    return supabase
      .channel('metrics-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'metrics' }, (payload) => {
        callback(payload.new as DailyMetric)
      })
      .subscribe()
  },
}
