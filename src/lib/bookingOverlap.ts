import type { Booking } from '@/types'

interface OverlapGroup {
  bookings: Booking[]
  startDate: Date
  endDate: Date
}

/**
 * Group bookings that share at least one overlapping date.
 * Returns groups sorted by start date.
 */
export function detectOverlapGroups(bookings: Booking[]): OverlapGroup[] {
  if (!bookings.length) return []

  // Sort bookings by check_in
  const sorted = [...bookings].sort(
    (a, b) => a.check_in.localeCompare(b.check_in)
  )

  const groups: OverlapGroup[] = []
  let currentGroup: OverlapGroup | null = null

  for (const booking of sorted) {
    const start = new Date(booking.check_in)
    const end   = new Date(booking.check_out)
    const startTs = start.getTime()
    const endTs   = end.getTime() - 1

    if (!currentGroup) {
      currentGroup = { bookings: [booking], startDate: start, endDate: end }
      continue
    }

    // Check if this booking overlaps with any in the current group
    const overlaps = currentGroup.bookings.some(b => {
      const bs = new Date(b.check_in).getTime()
      const be = new Date(b.check_out).getTime() - 1
      return startTs < be && endTs > bs
    })

    if (overlaps) {
      currentGroup.bookings.push(booking)
      if (start < currentGroup.startDate) currentGroup.startDate = start
      if (end > currentGroup.endDate) currentGroup.endDate = end
    } else {
      groups.push(currentGroup)
      currentGroup = { bookings: [booking], startDate: start, endDate: end }
    }
  }

  if (currentGroup) groups.push(currentGroup)
  return groups
}

/**
 * For a given group, return the count badge text.
 * e.g. { bookings: [b1, b2, b3] } → "3 bookings"
 */
export function groupBadgeText(group: OverlapGroup): string {
  const count = group.bookings.length
  return count === 1 ? '' : `${count} bookings`
}
