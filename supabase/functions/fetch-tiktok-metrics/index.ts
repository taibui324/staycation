// fetch-tiktok-metrics — fetches TikTok video stats
// Triggered by pg_cron every 6 hours
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

Deno.serve(async () => {
  const { data: channels } = await supabase
    .from('channels')
    .select('id, access_token')
    .eq('is_active', true)
    .eq('platform', 'tiktok')

  const results: { channel: string; success: boolean; error?: string }[] = []

  for (const ch of channels ?? []) {
    if (!ch.access_token) continue
    try {
      // TikTok Marketing API — get video stats for last 30 days
      const url = 'https://business-api.tiktok.com/portal/api?version=v1'
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Access-Token': ch.access_token,
        },
        body: JSON.stringify({
          query: `SELECT video_id, video_title, impressions, video_views, engagement
                  FROM adgroup_daily_data WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
          version: 1,
          service_name: 'aweme',
        }),
      })

      if (!response.ok) throw new Error(`TikTok API error: ${response.status}`)

      const data = await response.json()
      const rows = data?.data?.page_data ?? []

      // Aggregate by day
      const byDate = new Map<string, { impressions: number; engagement: number }>()
      for (const row of rows) {
        const date = row.date ?? new Date().toISOString().split('T')[0]
        const existing = byDate.get(date) ?? { impressions: 0, engagement: 0 }
        byDate.set(date, {
          impressions: existing.impressions + (row.impressions ?? 0),
          engagement: existing.engagement + (row.engagement ?? 0),
        })
      }

      for (const [date, metrics] of byDate.entries()) {
        await supabase.from('metrics').upsert({
          channel_id: ch.id,
          date,
          impressions: metrics.impressions,
          reach: metrics.impressions,
          engagement: metrics.engagement,
          bookings: 0,
          revenue: 0,
        }, { onConflict: 'channel_id,date' })
      }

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
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        status: 'failed',
        error_message: error,
        next_retry_at: new Date(Date.now() + 30 * 60_000).toISOString(),
      })
      results.push({ channel: ch.id, success: false, error })
    }
  }

  return Response.json({ processed: results.length, results })
})
