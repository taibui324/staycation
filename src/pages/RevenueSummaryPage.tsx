import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { supabase } from '@/lib/supabase'
import { ManualRevenueForm } from '@/components/bookings/ManualRevenueForm'
import { aggregateRevenue } from '@/lib/revenueSummary'
import type { DailyMetric, ManualEntry } from '@/types'

export function RevenueSummaryPage() {
  const { data: metrics } = useQuery({
    queryKey: ['revenue-metrics'],
    queryFn: async () => {
      const { data } = await supabase.from('metrics').select('channel_id, revenue')
      return (data ?? []) as Pick<DailyMetric, 'channel_id' | 'revenue'>[]
    },
    staleTime: 5 * 60 * 1000,
  })

  const { data: manualEntries } = useQuery({
    queryKey: ['revenue-manual'],
    queryFn: async () => {
      const { data } = await supabase.from('manual_entries').select('*')
      return (data ?? []) as ManualEntry[]
    },
    staleTime: 5 * 60 * 1000,
  })

  const revenue = aggregateRevenue(
    (metrics ?? []).map(m => ({ ...m, user_id: '', channel_id: m.channel_id, date: '', impressions: 0, reach: 0, engagement: 0, bookings: 0, created_at: '' })),
    manualEntries ?? []
  )

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Revenue Summary</h2>
        <p className="text-sm text-gray-500 mt-1">Track revenue across all channels</p>
      </div>

      {/* Total */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-card">
        <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
        <p className="text-4xl font-bold text-gray-800">${revenue.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
      </div>

      {/* Revenue form + chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual entry form */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Add Manual Entry</h3>
          <ManualRevenueForm />
        </div>

        {/* Chart placeholder */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Revenue by Channel</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#FF5A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
