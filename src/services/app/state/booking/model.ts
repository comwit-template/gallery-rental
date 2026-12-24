import { model, query } from '@comwit/state'
import type { Booking, RentCalendar } from '@/lib/venue'
import { bookingApi, recentBookings } from '../source'
import type { BookingState } from './types'

export const booking = model<BookingState>({
  calendar: query<RentCalendar | null>({ initialData: null, queryFn: () => bookingApi.calendar() }),
  recent: query<Booking[]>({ initialData: [], queryFn: recentBookings }),
  shown: null,
  busy: false,
})
