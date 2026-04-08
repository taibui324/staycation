import { Calendar } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import type { Booking } from '@/types'
import { PLATFORM_COLORS } from '@/types'

interface RecentBookingsFeedProps {
  bookings: Booking[]
}

export function RecentBookingsFeed({ bookings }: RecentBookingsFeedProps) {
  if (!bookings.length) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Bookings</h3>
        <p className="text-sm text-gray-400 text-center py-8">No bookings yet</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Bookings</h3>
      <div className="space-y-3">
        {bookings.map(booking => {
          const sourceColor = PLATFORM_COLORS[booking.source as keyof typeof PLATFORM_COLORS] ?? '#888'
          return (
            <div key={booking.id} className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
              {/* Source badge */}
              <div
                className="mt-0.5 w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: sourceColor }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-700 truncate">{booking.guest_name}</p>
                  <p className="text-sm font-semibold text-gray-800 shrink-0">
                    ${booking.revenue.toFixed(0)}
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Calendar className="w-3 h-3" />
                    {format(parseISO(booking.check_in), 'MMM d')}
                    {' – '}
                    {format(parseISO(booking.check_out), 'MMM d')}
                  </span>
                  <span
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize"
                    style={{ backgroundColor: `${sourceColor}20`, color: sourceColor }}
                  >
                    {booking.source}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
