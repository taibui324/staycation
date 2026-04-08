import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { TrendDataPoint } from '@/types'

interface TrendLineChartProps {
  data: TrendDataPoint[]
}

export function TrendLineChart({ data }: TrendLineChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        No trend data available
      </div>
    )
  }

  const formatted = data.map(d => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Engagement Trend</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={formatted}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#AFAFAF' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#AFAFAF' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #f0f0f0',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="impressions"
            stroke="#FF5A5F"
            strokeWidth={2}
            dot={false}
            name="Impressions"
          />
          <Line
            type="monotone"
            dataKey="engagement"
            stroke="#8B5CF6"
            strokeWidth={2}
            dot={false}
            name="Engagement"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
