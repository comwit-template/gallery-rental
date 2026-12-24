import 'server-only'
import { and, asc, count, desc, eq, exists, gt, gte, inArray, like, lt, ne, or } from 'drizzle-orm'
import { slotsOf, type BookingUnit } from '@/lib/booking'
import type { BookingStatus } from '@/lib/venue'
import { getDb } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { uuid } from './id'
import { contains, toPage } from './page'
import { isTaken } from './slot'
import type { Pageable, PageRequest } from './types'

export type BookingRow = typeof bookings.$inferSelect
export type NewBooking = Omit<BookingRow, 'id' | 'status' | 'note' | 'consentedAt' | 'createdAt' | 'updatedAt'>

/** 예약이 차지하는 칸. 빌린 방마다 설치 첫날부터 철수 마지막 날까지 하루에 한 칸이다. */
const heldSlots = (unit: BookingUnit, { resourceIds, startsAt, endsAt }: Pick<BookingRow, 'resourceIds' | 'startsAt' | 'endsAt'>) =>
  (JSON.parse(resourceIds) as string[]).flatMap((resourceId) => slotsOf(unit, startsAt, endsAt).map((slot) => ({ resourceId, slot })))

/** 방이 많고 기간이 길면 줄이 많아 SQL 변수 한도를 넘지 않게 나눈다. 그래도 한 묶음이라 함께 되돌린다. */
const chunks = <T>(rows: T[]): T[][] => Array.from({ length: Math.ceil(rows.length / 500) }, (_, index) => rows.slice(index * 500, (index + 1) * 500))

/**
 * 예약과 그 칸을 한 묶음으로 저장한다. 빌린 방 가운데 하루라도 이미 찼으면 전부 되돌리고 null 을 준다.
 * 먼저 비었는지 보고 넣는 방식은 두 요청이 동시에 오면 둘 다 통과하므로 쓰지 않는다.
 */
export async function create(unit: BookingUnit, input: NewBooking): Promise<string | null> {
  const db = await getDb()
  const now = new Date()
  const id = uuid()
  const slots = heldSlots(unit, input)
  try {
    await db.batch([
      db.insert(bookings).values({ ...input, id, status: 'requested', consentedAt: now, createdAt: now, updatedAt: now }),
      ...chunks(slots).map((rows) => db.insert(resourceSlots).values(rows.map((row) => ({ ...row, bookingId: id })))),
    ])
    return id
  } catch (error) {
    if (await isTaken(slots)) return null
    throw error
  }
}

export async function findById(id: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(bookings).where(eq(bookings.id, id))
  return row ?? null
}

export async function findByCode(code: string, phone: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(bookings).where(and(eq(bookings.code, code), eq(bookings.phone, phone)))
  return row ?? null
}

export async function findAll(
  filter: { status?: BookingStatus; search?: string },
  { page, limit }: PageRequest,
): Promise<Pageable<BookingRow>> {
  const db = await getDb()
  const word = contains(filter.search)
  const where = and(
    filter.status ? eq(bookings.status, filter.status) : undefined,
    word ? or(like(bookings.name, word), like(bookings.phone, word), like(bookings.code, word.toUpperCase())) : undefined,
  )
  // 신청과 확정은 곧 오실 분부터, 나머지는 최근 것부터 본다.
  const order = filter.status === 'requested' || filter.status === 'confirmed' ? asc : desc
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(bookings)
      .where(where)
      .orderBy(order(bookings.startsAt), order(bookings.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ total: count() }).from(bookings).where(where),
  ])
  return toPage(rows, total, { page, limit })
}

export async function countByStatus(): Promise<Record<BookingStatus, number>> {
  const db = await getDb()
  const rows = await db.select({ status: bookings.status, total: count() }).from(bookings).groupBy(bookings.status)
  return {
    requested: 0,
    confirmed: 0,
    cancelled: 0,
    done: 0,
    ...Object.fromEntries(rows.map(({ status, total }) => [status, total])),
  }
}

