// fetch-meta-metrics — fetches Instagram + Facebook insights via Meta Graph API
// Triggered by pg_cron every 4 hours
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

interface MetricPayload {
  impressions: number
  reach: number
  engagement: number
  bookings: number
  revenue: number
  date: string
}

async function fetchInstagramInsights(channelId: string, accessToken: string): Promise<MetricPayload[]> {
  const since = Math.floor((Date.now() - 30 * 86_400_000) / 1000) // 30 days ago
  const url = `https://graph.instagram.com/v18.0/me/insights?metric=impressions,reach,engagement&period=day&since=${since}&access_token=${accessToken}`

  const response = await fetch(url)
  if (!response.ok) throw new Error(`Instagram API error: ${response.status}`)

  const data = await response.json()
  if (!data.data) return []

  return data.data[0]?.values?.map((v: { value: number; end_time: string }) => ({
    impressions: v.value,
    reach: v.value,
    engagement: 0,
    bookings: 0,
    revenue: 0,
    date: new Date(v.end_time).toISOString().split('T')[0],
  })) ?? []
}

async function upsertMetric(channelId: string, payload: MetricPayload) {
  await supabase.from('metrics').upsert({
    channel_id: channelId,
    date: payload.date,
    impressions: payload.impressions,
    reach: payload.reach,
    engagement: payload.engagement,
    bookings: payload.bookings,
    revenue: payload.revenue,
  }, { onConflict: 'channel_id,date' })
}

Deno.serve(async () => {
  // Get all active Meta channels (instagram + facebook)
  const { data: channels } = await supabase
    .from('channels')
    .select('id, access_token, platform')
    .eq('is_active', true)
    .in('platform', ['instagram', 'facebook'])

  const results: { channel: string; success: boolean; error?: string }[] = []

  for (const ch of channels ?? []) {
    if (!ch.access_token) continue
    try {
      const metrics = await fetchInstagramInsights(ch.id, ch.access_token)
      for (const metric of metrics) {
        await upsertMetric(ch.id, metric)
      }

      // Update refresh job
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        last_synced_at: new Date().toISOString(),
        status: 'success',
        error_message: null,
        next_retry_at: null,
      })

      results.push({ channel: ch.id, success: true })
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      // Record failure
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        status: 'failed',
        error_message: error,
        next_retry_at: new Date(Date.now() + 30 * 60_000).toISOString(), // 30 min retry
      })
      results.push({ channel: ch.id, success: false, error })
    }
  }

  return Response.json({ processed: results.length, results })
})
