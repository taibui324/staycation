import { useState } from 'react'
import { DateRangePicker } from '@/components/dashboard/DateRangePicker'
import { MetricCardRow } from '@/components/dashboard/MetricCardRow'
import { TrendLineChart } from '@/components/dashboard/TrendLineChart'
import { ChannelMixDonut } from '@/components/dashboard/ChannelMixDonut'
import { RecentBookingsFeed } from '@/components/dashboard/RecentBookingsFeed'
import { useTrendData, useChannelMix } from '@/hooks/useMetrics'
import { useRecentBookings } from '@/hooks/useBookings'
import type { DateRange } from '@/types'

export function DashboardPage() {
  const [dateRange, setDateRange] = useState<DateRange>('30d')
  const { data: trendData } = useTrendData(dateRange)
  const { data: channelMix } = useChannelMix(dateRange)
  const { data: recentBookings } = useRecentBookings(5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Your analytics at a glance</p>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      {/* Metric Cards */}
      <MetricCardRow dateRange={dateRange} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendLineChart data={trendData ?? []} />
        <ChannelMixDonut data={channelMix ?? []} />
      </div>

      {/* Recent Bookings */}
      <RecentBookingsFeed bookings={recentBookings ?? []} />
    </div>
  )
}
