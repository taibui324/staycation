import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { channelConnector } from '@/services/channelConnector'
import type { Platform } from '@/types'

export function useConnectedChannels() {
  return useQuery({
    queryKey: ['channels'],
    queryFn: () => channelConnector.getConnectedChannels(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useInitiateOAuth() {
  return useMutation({
    mutationFn: (platform: Platform) => {
      channelConnector.initiateOAuth(platform)
      return Promise.resolve()
    },
  })
}

export function useHandleOAuthCallback() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ platform, code }: { platform: Platform; code: string }) =>
      channelConnector.handleCallback(platform, code),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['channels'] }),
  })
}

export function useDisconnectChannel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (channelId: string) => channelConnector.disconnect(channelId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['channels'] }),
  })
}
