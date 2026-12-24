import { describe, expect, it } from 'vitest'
import { addDays, buildDays, type RentSpan } from '@/lib/booking'
import { layoutProblem, piecesLeft, quote, shortWon, type Placed, type Room } from '@/lib/venue'
import { venueFixture } from './venue-fixture'

const { venue } = venueFixture
const rooms: Room[] = venueFixture.rooms.map(({ active: _active, ...room }) => ({ ...room, id: room.slug }))
const [big, small] = rooms
const MON = '2026-12-28'
const daysOf = (room: Room) => buildDays(room.rates, [], new Map(), MON, addDays(MON, 30))
const priced = (picked: Room[], span: RentSpan, layout: Placed[] = []) => quote(venue, picked.map((room) => ({ room, days: daysOf(room) })), span, layout)
const put = (piece: string, x: number, y: number, turn = 0): Placed => ({ piece, x, y, turn })

describe('총액', () => {
  it('여는 날마다 그 요일의 요금을, 설치일과 철수일은 정한 비율만 받는다', () => {
    // 금(1월 1일) 설치, 토·일·월 열고, 화 철수
    const { lines, total } = priced([big], { from: '2027-01-02', to: '2027-01-04', setup: 1, teardown: 1 })
    expect(lines).toEqual([
      { label: '큰방 3일', detail: '150,000원 × 2일, 100,000원 × 1일', amount: 400000 },
      { label: '큰방 설치 1일', detail: '하루 요금의 50%', amount: 50000 },
      { label: '큰방 철수 1일', detail: '하루 요금의 30%', amount: 30000 },
    ])
    expect(total).toBe(480000)
  })
  it('설치일이 주말이면 주말 요금의 비율로 받는다', () => {
    expect(priced([small], { from: '2027-01-04', to: '2027-01-04', setup: 2, teardown: 0 }).total).toBe(40000 + 25000 + 25000)
  })
  it('방 여럿은 방마다 셈해 더한다', () => {
    const span = { from: '2026-12-29', to: '2026-12-31', setup: 1, teardown: 1 }
    expect(priced([big, small], span).total).toBe(priced([big], span).total + priced([small], span).total)
  })
  it('집기는 한 번 또는 여는 날마다 더하고, 0원이면 들어 있다고 적는다', () => {
    const { lines, total } = priced([small], { from: '2026-12-29', to: '2026-12-30', setup: 1, teardown: 1 }, [put('table', 700, 100), put('table', 700, 200), put('lamp', 900, 100), put('chair', 900, 300)])
    expect(lines.slice(3)).toEqual([
      { label: '테이블 2개', detail: '15,000원 × 2개', amount: 30000 },
      { label: '조명 1개', detail: '5,000원 × 1개 × 2일', amount: 10000 },
      { label: '의자 1개', detail: '대관료에 들어 있어요', amount: 0 },
    ])
    expect(total).toBe(80000 + 20000 + 12000 + 40000)
  })
  it('달력에는 짧게 적는다', () => {
    expect([shortWon(180000), shortWon(175000)]).toEqual(['18만', '17.5만'])
  })
})

describe('집기의 개수와 자리', () => {
  const span = { from: '2026-12-30', to: '2026-12-31', setup: 1, teardown: 1 }
  const used = { '2026-12-28': { table: 4 }, '2026-12-29': { table: 1 }, '2027-01-01': { table: 3 }, '2027-01-02': { table: 4 } }
  it('설치일부터 철수일까지 가장 많이 나간 날을 기준으로 남은 개수를 센다', () => {
    expect(piecesLeft(venue.pieces[0], used, span)).toBe(1)
    expect(piecesLeft(venue.pieces[0], used, null)).toBe(4)
    expect(layoutProblem(venue, [big], [put('table', 100, 100)], used, span)).toBeNull()
    expect(layoutProblem(venue, [big], [put('table', 100, 100), put('table', 100, 200)], used, span)).toBe('테이블은 그 기간에 1개까지 빌릴 수 있어요.')
  })
  it('고른 방 밖, 벽 너머, 기둥 위, 없는 집기를 막는다', () => {
    const problem = (placed: Placed, picked = [big]) => layoutProblem(venue, picked, [placed], {}, span)
    expect(problem(put('chair', 700, 100))).toContain('의자가 고른 방 밖')
    expect(problem(put('chair', 700, 100), [big, small])).toBeNull()
    expect(problem(put('table', 5, 100))).toContain('방 밖')
    expect(problem(put('table', 300, 250))).toContain('기둥과 겹쳐요')
    expect(problem(put('table', 300, 300))).toBeNull()
    expect(problem(put('없음', 100, 100))).toContain('빌려주지 않는 집기')
  })
})
