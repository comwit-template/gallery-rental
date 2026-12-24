import type { Booking } from '@/lib/venue'

const KEY = 'vacant:sample-bookings'
// 저장을 막은 미리보기 창에서도 화면을 끝까지 볼 수 있게 이 창에만 기억해 둔다.
let memory: Booking[] = []

/** 이 브라우저에서 신청한 견본 예약. 어디에도 보내지 않는다. */
export function keptBookings(): Booking[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(kept) && kept.length ? (kept as Booking[]) : memory
  } catch {
    return memory
  }
}

export function keepBookings(bookings: Booking[]): void {
  memory = bookings.slice(0, 10)
  try {
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {
    // 저장이 막혀 있으면 이 창에서만 기억한다.
  }
}
