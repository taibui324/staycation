import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import type { MetricsByChannel } from '@/types'
import { PLATFORM_LABELS, PLATFORM_COLORS } from '@/types'

interface MetricCardProps {
  data: MetricsByChannel
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function MetricCard({ data }: MetricCardProps) {
  const navigate = useNavigate()
  const { channel, currentPeriod, percentChange } = data
  const primaryMetric = currentPeriod.reach + currentPeriod.engagement
  const color = PLATFORM_COLORS[channel.platform]
  const isPositive = percentChange >= 0

  const sparklineData = data.sparklineData.map((v, i) => ({ i, v }))

  return (
    <div
      onClick={() => navigate(`/channels/${channel.platform}`)}
      className="bg-white rounded-xl border border-gray-100 p-5 shadow-card hover:shadow-md
                 cursor-pointer transition-shadow select-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
            style={{ backgroundColor: color }}
          >
            {channel.platform[0].toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">
              {PLATFORM_LABELS[channel.platform]}
            </p>
            <p className="text-xs text-gray-400">{channel.account_name || 'Connected'}</p>
          </div>
        </div>
      </div>

      {/* Primary metric */}
      <div className="mb-3">
        <p className="text-2xl font-semibold text-gray-800">
          {formatNumber(primaryMetric)}
        </p>
        <p className="text-xs text-gray-400">Reach + Engagement</p>
      </div>

      {/* Change badge */}
      <div className="flex items-center justify-between mb-3">
        <div className={`flex items-center gap-1 text-xs font-medium ${
          isPositive ? 'text-success' : 'text-error'
        }`}>
          {isPositive
            ? <TrendingUp className="w-3 h-3" />
            : <TrendingDown className="w-3 h-3" />
          }
          <span>{Math.abs(percentChange).toFixed(1)}%</span>
        </div>
      </div>

      {/* Sparkline */}
      {sparklineData.length > 1 && (
        <div className="h-10">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={color}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Secondary metrics */}
      <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-2">
        <div>
          <p className="text-xs font-medium text-gray-600">{formatNumber(currentPeriod.impressions)}</p>
          <p className="text-[10px] text-gray-400">Impressions</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-600">{formatNumber(currentPeriod.bookings)}</p>
          <p className="text-[10px] text-gray-400">Bookings</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-600">${currentPeriod.revenue.toFixed(0)}</p>
          <p className="text-[10px] text-gray-400">Revenue</p>
        </div>
      </div>
    </div>
  )
}
