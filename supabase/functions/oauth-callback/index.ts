// oauth-callback — handles OAuth2 callback, exchanges code for tokens
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

Deno.serve(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const platform = searchParams.get('platform') as 'instagram' | 'facebook' | 'tiktok'

  if (!code || !platform) {
    return Response.json({ error: 'Missing code or platform' }, { status: 400 })
  }

  // Get user from auth header
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: { user }, error: authError } = await supabase.auth.getUser(
    authHeader.replace('Bearer ', '')
  )
  if (authError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    let tokenData: { access_token: string; refresh_token: string; expires_in?: number }

    if (platform === 'instagram' || platform === 'facebook') {
      // Meta Graph API token exchange
      const response = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
        method: 'POST',
        body: new URLSearchParams({
          client_id: Deno.env.get('META_APP_ID')!,
          client_secret: Deno.env.get('META_APP_SECRET')!,
          redirect_uri: `${Deno.env.get('APP_URL')}/channels/${platform}`,
          code,
          grant_type: 'authorization_code',
        }),
      })
      tokenData = await response.json()
    } else {
      return Response.json({ error: `Platform ${platform} not supported` }, { status: 400 })
    }

    const expiresAt = tokenData.expires_in
      ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
      : new Date(Date.now() + 60 * 86_400_000).toISOString() // default 60 days

    // Get account name
    const accountResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?access_token=${tokenData.access_token}`
    )
    const accountInfo = await accountResponse.json()

    // Upsert channel
    const { data: channel } = await supabase.from('channels').upsert({
      user_id: user.id,
      platform,
      account_id: accountInfo.id ?? '',
      account_name: accountInfo.name ?? platform,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token ?? '',
      token_expires_at: expiresAt,
      is_active: true,
    }, { onConflict: 'user_id,platform' }).select().single()

    return Response.json({ channel, success: true })
  } catch (err) {
    return Response.json({
      error: err instanceof Error ? err.message : 'OAuth exchange failed'
    }, { status: 500 })
  }
})
