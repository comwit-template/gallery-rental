import { addDays, daysBetween, daysFrom, type Day } from '@/lib/booking'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 되풀이되는 무늬로 만들기 때문에
 * 언제 열어도 빈 날과 찬 날이 섞여 있고, 같은 날짜는 내일 다시 봐도 같은 모습이다.
 */
export type SampleRent = { start: Day; end: Day; closed: boolean }
/** 한 바퀴의 길이와 그 안의 예약. [시작, 날 수, 막은 날인지] 이고 날 수에는 설치일과 철수일이 들어 있다. */
type Cycle = { length: number; rents: [start: number, days: number, closed?: true][] }
const CYCLES: Cycle[] = [
  { length: 28, rents: [[1, 5], [11, 4], [20, 6]] },
  { length: 35, rents: [[2, 11], [22, 8]] },
  { length: 21, rents: [[4, 4], [12, 1, true], [15, 4]] },
]
const ANCHOR = '2024-01-01'

/** from 부터 to 앞까지 걸친 예약과 막은 날 */
export function sampleRents(roomIndex: number, from: Day, to: Day): SampleRent[] {
  const { length, rents } = CYCLES[roomIndex % CYCLES.length]
  const first = Math.floor(daysBetween(ANCHOR, from) / length) - 1
  const last = Math.floor(daysBetween(ANCHOR, to) / length)
  return Array.from({ length: last - first + 1 }, (_, index) => addDays(ANCHOR, (first + index) * length))
    .flatMap((base) => rents.map(([start, days, closed]) => ({ start: addDays(base, start), end: addDays(base, start + days), closed: Boolean(closed) })))
    .filter(({ start, end }) => end > from && start < to)
}

export const sampleTaken = (roomIndex: number, from: Day, to: Day): Map<string, 'booked' | 'closed'> =>
  new Map(
    sampleRents(roomIndex, from, to).flatMap(({ start, end, closed }) => daysFrom(start, end).map((day) => [day, closed ? 'closed' : 'booked'] as const)),
  )
