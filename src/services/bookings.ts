import { supabase } from '@/lib/supabase'
import type { Booking, ManualBookingInput, DateRange } from '@/types'
import { format } from 'date-fns'

export const bookingsService = {
  async getBookings(dateRange: DateRange): Promise<Booking[]> {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90
    const start = format(new Date(Date.now() - days * 86_400_000), 'yyyy-MM-dd')
    const { data, error } = await supabase
      .from('bookings').select('*')
      .gte('check_in', start)
      .order('check_in', { ascending: true })
    if (error) throw error
    return (data ?? []) as Booking[]
  },

  async getRecentBookings(limit = 5): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings').select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return (data ?? []) as Booking[]
  },

  async createManualBooking(input: ManualBookingInput): Promise<Booking> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase.from('bookings').insert({
      user_id:    user.id,
      source:     'manual',
      guest_name: input.guest_name,
      guest_email:    input.guest_email,
      guest_phone:     input.guest_phone,
      guest_count:     input.guest_count,
      check_in:       input.check_in,
      check_out:      input.check_out,
      check_in_type:   input.check_in_type,
      special_requests: input.special_requests,
      revenue:         input.revenue,
      status:          'upcoming',
    }).select().single()
    if (error) throw error
    return data as Booking
  },

  subscribeToNewBookings(callback: (booking: Booking) => void) {
    return supabase
      .channel('bookings-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        callback(payload.new as Booking)
      })
      .subscribe()
  },
}
