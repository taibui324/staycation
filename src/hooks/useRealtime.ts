import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { DailyMetric, Booking } from '@/types'
import { showBookingToast } from '@/lib/notifications'

export function useRealtimeMetrics(onMetric: (metric: DailyMetric) => void) {
  const qc = useQueryClient()
  useEffect(() => {
    const channel = supabase
      .channel('metrics-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'metrics' }, (payload) => {
        const metric = payload.new as DailyMetric
        qc.invalidateQueries({ queryKey: ['metrics'] })
        qc.invalidateQueries({ queryKey: ['trend'] })
        qc.invalidateQueries({ queryKey: ['channelMix'] })
        onMetric(metric)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [qc, onMetric])
}

export function useRealtimeBookings(onBooking: (booking: Booking) => void) {
  const qc = useQueryClient()
  useEffect(() => {
    const channel = supabase
      .channel('bookings-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        const booking = payload.new as Booking
        qc.invalidateQueries({ queryKey: ['bookings'] })
        qc.invalidateQueries({ queryKey: ['recentBookings'] })
        onBooking(booking)
        showBookingToast(booking)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [qc, onBooking])
}
