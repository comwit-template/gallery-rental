import 'server-only'
import { z } from 'zod'
import { addDays, bookableUntil, buildDays, daysFrom, isDay, kstToday, type Day, type Rate, type RentDay } from '@/lib/booking'
import { countPieces, layoutSchema, venueSchema, type Booking, type Room, type RoomInput, type RentCalendar, type Venue } from '@/lib/venue'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { bookingRepository, resourceRepository, siteRepository, slotRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'
import type { ResourceInput, ResourceRow } from '@/server/repository/resource'

type RoomContent = Pick<RoomInput, 'line' | 'text' | 'place' | 'window' | 'mobileWindow' | 'photos' | 'specs'>

export async function readVenue(): Promise<Venue> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('공간 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return venueSchema.parse(JSON.parse(content))
}

export const presentRoomInput = (row: ResourceRow, rates: Rate[]): RoomInput => ({
  ...(JSON.parse(row.content) as RoomContent),
  name: row.name,
  active: row.active,
  minDays: row.minLength,
  maxDays: row.maxLength,
  rates: Array.from({ length: 7 }, (_, day) => {
    const rate = rates.find((one) => one.day === String(day))
    return { day: String(day), open: rate?.open ?? false, price: rate?.price ?? 0 }
  }),
})

export function presentRoom(row: ResourceRow, rates: Rate[]): Room {
  const { active: _active, ...room } = presentRoomInput(row, rates)
  return { ...room, id: row.id, slug: row.slug }
}

/** 화면의 방을 자원 한 줄과 요일마다의 요금으로 바꾼다. 방은 하루 단위 자원이다. */
export function toResource(room: RoomInput): { input: ResourceInput; rates: Rate[] } {
  const { name, active, minDays, maxDays, rates, ...content } = room
  return { rates, input: { name, active, unit: 'day', minLength: minDays, maxLength: maxDays, content: JSON.stringify(content satisfies RoomContent) } }
}

export type DayDetail = RentDay & {
  /** 요일 요금 대신 그날만의 요금을 정했는지 */
  special: boolean
  /** 막은 까닭. 막지 않았으면 null */
  blocked: string | null
  booking: { id: string; name: string; status: Booking['status']; role: 'setup' | 'open' | 'teardown' } | null
}

/** 여러 방의 하루하루를 읽는다. 예약한 사람이 들어 있으므로 손님 화면에는 `publicDays` 를 거쳐 내보낸다. */
export async function readDays(venue: Venue, resourceIds: string[], from: Day, to: Day): Promise<Map<string, DayDetail[]>> {
  const [rates, taken] = await Promise.all([
    resourceRepository.findRates(resourceIds, daysFrom(from, to)),
    slotRepository.findTaken(resourceIds, from, to),
  ])
  return new Map(
    resourceIds.map((id) => {
      const mine = new Map(taken.filter((row) => row.resourceId === id).map((row) => [row.slot, row]))
      const states = new Map([...mine].map(([slot, row]) => [slot, row.booking ? 'booked' : 'closed'] as const))
      const own = rates.get(id) ?? []
      const special = new Set(own.map((rate) => rate.day))
      return [
        id,
        buildDays(own, venue.closures, states, from, to).map((one) => {
          const row = mine.get(one.day)
          const booking = row?.booking
          return {
            ...one,
            special: special.has(one.day),
            blocked: row && !booking ? (row.reason ?? '') : null,
            booking: booking
              ? {
                  id: booking.id,
                  name: booking.name,
                  status: booking.status,
                  role: one.day < addDays(booking.startsAt, booking.setupDays) ? 'setup' : one.day >= addDays(booking.endsAt, -booking.teardownDays) ? 'teardown' : 'open',
                }
              : null,
          }
        }),
      ]
    }),
  )
}

export const publicDays = (days: DayDetail[]): RentDay[] => days.map(({ day, price, state }) => ({ day, price, state }))

/** 날마다 이미 나간 집기의 개수. 누가 빌렸는지는 담지 않는다. */
export async function readUsedPieces(from: Day, to: Day): Promise<RentCalendar['pieces']> {
  const used: RentCalendar['pieces'] = {}
  for (const { startsAt, endsAt, layout } of await bookingRepository.findLayouts(from, to)) {
    const counts = Object.entries(countPieces(layoutSchema.parse(JSON.parse(layout))))
    if (!counts.length) continue
    for (const day of daysFrom(startsAt < from ? from : startsAt, endsAt > to ? to : endsAt)) {
      const today = (used[day] ??= {})
      for (const [id, count] of counts) today[id] = (today[id] ?? 0) + count
    }
  }
  return used
}

/** 신청을 받는 기간. 오늘부터 정해 둔 달까지. */
export function bookableRange(venue: Venue): { today: Day; until: Day } {
  const today = kstToday()
  return { today, until: bookableUntil(today, venue.booking.months) }
}

export function presentBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    code: row.code,
    roomIds: JSON.parse(row.resourceIds) as string[],
    roomName: row.resourceNames,
    from: addDays(row.startsAt, row.setupDays),
    to: addDays(row.endsAt, -row.teardownDays - 1),
    setup: row.setupDays,
    teardown: row.teardownDays,
    layout: layoutSchema.parse(JSON.parse(row.layout)),
    lines: JSON.parse(row.lines) as Booking['lines'],
    total: row.total,
    name: row.name,
    phone: row.phone,
    memo: row.memo,
    answers: JSON.parse(row.answers) as Booking['answers'],
    status: row.status,
    createdLabel: kstDateTime(row.createdAt).slice(0, -3),
  }
}

/** 관리자가 한 번에 볼 수 있는 날짜 묶음 */
export const dayList = z.array(z.string().refine(isDay)).min(1, '날짜를 골라 주세요.').max(100, '한 번에 100일까지 고칠 수 있어요.')
export const dayRanges = (days: Day[]) => days.map((day) => ({ startsAt: day, endsAt: addDays(day, 1) }))

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function venueAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[venue]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
