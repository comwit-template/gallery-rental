import type { Query } from '@comwit/state'
import type { BookingStatus } from '@/lib/venue'
import type { AdminBooking, BookingFilter } from '@/services/admin/api/booking'
import type { Pageable } from '@/server/repository/types'

export type { AdminBooking } from '@/services/admin/api/booking'
export type BookingListArg = BookingFilter & { page: number }

export type AdminBookingState = {
  arg: BookingListArg
  list: Query<Pageable<AdminBooking>, BookingListArg>
  counts: Query<Record<BookingStatus, number> | null>
  /** 옆 창에 연 예약 */
  openId: string | null
  detail: Query<AdminBooking | null, string, AdminBooking>
  busy: boolean
}
export type AdminBookingActions = {
  show(change: Partial<BookingListArg>): void
  open(id: string | null): void
  setStatus(booking: AdminBooking, to: BookingStatus): Promise<void>
  setNote(id: string, note: string): Promise<void>
  remove(id: string): Promise<void>
}