/** 장난 신청을 막을 때 센다. phone 이 없으면 전체를 센다. */
export async function countSince(since: Date, phone?: string): Promise<number> {
  const db = await getDb()
  const [{ total }] = await db
    .select({ total: count() })
    .from(bookings)
    .where(and(gte(bookings.createdAt, since), phone ? eq(bookings.phone, phone) : undefined))
  return total
}

/**
 * from 상태일 때만 to 로 바꾼다. 그 사이 다른 사람이 바꿨으면 false.
 * 취소하면 칸을 비우고, 취소한 예약을 되살리면 칸을 다시 잡는다. 이미 찬 칸이면 'taken'.
 */
export async function setStatus(
  row: BookingRow,
  unit: BookingUnit,
  to: BookingStatus,
): Promise<boolean | 'taken'> {
  const db = await getDb()
  const same = and(eq(bookings.id, row.id), eq(bookings.status, row.status))
  const change = db.update(bookings).set({ status: to, updatedAt: new Date() }).where(same)
  const changed = change.returning({ id: bookings.id })

  if (to === 'cancelled') {
    const nowCancelled = db
      .select({ id: bookings.id })
      .from(bookings)
      .where(and(eq(bookings.id, row.id), eq(bookings.status, 'cancelled')))
    const [rows] = await db.batch([
      changed,
      db.delete(resourceSlots).where(and(eq(resourceSlots.bookingId, row.id), exists(nowCancelled))),
    ])
    return rows.length > 0
  }
  // 그 사이 다른 사람이 먼저 되살렸으면 칸이 이미 있어 아래 묶음이 통째로 되돌아간다.
  if (row.status === 'cancelled') {
    const slots = heldSlots(unit, row)
    try {
      const results = await db.batch([
        changed,
        ...chunks(slots).map((rows) => db.insert(resourceSlots).values(rows.map((slot) => ({ ...slot, bookingId: row.id })))),
      ])
      return results[0].length > 0
    } catch (error) {
      if (await isTaken(slots)) return 'taken'
      throw error
    }
  }
  return (await changed).length > 0
}

export async function setNote(id: string, note: string): Promise<void> {
  const db = await getDb()
  await db.update(bookings).set({ note, updatedAt: new Date() }).where(eq(bookings.id, id))
}

/** 개인정보라 표시만 숨기지 않고 줄을 지운다. 아직 살아 있는 예약은 지우지 않는다. */
export async function remove(id: string): Promise<boolean> {
  const db = await getDb()
  const finished = and(eq(bookings.id, id), inArray(bookings.status, ['cancelled', 'done']))
  const target = db.select({ id: bookings.id }).from(bookings).where(finished)
  const [, rows] = await db.batch([
    // 이용을 마친 예약은 칸을 잡고 있으므로 먼저 비운다.
    db.delete(resourceSlots).where(inArray(resourceSlots.bookingId, target)),
    db.delete(bookings).where(finished).returning({ id: bookings.id }),
  ])
  return rows.length > 0
}

/** 아직 끝나지 않은 예약. 방을 숨기거나 쉬는 날을 정하기 전에 본다. */
export async function findUpcoming(today: string): Promise<{ resourceIds: string[]; startsAt: string; endsAt: string }[]> {
  const db = await getDb()
  const rows = await db
    .select({ resourceIds: bookings.resourceIds, startsAt: bookings.startsAt, endsAt: bookings.endsAt })
    .from(bookings)
    .where(and(gt(bookings.endsAt, today), inArray(bookings.status, ['requested', 'confirmed'])))
  return rows.map((row) => ({ ...row, resourceIds: JSON.parse(row.resourceIds) as string[] }))
}

/** from 부터 to 앞까지 걸친 예약의 배치. 집기가 몇 개 나갔는지 셀 때 쓴다. */
export async function findLayouts(from: string, to: string): Promise<Pick<BookingRow, 'startsAt' | 'endsAt' | 'layout'>[]> {
  const db = await getDb()
  return db
    .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt, layout: bookings.layout })
    .from(bookings)
    .where(and(lt(bookings.startsAt, to), gt(bookings.endsAt, from), ne(bookings.status, 'cancelled')))
}
