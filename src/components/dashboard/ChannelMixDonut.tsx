import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import type { ChannelMixEntry } from '@/types'
import { PLATFORM_COLORS } from '@/types'

interface ChannelMixDonutProps {
  data: ChannelMixEntry[]
}

export function ChannelMixDonut({ data }: ChannelMixDonutProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        No channel mix data
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Channel Mix</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="percentage"
            nameKey="platform"
            label={({ name, value }: { name?: string; value?: number }) =>
              `${name ?? ''} ${(value ?? 0).toFixed(0)}%`
            }
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={PLATFORM_COLORS[entry.platform]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: '8px', border: '1px solid #f0f0f0', fontSize: '12px' }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [`${Number(value).toFixed(1)}%`, 'Share']}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
