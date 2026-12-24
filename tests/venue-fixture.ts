import { sampleData } from '@/lib/sample-venue'
import type { Piece, RoomInput } from '@/lib/venue'

/** 대관 규칙 테스트가 쓰는 공간. 견본을 우리 공간으로 바꿔도 규칙 테스트는 그대로 돈다. */
type RoomItem = (typeof sampleData.rooms)[number]
/** 평일 요금과 토·일 요금. closed 에 적은 요일은 쉰다. */
const rates = (weekday: number, weekend: number, closed: number[] = []): RoomInput['rates'] =>
  Array.from({ length: 7 }, (_, day) => ({ day: String(day), open: !closed.includes(day), price: day === 0 || day === 6 ? weekend : weekday }))
const room = (slug: string, name: string, change: Partial<RoomItem>): RoomItem => ({ ...sampleData.rooms[0], slug, name, minDays: 1, maxDays: 14, active: true, ...change })
const piece = (id: string, name: string, change: Partial<Piece>): Piece => ({ ...sampleData.venue.pieces[0], id, name, shape: 'box', width: 100, depth: 50, height: 50, price: 0, per: 'rent', count: 4, ...change })

/**
 * 6m × 5m 큰방과 4m × 5m 작은방이 나란히 있다. 큰방은 사흘부터, 작은방은 하루부터 빌린다.
 * 설치일은 하루 요금의 50%, 철수일은 30%를 받고 이틀 뒤부터 들어올 수 있다. 큰방 (300, 250)에 40cm 기둥이 있다.
 */
export const venueFixture: typeof sampleData = {
  venue: {
    ...sampleData.venue,
    plan: { width: 1000, depth: 500, door: { from: 50, to: 450 }, openings: [], columns: [{ x: 300, y: 250, size: 40 }], walk: [], note: null },
    uses: { ...sampleData.venue.uses, items: [] },
    pieces: [piece('table', '테이블', { price: 15000 }), piece('lamp', '조명', { price: 5000, per: 'day', count: 3, width: 40, depth: 40 }), piece('chair', '의자', { count: 10, width: 45, depth: 50 })],
    closures: [],
    booking: { setupPercent: 50, teardownPercent: 30, maxSetup: 2, maxTeardown: 1, lead: 2, months: 3 },
  },
  rooms: [
    room('big', '큰방', { place: { x: 0, y: 0, width: 600, depth: 500 }, minDays: 3, rates: rates(100000, 150000) }),
    room('small', '작은방', { place: { x: 600, y: 0, width: 400, depth: 500 }, rates: rates(40000, 50000) }),
  ],
  questions: [
    { id: 'use', label: '무엇으로 쓰세요?', kind: 'choice', options: ['전시', '팝업'], required: true },
    { id: 'load', label: '큰 짐', kind: 'text', options: [], required: false },
  ],
}
export { rates as fixtureRates }
