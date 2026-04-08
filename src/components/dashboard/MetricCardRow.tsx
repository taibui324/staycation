import { MetricCard } from './MetricCard'
import { useConnectedChannels } from '@/hooks/useChannels'
import { useMetrics } from '@/hooks/useMetrics'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import type { DateRange } from '@/types'

interface MetricCardRowProps {
  dateRange: DateRange
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card animate-pulse">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg bg-gray-200" />
        <div className="w-24 h-4 bg-gray-200 rounded" />
      </div>
      <div className="w-16 h-8 bg-gray-200 rounded mb-3" />
      <div className="w-full h-10 bg-gray-100 rounded" />
    </div>
  )
}

export function MetricCardRow({ dateRange }: MetricCardRowProps) {
  const { data: channels, isLoading: channelsLoading } = useConnectedChannels()
  const { data: metricsData, isLoading: metricsLoading } = useMetrics(dateRange)

  if (channelsLoading || metricsLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (!channels?.length) {
    return (
      <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-10 text-center">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Plus className="w-6 h-6 text-gray-400" />
        </div>
        <h3 className="text-base font-medium text-gray-700 mb-1">No channels connected</h3>
        <p className="text-sm text-gray-400 mb-4">
          Connect your social media and booking accounts to see analytics
        </p>
        <Link
          to="/channels/connect"
          className="inline-flex items-center gap-2 px-4 py-2 bg-rausch text-white text-sm
                     font-medium rounded-lg hover:bg-rausch-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          Connect a Channel
        </Link>
      </div>
    )
  }

  const channelMetrics = metricsData ?? []

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {channelMetrics.length > 0
        ? channelMetrics.map(m => <MetricCard key={m.channel.id} data={m} />)
        : channels.map(ch => (
            <div
              key={ch.id}
              className="bg-white rounded-xl border border-gray-100 p-5 shadow-card opacity-60"
            >
              <p className="text-sm font-medium text-gray-700">{ch.platform}</p>
              <p className="text-xs text-gray-400 mt-1">Loading metrics…</p>
            </div>
          ))
      }
    </div>
  )
}
