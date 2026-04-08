import { useQuery, useQueryClient } from '@tanstack/react-query'
import { metricsService } from '@/services/metrics'
import type { DateRange, DailyMetric } from '@/types'

export function useMetrics(dateRange: DateRange) {
  return useQuery({
    queryKey: ['metrics', dateRange],
    queryFn: () => metricsService.getMetricsByDateRange(dateRange),
    staleTime: 5 * 60 * 1000,
  })
}

export function useTrendData(dateRange: DateRange) {
  return useQuery({
    queryKey: ['trend', dateRange],
    queryFn: () => metricsService.getTrendData(dateRange),
    staleTime: 5 * 60 * 1000,
  })
}

export function useChannelMix(dateRange: DateRange) {
  return useQuery({
    queryKey: ['channelMix', dateRange],
    queryFn: () => metricsService.getChannelMix(dateRange),
    staleTime: 5 * 60 * 1000,
  })
}

export function useRealtimeMetrics(onMetric: (metric: DailyMetric) => void) {
  const queryClient = useQueryClient()

  return metricsService.subscribeToMetricUpdates((metric) => {
    queryClient.setQueryData<unknown>(['metrics'], (old: unknown) => {
      // Simple invalidation on new metric
      void metric
      return old
    })
    onMetric(metric)
  })
}
