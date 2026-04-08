// fetch-airbnb-ical — parses Airbnb iCal feed every 2 hours
import { createClient } from '@supabase/supabase-js'
import { parseICalFeed, eventsToBookings } from '../_shared/icalParser'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

Deno.serve(async () => {
  const { data: channels } = await supabase
    .from('channels')
    .select('id, access_token, user_id') // access_token used as iCal URL
    .eq('is_active', true)
    .eq('platform', 'airbnb')

  const results: { channel: string; success: boolean; events: number }[] = []

  for (const ch of channels ?? []) {
    if (!ch.access_token) continue
    try {
      const response = await fetch(ch.access_token) // iCal URL stored as access_token
      if (!response.ok) throw new Error(`iCal fetch error: ${response.status}`)

      const icalText = await response.text()
      const events = parseICalFeed(icalText)
      const bookings = eventsToBookings(events, ch.user_id, ch.id)

      for (const booking of bookings) {
        await supabase.from('bookings').upsert(booking, { onConflict: 'external_id' })
      }

      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        last_synced_at: new Date().toISOString(),
        status: 'success',
        error_message: null,
      })

      results.push({ channel: ch.id, success: true, events: events.length })
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        status: 'failed',
        error_message: error,
      })
      results.push({ channel: ch.id, success: false, events: 0 })
    }
  }

  return Response.json({ results })
})
