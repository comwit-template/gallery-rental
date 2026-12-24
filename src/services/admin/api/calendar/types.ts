import type { Day, DayRole, RentDay } from '@/lib/booking'
import type { BookingStatus } from '@/lib/venue'

export type AdminDay = RentDay & {
  /** 요일 요금 대신 그날만의 요금을 정했는지 */
  special: boolean
  /** 막은 까닭. 막지 않았으면 null */
  blocked: string | null
  booking: { id: string; name: string; status: BookingStatus; role: DayRole } | null
}
export type AdminCalendar = { today: Day; rooms: { id: string; name: string; active: boolean; days: AdminDay[] }[] }

export interface AdminCalendarAPI {
  /** from 부터 to 앞까지 모든 방의 하루하루 */
  find: (from: Day, to: Day) => Promise<AdminCalendar>
  /** 고른 날만의 하루 요금을 정한다. null 이면 요일 요금으로 되돌린다. */
  setPrice: (roomId: string, days: Day[], price: number | null) => Promise<void>
  /** 고른 날을 막는다. 예약이 하나라도 섞이면 아무 날도 막지 않는다. */
  block: (roomId: string, days: Day[], reason: string) => Promise<void>
  unblock: (roomId: string, days: Day[]) => Promise<void>
}
