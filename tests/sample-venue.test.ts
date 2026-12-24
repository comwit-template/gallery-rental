import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/venue'
import { addDays, daysFrom, heldRange, openDays } from '@/lib/booking'
import { hitsColumn, keepInside, layoutProblem, nearestRoom, opensOn, questionSchema, quote, rentView, roomAt, roomSchema, usualEnds, venueSchema } from '@/lib/venue'
import { sampleBooking, sampleCalendar, sampleData, sampleVenueApi } from '@/lib/sample-venue'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { venue, rooms, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(venueSchema.safeParse(venue).error).toBeUndefined()
    for (const { slug, ...room } of rooms) expect(roomSchema.safeParse(room).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있고 자리의 비율에 맞는다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
    for (const { image } of venue.pieces) expect(image.width).toBe(image.height)
    for (const { image } of [{ image: venue.uses.empty }, ...venue.uses.items]) expect(image.width / image.height).toBeCloseTo(4 / 5, 2)
    for (const { photos } of rooms) for (const image of photos) expect(image.width / image.height).toBeCloseTo(3 / 2, 2)
  })
  it('방은 도면 안에 있고 서로 겹치지 않는다', () => {
    rooms.forEach(({ place, slug }, index) => {
      expect(place.x + place.width <= venue.plan.width && place.y + place.depth <= venue.plan.depth, slug).toBe(true)
      for (const { place: other, slug: name } of rooms.slice(index + 1))
        expect(place.x + place.width <= other.x || other.x + other.width <= place.x || place.y + place.depth <= other.y || other.y + other.depth <= place.y, `${slug} ${name}`).toBe(true)
    })
  })
  it('쓰는 방법마다 준비한 배치는 그대로 신청할 수 있다', async () => {
    const { rooms: views } = await sampleVenueApi.find()
    const span = { from: '2027-03-02', to: '2027-03-04', setup: 1, teardown: 1 }
    for (const { name, layout } of venue.uses.items) {
      const used = views.filter((room) => layout.some(({ x, y }) => roomAt([room], x, y)))
      expect(layoutProblem(venue, used, layout, {}, span), name).toBeNull()
      for (const placed of layout) {
        const piece = venue.pieces.find(({ id }) => id === placed.piece)!
        expect(hitsColumn(venue.plan, piece, placed), `${name} ${placed.piece}`).toBe(false)
        const kept = keepInside(used, piece, placed)
        expect(Math.hypot(kept.x - placed.x, kept.y - placed.y), `${name} ${placed.piece} ${placed.x}`).toBeLessThanOrEqual(5)
      }
    }
  })
  it('다녀간 곳, 건수, 후기, 잰 값을 지어내지 않는다', () => {
    expect(JSON.stringify([venue, rooms]).match(/후기|별점|할인|이벤트|무료|최고|최초|유일|1위|보장|\d+건|누적|방문객|브랜드가/g)).toBeNull()
    for (const { specs } of rooms) for (const { name, value } of specs) expect(value, name).toMatch(/○/)
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 문을 열 수 있는 날이 있고, 여섯 주 안에 빈 날과 찬 날이 섞여 있다', async () => {
    const { rooms: views } = await sampleVenueApi.find()
    for (const now of openings) {
      const calendar = sampleCalendar(now)
      const nearest = nearestRoom(venue, calendar, views)
      expect(nearest && nearest.day <= addDays(calendar.today, 14), now.toISOString()).toBe(true)
      for (const room of views) {
        const states = calendar.rooms[room.id].slice(0, 42).map(({ state }) => state)
        expect(states.filter((state) => state === 'open').length, `${room.slug} ${now.toISOString()}`).toBeGreaterThan(8)
        expect(states, `${room.slug} ${now.toISOString()}`).toContain('booked')
      }
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, days] of Object.entries(late.rooms))
      for (const one of days.slice(0, 40)) expect(one).toEqual(early.rooms[id].find(({ day }) => day === one.day))
  })
  it('첫 화면의 가장 가까운 날은 신청 달력에서도 누를 수 있고, 그보다 앞선 날은 누를 수 없다', async () => {
    const { rooms: views } = await sampleVenueApi.find()
    const ends = usualEnds(venue)
    for (const now of openings) {
      const calendar = sampleCalendar(now)
      const { room, day } = nearestRoom(venue, calendar, views)!
      expect(opensOn(rentView(venue, calendar, [room]), day, ends)).toBe(true)
      for (const one of views) for (const before of daysFrom(calendar.today, day)) expect(opensOn(rentView(venue, calendar, [one]), before, ends), `${one.slug} ${before}`).toBe(false)
    }
  })
})

describe('견본 신청', () => {
  const answers = Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]]))
  const person = { name: '김결', phone: '01000000000', memo: '', answers, agreed: true as const }
  async function order() {
    const { venue: info, rooms: views } = await sampleVenueApi.find()
    const calendar = await sampleBooking.calendar()
    const { room, day } = nearestRoom(info, calendar, views)!
    const span = { from: day, to: addDays(day, room.minDays - 1), ...usualEnds(info) }
    const layout = [{ piece: 'plinth', x: room.place.x + 200, y: room.place.y + 200, turn: 0 }]
    return { room, span, input: { ...person, ...span, roomIds: [room.id], layout, total: quote(info, [{ room, days: calendar.rooms[room.id] }], span, layout).total } }
  }
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 설치일과 철수일까지 찬다', async () => {
    const { room, span, input } = await order()
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ roomName: room.name, status: 'requested', phone: '010-0000-0000', from: span.from, layout: input.layout })
    expect(openDays(made)).toBe(room.minDays)
    await expect(sampleBooking.create(input)).rejects.toThrow('이미 찬 날')
    const { rooms: days, pieces } = await sampleBooking.calendar()
    const { start, end } = heldRange(span)
    for (const day of daysFrom(start, end)) {
      expect(days[room.id].find((one) => one.day === day)?.state).toBe('booked')
      expect(pieces[day]).toEqual({ plinth: 1 })
    }
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    const again = await sampleBooking.create(input)
    await sampleBooking.cancel(again.code, again.phone)
  })
  it('바뀐 총액, 긴 설치, 방 밖의 집기, 먼 날짜, 동의하지 않은 신청을 받지 않는다', async () => {
    const { input } = await order()
    await expect(sampleBooking.create({ ...input, total: 1 })).rejects.toThrow('요금이 바뀌었어요')
    await expect(sampleBooking.create({ ...input, setup: 9 })).rejects.toThrow('설치일과 철수일을 다시')
    await expect(sampleBooking.create({ ...input, layout: [{ piece: 'plinth', x: 9000, y: 10, turn: 0 }] })).rejects.toThrow('방 밖')
    await expect(sampleBooking.create({ ...input, from: addDays(input.from, 300), to: addDays(input.from, 303) })).rejects.toThrow('아직 신청을')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleVenueApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
