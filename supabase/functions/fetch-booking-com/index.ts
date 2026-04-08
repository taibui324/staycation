// fetch-booking-com — polls Booking.com reservations every 2 hours
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

Deno.serve(async () => {
  const { data: channels } = await supabase
    .from('channels')
    .select('id, access_token, user_id')
    .eq('is_active', true)
    .eq('platform', 'booking')

  const results: { channel: string; success: boolean; bookingsCreated: number }[] = []

  for (const ch of channels ?? []) {
    if (!ch.access_token) continue
    try {
      // Booking.com Connectivity API — fetch reservations
      const response = await fetch('https://supply-api.booking.com/properties/booking_quotes', {
        headers: {
          'Authorization': `Bearer ${ch.access_token}`,
          'Accept': 'application/json',
        },
      })

      if (!response.ok) throw new Error(`Booking.com API error: ${response.status}`)
      const data = await response.json()

      for (const reservation of data.reservations ?? []) {
        await supabase.from('bookings').upsert({
          user_id: ch.user_id,
          channel_id: ch.id,
          source: 'booking',
          external_id: reservation.id,
          guest_name: reservation.guest_name ?? 'Booking.com Guest',
          guest_email: reservation.guest_email ?? null,
          guest_phone: reservation.guest_phone ?? null,
          guest_count: reservation.guests ?? 1,
          check_in: reservation.checkin,
          check_out: reservation.checkout,
          revenue: reservation.total_revenue ?? 0,
          status: 'upcoming',
          synced_at: new Date().toISOString(),
        }, { onConflict: 'external_id' })
      }

      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        last_synced_at: new Date().toISOString(),
        status: 'success',
        error_message: null,
      })

      results.push({ channel: ch.id, success: true, bookingsCreated: (data.reservations ?? []).length })
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        status: 'failed',
        error_message: error,
      })
      results.push({ channel: ch.id, success: false, bookingsCreated: 0 })
    }
  }

  return Response.json({ results })
})
