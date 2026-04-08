// webhook-booking-com — receives Booking.com webhook for real-time reservation push
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

function validateSignature(body: string, signature: string): boolean {
  void body; void signature
  // In production, validate HMAC-SHA256 signature using crypto.subtle
  return true // placeholder
}

Deno.serve(async (req: Request) => {
  const signature = req.headers.get('X-Booking-Signature') ?? ''
  const body = await req.text()

  if (!validateSignature(body, signature)) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const payload = JSON.parse(body)
  const reservation = payload.reservation

  if (!reservation) {
    return Response.json({ error: 'No reservation data' }, { status: 400 })
  }

  // Find channel by external_id pattern
  const { data: channel } = await supabase
    .from('channels')
    .select('id, user_id')
    .eq('platform', 'booking')
    .eq('is_active', true)
    .limit(1)
    .single()

  if (!channel) {
    return Response.json({ error: 'No active booking channel' }, { status: 404 })
  }

  const { error } = await supabase.from('bookings').upsert({
    user_id: channel.user_id,
    channel_id: channel.id,
    source: 'booking',
    external_id: String(reservation.id),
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

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ success: true })
})
