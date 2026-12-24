import type { Booking, BookingInput, RentCalendar } from '@/lib/venue'

export interface BookingAPI {
  /** 신청을 받는 기간의 방마다의 하루와 이미 나간 집기의 개수. 누가 예약했는지는 주지 않는다. */
  calendar: () => Promise<RentCalendar>
  /** 대관을 신청한다. 운영자가 확정하기 전까지는 '신청' 이다. */
  create: (input: BookingInput) => Promise<Booking>
  /** 예약번호와 전화번호가 모두 맞을 때만 준다. */
  find: (code: string, phone: string) => Promise<Booking | null>
  /** 아직 확정되지 않은 신청을 신청한 분이 취소한다. */
  cancel: (code: string, phone: string) => Promise<Booking>
}
