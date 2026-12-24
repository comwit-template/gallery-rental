import type { z } from 'zod'
import type { Day, RentDay } from '@/lib/booking'
import type * as schema from './schema'

export type Venue = z.infer<typeof schema.venueSchema>
export type Plan = z.infer<typeof schema.planSchema>
export type Piece = z.infer<typeof schema.pieceSchema>
export type Placed = z.infer<typeof schema.placedSchema>
export type RoomInput = z.infer<typeof schema.roomSchema>
export type Place = RoomInput['place']
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 방 */
export type Room = Omit<RoomInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 방 수가 적어 한 번에 읽는다. */
export type VenueView = { venue: Venue; rooms: Room[]; questions: Question[] }

/** 신청을 받는 날까지 방마다의 하루. 누가 예약했는지는 담지 않는다. */
export type RentCalendar = {
  today: Day
  rooms: Record<string, RentDay[]>
  /** 날마다 이미 나간 집기의 개수. { '2026-12-29': { plinth: 4 } } */
  pieces: Record<Day, Record<string, number>>
}

/** 값 내역 한 줄. 예약에 그대로 남겨 나중에 요금이 바뀌어도 그때의 값을 보여 준다. */
export type QuoteLine = { label: string; detail: string; amount: number }
export type Quote = { lines: QuoteLine[]; total: number }

export type Booking = {
  id: string
  code: string
  roomIds: string[]
  /** 신청할 때의 방 이름. '앞방, 큰방' */
  roomName: string
  /** 여는 첫날과 마지막 날 */
  from: Day
  to: Day
  setup: number
  teardown: number
  layout: Placed[]
  lines: QuoteLine[]
  total: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
