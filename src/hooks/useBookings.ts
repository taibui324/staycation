import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingsService } from '@/services/bookings'
import { showBookingToast } from '@/lib/notifications'
import type { Booking, ManualBookingInput, DateRange } from '@/types'

export function useBookings(dateRange: DateRange) {
  return useQuery({
    queryKey: ['bookings', dateRange],
    queryFn: () => bookingsService.getBookings(dateRange),
    staleTime: 5 * 60 * 1000,
  })
}

export function useRecentBookings(limit = 5) {
  return useQuery({
    queryKey: ['recentBookings', limit],
    queryFn: () => bookingsService.getRecentBookings(limit),
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateManualBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ManualBookingInput) => bookingsService.createManualBooking(input),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['recentBookings'] })
      showBookingToast(booking)
    },
  })
}

export function useRealtimeBookings(onBooking: (booking: Booking) => void) {
  const queryClient = useQueryClient()
  return bookingsService.subscribeToNewBookings((booking) => {
    queryClient.invalidateQueries({ queryKey: ['bookings'] })
    queryClient.invalidateQueries({ queryKey: ['recentBookings'] })
    onBooking(booking)
  })
}
