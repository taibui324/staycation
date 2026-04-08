import { Check } from 'lucide-react'
import { useConnectedChannels, useDisconnectChannel } from '@/hooks/useChannels'
import { useInitiateOAuth } from '@/hooks/useChannels'
import toast from 'react-hot-toast'
import { PLATFORM_LABELS, PLATFORM_COLORS } from '@/types'
import type { Platform } from '@/types'

const PLATFORMS: Platform[] = ['instagram', 'facebook', 'tiktok', 'booking', 'airbnb']

export function ChannelConnectPage() {
  const { data: channels } = useConnectedChannels()
  const disconnect = useDisconnectChannel()
  const initiateOAuth = useInitiateOAuth()

  const connectedIds = new Set(channels?.map(c => c.platform) ?? [])

  async function handleConnect(platform: Platform) {
    try {
      initiateOAuth.mutate(platform)
    } catch {
      toast.error(`Failed to start OAuth for ${platform}`)
    }
  }

  async function handleDisconnect(channelId: string, platform: Platform) {
    if (!confirm('Disconnect this channel? Metrics history will be preserved.')) return
    try {
      await disconnect.mutateAsync(channelId)
      toast.success(`${PLATFORM_LABELS[platform]} disconnected`)
    } catch {
      toast.error('Failed to disconnect channel')
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Connect Channels</h2>
        <p className="text-sm text-gray-500 mt-1">
          Link your social media and booking accounts to aggregate metrics
        </p>
      </div>

      {/* Connect buttons */}
      <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-100 shadow-card">
        {PLATFORMS.map(platform => {
          const isConnected = connectedIds.has(platform)
          const color = PLATFORM_COLORS[platform]
          return (
            <div key={platform} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: color }}
                >
                  {platform[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {PLATFORM_LABELS[platform]}
                  </p>
                  {isConnected && (
                    <span className="flex items-center gap-1 text-xs text-success">
                      <Check className="w-3 h-3" /> Connected
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() =>
                  isConnected
                    ? handleDisconnect(
                        channels?.find(c => c.platform === platform)?.id ?? '',
                        platform
                      )
                    : handleConnect(platform)
                }
                className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                  isConnected
                    ? 'text-error hover:bg-error/10'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          )
        })}
      </div>

      {/* Connected accounts */}
      {!!channels?.length && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Connected Accounts</h3>
          <div className="space-y-2">
            {channels.map(ch => (
              <div
                key={ch.id}
                className="flex items-center justify-between bg-white rounded-lg border
                           border-gray-100 px-4 py-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: PLATFORM_COLORS[ch.platform] }}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700">{ch.account_name}</p>
                    <p className="text-xs text-gray-400">{PLATFORM_LABELS[ch.platform]}</p>
                  </div>
                </div>
                <span className="text-xs text-success bg-success-bg px-2 py-0.5 rounded-full font-medium">
                  Live
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
