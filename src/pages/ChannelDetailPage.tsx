import { useParams } from 'react-router-dom'
import { useMetrics } from '@/hooks/useMetrics'
import { PLATFORM_LABELS } from '@/types'
import type { DateRange } from '@/types'
import { useState } from 'react'
import { DateRangePicker } from '@/components/dashboard/DateRangePicker'

export function ChannelDetailPage() {
  const { platform } = useParams<{ platform: string }>()
  const [dateRange, setDateRange] = useState<DateRange>('30d')
  const { data: allMetrics } = useMetrics(dateRange)
  const channelMetrics = allMetrics?.find(m => m.channel.platform === platform)

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            {PLATFORM_LABELS[platform as keyof typeof PLATFORM_LABELS] ?? platform}
          </h2>
          <p className="text-sm text-gray-500 mt-1">Channel performance details</p>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      {channelMetrics ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Impressions', value: channelMetrics.currentPeriod.impressions },
            { label: 'Reach', value: channelMetrics.currentPeriod.reach },
            { label: 'Engagement', value: channelMetrics.currentPeriod.engagement },
            { label: 'Bookings', value: channelMetrics.currentPeriod.bookings },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-card">
              <p className="text-2xl font-semibold text-gray-800">{value.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center shadow-card">
          <p className="text-gray-400 text-sm">No metrics data for this channel yet.</p>
        </div>
      )}
    </div>
  )
}
