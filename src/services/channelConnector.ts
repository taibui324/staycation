import { supabase } from '@/lib/supabase'
import type { Channel, Platform } from '@/types'

const OAUTH_URLS: Record<Platform, string> = {
  instagram: 'https://api.instagram.com/oauth/authorize',
  facebook: 'https://www.facebook.com/v18.0/dialog/oauth',
  tiktok: 'https://www.tiktok.com/auth/authorize/',
  booking: 'https://connect.booking.com/user_oauth2/authorize',
  airbnb: 'https://www.airbnb.com/oauth2/authorize',
}

const OAUTH_SCOPES: Record<Platform, string> = {
  instagram: 'instagram_basic,instagram_manage_insights',
  facebook: 'pages_read_engagement,instagram_basic,instagram_manage_insights',
  tiktok: 'campaign.read,campaign.write,video.read',
  booking: 'https://connect.booking.com/oauth2/authorize',
  airbnb: '',
}

export const channelConnector = {
  initiateOAuth(platform: Platform): void {
    const url = OAUTH_URLS[platform]
    const scope = OAUTH_SCOPES[platform]
    const clientId = import.meta.env[`VITE_${platform.toUpperCase()}_CLIENT_ID`]
    if (!clientId) throw new Error(`Missing client ID for ${platform}`)
    const redirectUri = `${window.location.origin}/channels/${platform}`
    window.location.href = `${url}?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&response_type=code`
  },

  async handleCallback(platform: Platform, code: string): Promise<Channel> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase.functions.invoke('oauth-callback', {
      body: { platform, code, userId: user.id },
    })

    if (error) throw error
    return data.channel as Channel
  },

  async disconnect(channelId: string): Promise<void> {
    const { error } = await supabase
      .from('channels')
      .update({ is_active: false })
      .eq('id', channelId)
    if (error) throw error

    // Best-effort token revocation — skip if platform unknown
    const channel = await supabase.from('channels').select('platform, access_token').eq('id', channelId).single()
    if (channel.data?.access_token) {
      try {
        await supabase.functions.invoke('revoke-token', {
          body: { token: channel.data.access_token },
        })
      } catch {
        // Best-effort revocation
      }
    }
  },

  async getConnectedChannels(): Promise<Channel[]> {
    const { data, error } = await supabase
      .from('channels')
      .select('*')
      .eq('is_active', true)
      .order('connected_at', { ascending: false })
    if (error) throw error
    return (data ?? []) as Channel[]
  },
}
