import type { Booking, BookingStatus } from '@/lib/venue'
import type { PageRequest, Pageable } from '@/server/repository/types'

/** 주인만 보는 메모가 붙은 예약 */
export type AdminBooking = Booking & { note: string }
export type BookingFilter = { status: BookingStatus | null; search: string }

export interface AdminBookingAPI {
  findAll: (filter: BookingFilter, pageable: PageRequest) => Promise<Pageable<AdminBooking>>
  find: (id: string) => Promise<AdminBooking | null>
  counts: () => Promise<Record<BookingStatus, number>>
  /** from 은 화면에서 보던 상태. 그 사이 바뀌었으면 거절한다. */
  setStatus: (id: string, from: BookingStatus, to: BookingStatus) => Promise<void>
  setNote: (id: string, note: string) => Promise<void>
  /** 취소했거나 이용을 마친 예약의 개인정보를 완전히 지운다. */
  remove: (id: string) => Promise<void>
}
