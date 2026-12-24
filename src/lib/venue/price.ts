import { dayOn, heldRange, daysFrom, openDays, rolesOf, type RentDay, type RentSpan } from '@/lib/booking'
import { josa } from '@/lib/utils/josa'
import { countPieces, hitsColumn, keepInside, roomAt } from './plan'
import type { Piece, Placed, Quote, QuoteLine, RentCalendar, Room, Venue } from './types'

/**
 * 총액을 계산하는 유일한 곳. 화면, 견본, 서버가 모두 이 함수를 쓴다.
 *
 *   방        = 여는 날마다 그날의 하루 요금(요일별, 날짜별로 다르다)
 *   설치·철수 = 그날의 하루 요금 × 설치일 비율, 철수일 비율
 *   집기      = 요금 × 개수 (여는 날마다면 × 여는 날)
 */
export const won = (amount: number): string => `${amount.toLocaleString('ko-KR')}원`
/** 달력 칸에 쓰는 짧은 값. 180000 → 18만, 175000 → 17.5만 */
export const shortWon = (value: number): string => `${Math.round(value / 1000) / 10}만`

/** 같은 값끼리 묶어 '320,000원 × 2일, 420,000원 × 1일' 로 적는다. */
function byPrice(prices: number[]): string {
  const groups = new Map<number, number>()
  for (const price of prices) groups.set(price, (groups.get(price) ?? 0) + 1)
  return [...groups].map(([price, count]) => `${won(price)} × ${count}일`).join(', ')
}

export function quote(venue: Pick<Venue, 'pieces' | 'booking'>, rooms: { room: Room; days: RentDay[] }[], span: RentSpan, layout: Placed[]): Quote {
  const lines: QuoteLine[] = []
  const roles = rolesOf(span)
  for (const { room, days } of rooms) {
    const priceOn = (role: string) => roles.filter((one) => one.role === role).map(({ day }) => dayOn(days, day)?.price ?? 0)
    const sum = (prices: number[], percent = 100) => prices.reduce((all, price) => all + Math.round((price * percent) / 100), 0)
    const open = priceOn('open')
    lines.push({ label: `${room.name} ${open.length}일`, detail: byPrice(open), amount: sum(open) })
    for (const [role, name, percent] of [['setup', '설치', venue.booking.setupPercent], ['teardown', '철수', venue.booking.teardownPercent]] as const) {
      const prices = priceOn(role)
      if (prices.length) lines.push({ label: `${room.name} ${name} ${prices.length}일`, detail: percent ? `하루 요금의 ${percent}%` : '요금을 받지 않아요', amount: sum(prices, percent) })
    }
  }
  const counts = countPieces(layout)
  for (const piece of venue.pieces) {
    const count = counts[piece.id] ?? 0
    if (!count) continue
    const times = piece.per === 'day' ? openDays(span) : 1
    lines.push({
      label: `${piece.name} ${count}개`,
      detail: piece.price ? [won(piece.price), `${count}개`, piece.per === 'day' && `${times}일`].filter(Boolean).join(' × ') : '대관료에 들어 있어요',
      amount: piece.price * count * times,
    })
  }
  return { lines, total: lines.reduce((sum, { amount }) => sum + amount, 0) }
}

/** 고른 기간에 남은 개수. 날짜가 겹치는 다른 신청이 가장 많이 쓰는 날을 기준으로 뺀다. */
export function piecesLeft(piece: Piece, used: RentCalendar['pieces'], span: RentSpan | null): number {
  if (!span) return piece.count
  const { start, end } = heldRange(span)
  return Math.max(0, piece.count - Math.max(0, ...daysFrom(start, end).map((day) => used[day]?.[piece.id] ?? 0)))
}

/** 놓을 수 없는 배치면 까닭을 준다. 서버와 견본이 저장하기 전에 본다. */
export function layoutProblem(venue: Pick<Venue, 'pieces' | 'plan'>, rooms: Room[], layout: Placed[], used: RentCalendar['pieces'], span: RentSpan): string | null {
  for (const placed of layout) {
    const piece = venue.pieces.find(({ id }) => id === placed.piece)
    if (!piece) return '지금은 빌려주지 않는 집기가 있어요. 도면을 다시 확인해 주세요.'
    const kept = keepInside(rooms, piece, placed)
    if (!roomAt(rooms, placed.x, placed.y) || Math.hypot(kept.x - placed.x, kept.y - placed.y) > 5) return `${josa(piece.name, '이', '가')} 고른 방 밖에 있어요. 도면에서 방 안으로 옮겨 주세요.`
    if (hitsColumn(venue.plan, piece, placed)) return `${josa(piece.name, '이', '가')} 기둥과 겹쳐요. 도면에서 자리를 옮겨 주세요.`
  }
  for (const [id, count] of Object.entries(countPieces(layout))) {
    const piece = venue.pieces.find((one) => one.id === id)!
    const left = piecesLeft(piece, used, span)
    if (count > left) return `${josa(piece.name, '은', '는')} 그 기간에 ${left ? `${left}개까지 빌릴 수 있어요` : '모두 나갔어요'}.`
  }
  return null
}

