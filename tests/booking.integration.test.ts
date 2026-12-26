import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { venueFixture } from './venue-fixture'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedVenue } from '../scripts/seed/venue'
import { addDays, daysFrom, kstToday, weekday } from '@/lib/booking'
import { quote, type BookingInput, type Placed, type Room } from '@/lib/venue'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminVenue } from '@/services/admin/api/venue'
import { adminRoom } from '@/services/admin/api/room'
import { adminMedia } from '@/services/admin/api/media'
import { booking } from '@/services/app/api/booking'
import { venue } from '@/services/app/api/venue'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }
const put = (piece: string, x: number, y: number): Placed => ({ piece, x, y, turn: 0 })

let close: () => void
let rooms: Record<string, Room>
let phone = 0

type Change = Partial<BookingInput>
/** 화면에서 보내는 것과 같은 신청. from 부터 count 일을 열고, 앞뒤로 하루씩 설치하고 철수하는 것이 기본이다. */
async function request(slugs: string, from: number, count = 3, change: Change = {}): Promise<BookingInput> {
  const { questions, venue: info, rooms: views } = await venue.find()
  const picked = slugs.split(' ').map((slug) => views.find((room) => room.slug === slug) ?? rooms[slug])
  const { rooms: days } = await booking.calendar()
  const span = { from: day(from), to: day(from + count - 1), setup: 1, teardown: 1, ...change }
  const layout = change.layout ?? []
  return {
    roomIds: picked.map(({ id }) => id),
    ...span,
    layout,
    total: quote(info, picked.map((room) => ({ room, days: days[room.id] ?? [] })), span, layout).total,
    name: '김결',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])),
    agreed: true,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
/** 찬 칸을 오늘부터 며칠 뒤인지로 본다. */
const taken = async (slug: string) =>
  (await context.db!.select().from(resourceSlots)).filter(({ resourceId }) => resourceId === rooms[slug].id).map(({ slot }) => slot).sort()
