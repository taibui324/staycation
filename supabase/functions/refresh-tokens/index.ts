// refresh-tokens — finds channels expiring within 7 days and refreshes them
// Triggered by pg_cron daily
import { createClient } from '@supabase/supabase-js'
import { addDays, isBefore } from 'https://deno.land/x/deno_util@0.0.3/date.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, serviceKey)

const REFRESH_THRESHOLD_DAYS = 7

async function refreshMetaToken(channelId: string, refreshToken: string) {
  const response = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'fb_exchange_token',
      fb_exchange_token: refreshToken,
      client_id: Deno.env.get('META_APP_ID')!,
      client_secret: Deno.env.get('META_APP_SECRET')!,
    }),
  })
  const data = await response.json()
  if (data.access_token) {
    const expiresAt = addDays(new Date(), 60).toISOString()
    await supabase.from('channels').update({
      access_token: data.access_token,
      token_expires_at: expiresAt,
    }).eq('id', channelId)
    await supabase.from('refresh_jobs').update({ status: 'success' }).eq('channel_id', channelId)
  }
}

Deno.serve(async () => {
  const { data: channels } = await supabase
    .from('channels')
    .select('id, platform, refresh_token, token_expires_at')
    .eq('is_active', true)
    .in('platform', ['instagram', 'facebook'])

  const threshold = addDays(new Date(), REFRESH_THRESHOLD_DAYS)
  const eligible = (channels ?? []).filter(ch =>
    ch.token_expires_at && isBefore(new Date(ch.token_expires_at), threshold)
  )

  const results: { channel: string; success: boolean }[] = []
  for (const ch of eligible) {
    try {
      if (ch.platform === 'instagram' || ch.platform === 'facebook') {
        await refreshMetaToken(ch.id, ch.refresh_token)
      }
      results.push({ channel: ch.id, success: true })
    } catch (err) {
      await supabase.from('refresh_jobs').upsert({
        channel_id: ch.id,
        status: 'failed',
        error_message: err instanceof Error ? err.message : String(err),
      })
      results.push({ channel: ch.id, success: false })
    }
  }

  return Response.json({ refreshed: results.filter(r => r.success).length, results })
})
