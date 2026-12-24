import type { Query } from '@comwit/state'
import type { Day } from '@/lib/booking'
import type { AdminCalendar } from '@/services/admin/api/calendar'

export type { AdminCalendar, AdminDay } from '@/services/admin/api/calendar'
export type CalendarArg = { from: Day; to: Day }

export type AdminCalendarState = {
  days: Query<AdminCalendar | null, CalendarArg>
  busy: boolean
}
/** 성공하면 true. 실패하면 까닭을 알리고 false. */
export type AdminCalendarActions = {
  setPrice(roomId: string, days: Day[], price: number | null): Promise<boolean>
  block(roomId: string, days: Day[], reason: string): Promise<boolean>
  unblock(roomId: string, days: Day[]): Promise<boolean>
}
