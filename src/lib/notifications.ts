import type { Booking } from '@/types'
import toast from 'react-hot-toast'

/**
 * Shows a toast notification for a new booking.
 * Message contains guest name AND source platform.
 */
export function showBookingToast(booking: Booking): void {
  const platformLabel = booking.source.charAt(0).toUpperCase() + booking.source.slice(1)
  toast.success(`New booking from ${booking.guest_name} via ${platformLabel}`)
}
