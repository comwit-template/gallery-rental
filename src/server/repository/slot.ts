import 'server-only'
import { and, eq, gte, inArray, lt, lte } from 'drizzle-orm'
import { slotsOf, type BookingUnit } from '@/lib/booking'
import { getDb } from '@/server/db'
import { bookings, resourceBlocks, resourceSlots } from '@/server/db/schema'
import { uuid } from './id'

/** 자원들의 찬 칸. 누가 찼는지도 함께 주므로 손님 화면에는 그대로 내보내지 않는다. */
export async function findTaken(resourceIds: string[], from: string, to: string) {
  if (!resourceIds.length) return []
  const db = await getDb()
  return db
    .select({
      resourceId: resourceSlots.resourceId,
      slot: resourceSlots.slot,
      reason: resourceBlocks.reason,
      booking: { id: bookings.id, name: bookings.name, status: bookings.status, startsAt: bookings.startsAt, endsAt: bookings.endsAt, setupDays: bookings.setupDays, teardownDays: bookings.teardownDays },
    })
    .from(resourceSlots)
    .leftJoin(bookings, eq(bookings.id, resourceSlots.bookingId))
    .leftJoin(resourceBlocks, eq(resourceBlocks.id, resourceSlots.blockId))
    .where(and(inArray(resourceSlots.resourceId, resourceIds), gte(resourceSlots.slot, from), lt(resourceSlots.slot, to)))
}

/**
 * 막은 날을 넣는다. 구간마다 한 줄과 그 칸을 같은 묶음으로 저장한다.
 * 이미 예약되거나 막힌 칸이 하나라도 있으면 아무것도 저장하지 않고 false.
 */
export async function block(
  resourceId: string,
  unit: BookingUnit,
  ranges: { startsAt: string; endsAt: string }[],
  reason: string,
): Promise<boolean> {
  const db = await getDb()
  const createdAt = new Date()
  const blocks = ranges.map((range) => ({ ...range, id: uuid(), resourceId, reason, createdAt }))
  const slots = blocks.flatMap(({ id, startsAt, endsAt }) =>
    slotsOf(unit, startsAt, endsAt).map((slot) => ({ resourceId, slot, blockId: id })),
  )
  try {
    await db.batch([db.insert(resourceBlocks).values(blocks), db.insert(resourceSlots).values(slots)])
    return true
  } catch (error) {
    if (await isTaken(slots)) return false
    throw error
  }
}

/** 막은 날을 연다. 예약된 칸은 건드리지 않는다. */
export async function unblock(resourceId: string, startsAt: string[]): Promise<void> {
  const db = await getDb()
  const picked = and(eq(resourceBlocks.resourceId, resourceId), inArray(resourceBlocks.startsAt, startsAt))
  const ids = db.select({ id: resourceBlocks.id }).from(resourceBlocks).where(picked)
  await db.batch([
    db.delete(resourceSlots).where(inArray(resourceSlots.blockId, ids)),
    db.delete(resourceBlocks).where(picked),
  ])
}

/** 저장이 막힌 까닭이 겹침인지 본다. 드라이버마다 오류 모양이 달라 표를 직접 확인한다. */
export async function isTaken(slots: { resourceId: string; slot: string }[]): Promise<boolean> {
  if (!slots.length) return false
  const db = await getDb()
  const wanted = new Set(slots.map(({ resourceId, slot }) => `${resourceId} ${slot}`))
  const days = slots.map(({ slot }) => slot).sort()
  const found = await db
    .select({ resourceId: resourceSlots.resourceId, slot: resourceSlots.slot })
    .from(resourceSlots)
    .where(and(inArray(resourceSlots.resourceId, [...new Set(slots.map(({ resourceId }) => resourceId))]), gte(resourceSlots.slot, days[0]), lte(resourceSlots.slot, days.at(-1)!)))
  return found.some(({ resourceId, slot }) => wanted.has(`${resourceId} ${slot}`))
}
