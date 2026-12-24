import { describe, expect, it } from 'vitest'
import { planView } from '@/lib/components/floor-plan'
import { countPieces, freeSpot, hitsColumn, keepInside, layoutIn, layoutParam, overlaps, readLayout, roomAt, spread, windowArea, type Placed, type Room } from '@/lib/venue'
import { sampleData } from '@/lib/sample-venue'
import { venueFixture } from './venue-fixture'

const { venue } = venueFixture
const rooms: Room[] = venueFixture.rooms.map(({ active: _active, ...room }) => ({ ...room, id: room.slug }))
const [table, , chair] = venue.pieces
const put = (piece: string, x: number, y: number, turn = 0): Placed => ({ piece, x, y, turn })

describe('집기를 놓는 자리', () => {
  it('어디로 끌어도 방 안에 남고, 돌리면 돌린 크기로 벽에 붙는다', () => {
    expect(keepInside([rooms[0]], table, put('table', 0, 0))).toMatchObject({ x: 50, y: 25 })
    expect(keepInside([rooms[0]], table, put('table', 0, 0, 90))).toMatchObject({ x: 25, y: 50 })
    expect(keepInside([rooms[0]], table, put('table', 990, 499))).toMatchObject({ x: 550, y: 475 })
    // 두 방을 고르면 가까운 방으로 간다.
    expect(keepInside(rooms, table, put('table', 990, 499))).toMatchObject({ x: 950, y: 475 })
    const { width, depth } = spread(table, 45)
    const placed = keepInside(rooms, table, put('table', 600, 0, 45))
    expect(placed.x - width / 2).toBeGreaterThanOrEqual(-0.01)
    expect(placed.y - depth / 2).toBeGreaterThanOrEqual(-0.01)
  })
  it('돌린 네모끼리 겹치는지 본다. 맞닿은 것은 겹치지 않는다', () => {
    const box = (x: number, y: number, turn = 0) => ({ x, y, width: 100, depth: 20, turn })
    expect(overlaps(box(0, 0), box(100, 0))).toBe(false)
    expect(overlaps(box(0, 0), box(99, 0))).toBe(true)
    // 둘을 45도로 돌리면 네모로 감싼 자리는 겹쳐도 실제로는 떨어져 있다.
    expect(overlaps(box(0, 0, 45), box(40, -40, 45))).toBe(false)
    expect(overlaps(box(0, 0, 45), box(40, 40, 45))).toBe(true)
  })
  it('누르면 기둥과 다른 집기를 피해 차례로 놓는다', () => {
    const layout: Placed[] = []
    for (let count = 0; count < 10; count += 1) layout.push(freeSpot(venue.plan, rooms, venue.pieces, layout, chair))
    layout.forEach((one, index) => {
      expect(roomAt(rooms, one.x, one.y)).toBeTruthy()
      expect(hitsColumn(venue.plan, chair, one)).toBe(false)
      for (const other of layout.slice(index + 1)) expect(overlaps({ ...chair, ...one }, { ...chair, ...other })).toBe(false)
    })
  })
})

describe('배치를 주소에 싣는다', () => {
  it('실었다 읽으면 같고, 이상한 값은 버린다', () => {
    const layout = [put('table', 100, 100, 45), put('chair', 700, 300)]
    expect(readLayout(rooms, venue.pieces, layoutParam(layout))).toEqual(layout)
    expect(readLayout(rooms, venue.pieces, 'table.100.100.0_없음.1.1.0_table.x.1.0_table.5000.10.0_table.-5.10.0__')).toEqual([put('table', 100, 100)])
    expect(readLayout(rooms, venue.pieces, null)).toEqual([])
  })
  it('있는 개수보다 많이 적어도 있는 만큼만 놓는다', () => {
    expect(countPieces(readLayout(rooms, venue.pieces, Array(9).fill('table.100.100.0').join('_')))).toEqual({ table: 4 })
  })
  it('고른 방의 집기만 남긴다', () => {
    const layout = [put('table', 100, 100), put('chair', 700, 300)]
    expect(layoutIn([rooms[1]], venue.pieces, layout)).toEqual([layout[1]])
    expect(readLayout([rooms[1]], venue.pieces, layoutParam(layout))).toEqual([layout[1]])
  })
})

describe('도면을 세로로 돌려 그린다', () => {
  const view = planView(venue.plan, true, 0)
  it('화면의 자리와 도면의 자리가 서로 되돌아온다', () => {
    for (const [x, y] of [[0, 0], [600, 120], [1000, 500]] as const) expect(view.back(...view.point(x, y))).toEqual([x, y])
  })
  it('왼쪽 벽이 위로, 위쪽 벽이 오른쪽으로 온다', () => {
    expect(view.point(0, 0)).toEqual([500, 0])
    expect(view.rect(rooms[1].place)).toEqual({ x: 0, y: 600, width: 500, height: 400 })
  })
})

it('견본 도면에서 사진은 방 안에 있고, 문의 글자와 기둥, 붉은 선을 가리지 않는다', () => {
  const { plan } = sampleData.venue
  for (const { slug, place } of sampleData.rooms) {
    const area = windowArea(plan, place)
    expect(area.x > place.x && area.x + area.width < place.x + place.width && area.y > place.y && area.y + area.depth < place.y + place.depth, slug).toBe(true)
    for (const column of plan.columns) expect(overlaps({ ...column, width: column.size, depth: column.size, turn: 0 }, { x: area.x + area.width / 2, y: area.y + area.depth / 2, width: area.width, depth: area.depth, turn: 0 }), slug).toBe(false)
    for (const { x, y } of plan.walk) expect(x > area.x && x < area.x + area.width && y > area.y && y < area.y + area.depth, slug).toBe(false)
  }
})
