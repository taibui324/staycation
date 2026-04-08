import type { Channel } from '@/types'
import { addDays, isBefore, parseISO } from 'date-fns'

/**
 * Returns channels whose access tokens expire within `days` from today.
 * @param channels - all active channels for a user
 * @param days - days threshold (default 7)
 */
export function getEligibleForRefresh(
  channels: Channel[],
  days = 7
): Channel[] {
  const threshold = addDays(new Date(), days)
  return channels.filter(ch => {
    if (!ch.token_expires_at) return false
    return isBefore(parseISO(ch.token_expires_at), threshold)
  })
}