const range = (from: number, to: number) => daysFrom(day(from), day(to + 1))
const stateOn = async (slug: string, offset: number) => (await booking.calendar()).rooms[rooms[slug].id][offset].state
/** 운영자가 공간 정보를 고친다. */
async function editVenue(change: (info: typeof venueFixture.venue) => Partial<typeof venueFixture.venue>) {
  const content = await adminVenue.find()
  await adminVenue.save({ ...content, venue: { ...content.venue, ...change(content.venue) } })
}

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedVenue(uploads, venueFixture)
  rooms = Object.fromEntries((await venue.find()).rooms.map((room) => [room.slug, room]))
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 방을 겹쳐서 빌릴 수 없다', () => {
  it('같은 기간을 원하는 요청 여덟 개가 동시에 와도 하나만 저장한다', async () => {
    const inputs = await Promise.all(Array.from({ length: 8 }, () => request('big', 5)))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/방금 다른 분|이미 찬 날/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    // 사흘을 열고 앞뒤로 하루씩이라 닷새를 잡는다.
    expect(await taken('big')).toEqual(range(4, 8))
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 설치일과 철수일만 겹친 예약을 막는다', async () => {
    const row = (code: string, from: number, to: number, slugs = ['big']) => ({
      code, resourceIds: JSON.stringify(slugs.map((slug) => rooms[slug].id)), resourceNames: '방', startsAt: day(from), endsAt: day(to + 1), setupDays: 1, teardownDays: 1, layout: '[]',
      name: '김결', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 0,
    })
    // 앞의 철수일과 뒤의 설치일이 8일째로 같다.
    const made = await Promise.all([bookingRepository.create('day', row('AAAA-AAAA', 4, 8)), bookingRepository.create('day', row('BBBB-BBBB', 8, 12))])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절한 예약은 예약 줄도, 겹치지 않은 나머지 칸도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await taken('big')).toHaveLength(5)
    // 두 방 가운데 한 방만 겹쳐도 다른 방의 칸까지 되돌린다.
    await expect(bookingRepository.create('day', row('CCCC-CCCC', 8, 9, ['big', 'small']))).resolves.toBeNull()
    expect(await taken('small')).toEqual([])
  })
  it('설치일이나 철수일이 하루라도 걸치면 막고, 철수한 다음 날 설치부터 받는다', async () => {
    await book('big', 10)
    expect(await taken('big')).toEqual(range(9, 13))
    for (const from of [6, 7, 10, 12, 13, 14]) await expect(book('big', from), String(from)).rejects.toThrow('이미 찬 날')
    // 앞뒤를 모두 덮는 긴 기간도 막는다.
    await expect(book('big', 5, 12)).rejects.toThrow('이미 찬 날')
    // 5·6·7일을 열고 8일에 철수하면 9일의 설치와 만나지 않는다.
    await expect(book('big', 5)).resolves.toMatchObject({ status: 'requested', from: day(5), to: day(7), setup: 1, teardown: 1 })
    // 14일에 설치하고 15일부터 연다.
    await expect(book('big', 15)).resolves.toBeTruthy()
    expect(await taken('big')).toEqual(range(4, 18))
  })
  it('설치일과 철수일이 없으면 여는 날만 잡아 바로 이어 빌릴 수 있다', async () => {
    const plain = { setup: 0, teardown: 0 }
    const together = await Promise.all([request('small', 5, 2, plain), request('small', 7, 1, plain)])
    await expect(Promise.all(together.map((input) => booking.create(input)))).resolves.toHaveLength(2)
    expect(await taken('small')).toEqual(range(5, 7))
    const crossing = await Promise.all([request('small', 9, 2, plain), request('small', 10, 2, plain)])
    const results = await Promise.allSettled(crossing.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('다른 방은 같은 날에 받고, 함께 빌리면 두 방을 모두 잡는다', async () => {
    await book('small', 10)
    await expect(book('big', 10)).resolves.toMatchObject({ roomName: '큰방' })
    await expect(book('big small', 11)).rejects.toThrow('이미 찬 날')
    const both = await book('small big', 20)
    expect(both).toMatchObject({ roomName: '큰방, 작은방', roomIds: [rooms.big.id, rooms.small.id] })
    for (const slug of ['big', 'small']) expect(await taken(slug)).toEqual([...range(9, 13), ...range(19, 23)])
    await expect(book('small', 20, 1)).rejects.toThrow('이미 찬 날')
  })
})

describe('최소 일수와 받는 기간을 서버가 지킨다', () => {
  it('여는 날로 최소 일수와 최대 일수를 센다', async () => {
    await expect(book('big', 5, 2)).rejects.toThrow('행사 기간은 최소 3일')
    await expect(book('small', 5, 1)).resolves.toBeTruthy()
    await expect(book('big small', 15, 2)).rejects.toThrow('행사 기간은 최소 3일')
    await expect(book('small', 15, 15)).rejects.toThrow('행사 기간은 최대 14일')
  })
  it('설치 첫날이 정해 둔 날보다 이르면 받지 않는다', async () => {
    await expect(book('small', 2, 1)).rejects.toThrow('너무 가까워요')
    await expect(book('small', 2, 1, { setup: 0 })).resolves.toBeTruthy()
    await expect(book('small', 5, 1, { setup: 2 })).rejects.toThrow('이미 찬 날')
    await expect(book('small', 6, 1, { setup: 2 })).resolves.toMatchObject({ setup: 2 })
  })
  it('지난 날, 너무 먼 날, 정해 둔 것보다 긴 설치와 철수, 없는 날짜를 거절한다', async () => {
    await expect(book('big', -1)).rejects.toThrow('너무 가까워요')
    await expect(book('big', 120)).rejects.toThrow('아직 신청을 받지 않는')
    await expect(book('big', 10, 3, { setup: 3 })).rejects.toThrow('설치일과 철수일을 다시')
    await expect(book('big', 10, 3, { teardown: 2 })).rejects.toThrow('설치일과 철수일을 다시')
    await expect(booking.create({ ...(await request('big', 5)), from: '2027-02-30' })).rejects.toThrow('날짜를 골라')
    await expect(booking.create({ ...(await request('big', 5)), to: day(4) })).rejects.toThrow('앞으로 고를 수 없어요')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('쉬는 요일과 쉬는 날은 설치일로도 쓸 수 없다', async () => {
    const { id, ...input } = (await adminRoom.findAll())[0]
    const off = weekday(day(9))
    await adminRoom.save(id, { ...input, minDays: 1, rates: input.rates.map((rate, index) => (index === off ? { ...rate, open: false } : rate)) })
    expect(await stateOn('big', 9)).toBe('closed')
    await expect(book('big', 10, 1)).rejects.toThrow('이미 찬 날')
    await expect(book('big', 10, 1, { setup: 0 })).resolves.toBeTruthy()
    await editVenue(() => ({ closures: [{ day: day(20), name: '점검' }, { day: day(21).slice(5), name: '문 연 날' }] }))
    for (const from of [19, 20, 21, 22]) await expect(book('small', from, 1), String(from)).rejects.toThrow('이미 찬 날')
    await expect(book('small', 23, 1)).resolves.toBeTruthy()
  })
  it('동의와 필수 질문, 전화번호, 방을 확인한다', async () => {
    await expect(book('big', 5, 3, { agreed: false as true })).rejects.toThrow('개인정보')
    await expect(book('big', 5, 3, { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book('big', 5, 3, { phone: '1234' })).rejects.toThrow('전화번호')
    await expect(book('big', 5, 3, { roomIds: [] })).rejects.toThrow('방을 골라')
    await expect(book('big', 5, 3, { roomIds: [rooms.big.id, rooms.big.id] })).rejects.toThrow('두 번')
    await expect(book('big', 5, 3, { roomIds: ['없음'] })).rejects.toThrow('빌려주지 않는 방')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (const from of [5, 9, 13, 17, 21]) await book('small', from, 1, { phone: '010-1111-1111' })
    await expect(book('small', 25, 1, { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 누가 빌렸는지, 왜 막았는지 나오지 않는다', async () => {
    await book('big', 5, 3, { name: '비밀손님', layout: [put('table', 100, 100)] })
    await adminCalendar.block(rooms.big.id, [day(12)], '비밀사정')
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toMatch(/비밀/)
    expect(Object.keys(calendar.rooms[rooms.big.id][5])).toEqual(['day', 'price', 'state'])
    expect([4, 8, 9, 12].map((offset) => calendar.rooms[rooms.big.id][offset].state)).toEqual(['booked', 'booked', 'open', 'closed'])
    expect(calendar.pieces[day(4)]).toEqual({ table: 1 })
    expect(calendar.pieces[day(9)]).toBeUndefined()
  })
})

describe('총액은 서버가 다시 계산한다', () => {
  /** 닷새 뒤부터 처음 오는 그 요일까지의 날 수 */
  const next = (wanted: number) => Array.from({ length: 7 }, (_, index) => index + 5).find((offset) => weekday(day(offset)) === wanted)!
  it('요일별 요금, 설치일과 철수일 비율, 집기를 더한 값과 내역을 저장한다', async () => {
    // 목요일 설치, 금·토·일을 열고, 월요일 철수
    const made = await book('big', next(5), 3, { layout: [put('table', 100, 100), put('lamp', 100, 300), put('lamp', 200, 400)] })
    // 100,000 + 150,000×2 / 100,000×50% / 100,000×30% / 15,000 / 5,000×2개×3일
    expect(made.lines.map(({ amount }) => amount)).toEqual([400000, 50000, 30000, 15000, 30000])
    expect(made.total).toBe(525000)
    expect(await booking.find(made.code, made.phone)).toMatchObject({ total: 525000, lines: made.lines, layout: made.layout })
  })
  it('날짜로 따로 정한 요금은 여는 날과 설치일에 모두 쓴다', async () => {
    const from = next(2)
    await adminCalendar.setPrice(rooms.small.id, [day(from - 1), day(from)], 200000)
    expect(await book('small', from, 1, { teardown: 0 })).toMatchObject({ total: 300000 })
    await adminCalendar.setPrice(rooms.small.id, [day(from + 7)], 200000)
    await adminCalendar.setPrice(rooms.small.id, [day(from + 7)], null)
    expect(await book('small', from + 7, 1, { setup: 0, teardown: 0 })).toMatchObject({ total: 40000 })
  })
  it('화면이 보낸 총액이 다르면 받지 않는다', async () => {
    await expect(book('big', 5, 3, { total: 1 })).rejects.toThrow('요금이 바뀌었어요')
    const seen = await request('big', 5)
    const { id, ...input } = (await adminRoom.findAll())[0]
    await adminRoom.save(id, { ...input, rates: input.rates.map((rate) => ({ ...rate, price: rate.price + 1000 })) })
    await expect(booking.create(seen)).rejects.toThrow('요금이 바뀌었어요')
    await expect(book('big', 5)).resolves.toBeTruthy()
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
  })
  it('요금을 올려도 이미 받은 신청의 값은 그대로다', async () => {
    const made = await book('big', 5, 3, { layout: [put('table', 100, 100)] })
    const { id, ...input } = (await adminRoom.findAll())[0]
    await adminRoom.save(id, { ...input, rates: input.rates.map((rate) => ({ ...rate, price: 999000 })) })
    await editVenue(({ pieces }) => ({ pieces: pieces.map((item) => ({ ...item, price: 1 })) }))
    expect(await adminBooking.find(made.id)).toMatchObject({ total: made.total, lines: made.lines })
  })
})

describe('도면에 놓은 집기', () => {
  const tables = (count: number, x = 100) => Array.from({ length: count }, (_, index) => put('table', x, 60 + index * 90))
  it('날짜가 겹치는 다른 방의 신청이 쓰는 만큼 빼고 빌려준다', async () => {
    const first = await book('big', 5, 3, { layout: tables(3) })
    await expect(book('small', 8, 1, { layout: tables(2, 700) })).rejects.toThrow('테이블은 그 기간에 1개까지')
    await expect(book('small', 8, 1, { layout: tables(1, 700) })).resolves.toBeTruthy()
    // 앞의 신청이 철수한 뒤에는 모두 쓸 수 있다.
    await expect(book('small', 12, 1, { layout: tables(4, 700) })).resolves.toBeTruthy()
    // 취소하면 바로 돌아온다.
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect((await booking.calendar()).pieces[day(5)]).toBeUndefined()
  })
  it('고른 방 밖, 기둥 위, 없는 집기, 가진 것보다 많은 개수를 거절한다', async () => {
    await expect(book('big', 5, 3, { layout: [put('table', 700, 100)] })).rejects.toThrow('방 밖')
    await expect(book('big small', 5, 3, { layout: [put('table', 700, 100)] })).resolves.toBeTruthy()
    await expect(book('big', 15, 3, { layout: [put('table', 300, 250)] })).rejects.toThrow('기둥과 겹쳐요')
    await expect(book('big', 15, 3, { layout: [put('sofa', 100, 100)] })).rejects.toThrow('빌려주지 않는 집기')
    await expect(book('big', 15, 3, { layout: tables(5) })).rejects.toThrow('4개까지')
    await expect(book('big', 15, 3, { layout: [{ ...put('table', 100, 100), turn: 10 }] })).rejects.toThrow()
  })
})

describe('신청의 상태', () => {
  it('신청한 분은 신청번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book('big', 5)
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book('small', 5)
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book('small', 5)).resolves.toBeTruthy()
  })
  it('취소하면 설치일부터 철수일까지 다시 열리고, 그 사이 하루라도 찼으면 되살릴 수 없다', async () => {
    const first = await book('big small', 10)
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect([...(await taken('big')), ...(await taken('small'))]).toEqual([])
    const second = await book('small', 14, 1)
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    expect(await taken('big')).toEqual([])
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    for (const slug of ['big', 'small']) expect(await taken(slug)).toEqual(range(9, 13))
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book('big', 5)
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('신청한 분의 취소와 운영자의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book('big', 5)
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await taken('big')).toHaveLength(status === 'cancelled' ? 0 : 5)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 신청만 완전히 지운다', async () => {
    const mine = await book('big', 5, 3, { name: '김보름' })
    await book('small', 5)
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, roomName: '큰방' }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '트럭 한 대')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('마친 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book('big', 5)
    const content = await adminVenue.find()
    const [room] = await adminRoom.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.setPrice(room.id, [day(3)], 1000),
        () => adminCalendar.block(room.id, [day(3)], ''),
        () => adminCalendar.unblock(room.id, [day(3)]),
        () => adminRoom.findAll(),
        () => adminRoom.save(room.id, room),
        () => adminRoom.reorder([room.id]),
        () => adminVenue.find(),
        () => adminVenue.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('막은 날은 설치일로도 쓸 수 없고, 예약이 하나라도 섞이면 아무 날도 막지 않는다', async () => {
    const id = rooms.big.id
    await adminCalendar.block(id, [day(10), day(11)], '벽 칠')
    for (const from of [7, 10, 12]) await expect(book('big', from), String(from)).rejects.toThrow('이미 찬 날')
    await expect(book('big', 6)).resolves.toBeTruthy()
    await expect(adminCalendar.block(id, [day(20), day(6)], '답사')).rejects.toThrow('예약이 있거나')
    const [big] = (await adminCalendar.find(day(4), day(12))).rooms
    expect(big.days.map(({ booking: rent, blocked }) => rent?.role ?? blocked)).toEqual([null, 'setup', 'open', 'open', 'open', 'teardown', '벽 칠', '벽 칠'])
    await adminCalendar.unblock(id, [day(10), day(11)])
    await expect(book('big', 11)).resolves.toBeTruthy()
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request('big', 5)
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block(rooms.big.id, [day(8)], '')])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('예약이 남은 날은 설치일이라도 쉬는 날로 바꿀 수 없다', async () => {
    const mine = await book('small', 6, 1)
    const close = () => editVenue(() => ({ closures: [{ day: day(5), name: '쉼' }] }))
    await expect(close()).rejects.toThrow('예약이 있어요')
    const { id, ...input } = (await adminRoom.findAll()).find(({ name }) => name === '작은방')!
    const rest = { ...input, rates: input.rates.map((rate, index) => (index === weekday(day(7)) ? { ...rate, open: false } : rate)) }
    await expect(adminRoom.save(id, rest)).rejects.toThrow('예약이 있어요')
    await expect(adminRoom.save(id, { ...input, active: false })).rejects.toThrow('남은 예약')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminRoom.save(id, rest)
    await expect(close()).resolves.toBeUndefined()
  })
  it('방을 더하고 차례를 바꾸고 숨긴다. 올린 사진만 쓴다', async () => {
    const list = await adminRoom.findAll()
    const { id, ...small } = list.find(({ name }) => name === '작은방')!
    await adminRoom.reorder([id, ...list.filter((item) => item.id !== id).map((item) => item.id)])
    expect((await venue.find()).rooms[0].name).toBe('작은방')
    await adminRoom.save(null, { ...small, name: '새방' })
    expect((await venue.find()).rooms.at(-1)!.name).toBe('새방')
    await adminRoom.save(id, { ...small, active: false })
    expect((await venue.find()).rooms.map(({ name }) => name)).toEqual(['큰방', '새방'])
    await expect(book('small', 5)).rejects.toThrow('빌려주지 않는 방')
    await expect(adminRoom.save(id, { ...small, window: { ...small.window, url: 'https://other.invalid/a.webp' } })).rejects.toThrow('올린 사진만')
  })
  it('공간 정보와 질문을 고치면 화면과 신청에 바로 쓴다', async () => {
    const content = await adminVenue.find()
    await adminVenue.save({
      venue: { ...content.venue, koreanName: '새 이름', booking: { ...content.venue.booking, months: 1, lead: 6 } },
      questions: [{ ...content.questions[0], label: '뭘 하세요?' }, { id: null, label: '타고 오는 차', kind: 'text', options: [], required: false }],
    })
    const saved = await venue.find()
    expect(saved.venue.koreanName).toBe('새 이름')
    expect((await booking.calendar()).rooms[rooms.big.id].length).toBeLessThan(33)
    await expect(book('big', 6)).rejects.toThrow('너무 가까워요')
    const made = await book('big', 7, 3, { answers: { [saved.questions[0].id]: '전시', [saved.questions[1].id]: '1톤 트럭' } })
    expect(made.answers).toEqual([{ label: '뭘 하세요?', value: '전시' }, { label: '타고 오는 차', value: '1톤 트럭' }])
  })
})
