import { describe, expect, it } from 'vitest'
import {
  addDays, bookableUntil, buildDays, canOpen, daysFrom, formatPhone, heldRange, isDay, isPhone, joinRooms, kstToday, nearestOpen, openDays, rateOf, rentProblem, rolesOf, slotsOf, strictest, weekday,
  type RentDay, type RentSpan,
} from '@/lib/booking'
import { fixtureRates } from './venue-fixture'

const MON = '2026-12-28'
const week = fixtureRates(100, 150)
/** 월요일부터 석 주. taken 에 적은 날이 찼다. */
const days = (...taken: string[]): RentDay[] => buildDays(week, [], new Map(taken.map((day) => [day, 'booked' as const])), MON, addDays(MON, 21))
const rule = { minDays: 1, maxDays: 10 }
const span = (from: string, to: string, setup = 0, teardown = 0): RentSpan => ({ from, to, setup, teardown })

describe('한국 날짜', () => {
  it('보는 곳의 시간대와 상관없이 한국 날짜를 쓴다', () => {
    expect(kstToday(new Date('2026-12-24T14:59:59Z'))).toBe('2026-12-24')
    expect(kstToday(new Date('2026-12-24T15:00:00Z'))).toBe('2026-12-25')
  })
  it('달과 해, 윤년을 넘긴다', () => {
    expect(daysFrom('2026-12-30', '2027-01-03')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect([isDay('2026-02-29'), isDay('2028-02-29'), isDay('2026-13-01')]).toEqual([false, true, false])
  })
  it('예약을 받는 끝날은 몇 달 뒤 같은 날까지다', () => {
    expect(bookableUntil('2026-12-24', 4)).toBe('2027-04-25')
    expect(bookableUntil('2026-11-30', 3)).toBe('2027-03-01')
  })
  it('하루가 한 칸이고 끝은 들어가지 않는다', () => {
    expect(slotsOf('day', '2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  })
})

describe('요일과 날짜로 정한 요금', () => {
  it('날짜로 정한 것이 요일보다 먼저다', () => {
    const rates = [...week, { day: '2026-12-31', open: true, price: 900 }]
    expect([rateOf(rates, '2026-12-30')?.price, rateOf(rates, '2026-12-31')?.price, rateOf(rates, '2027-01-02')?.price]).toEqual([100, 900, 150])
  })
  it('쉬는 요일, 해마다 쉬는 날, 그해만 쉬는 날에는 빌려주지 않는다', () => {
    const list = buildDays(fixtureRates(100, 150, [1]), [{ day: '01-01', name: '새해' }, { day: '2027-01-05', name: '점검' }], new Map(), MON, addDays(MON, 14))
    expect(list.filter(({ state }) => state === 'closed').map(({ day }) => day)).toEqual(['2026-12-28', '2027-01-01', '2027-01-04', '2027-01-05'])
  })
})

describe('설치일과 철수일까지 방을 차지한다', () => {
  it('여는 날은 양끝을 포함하고, 앞뒤로 설치일과 철수일이 붙는다', () => {
    const rent = span('2026-12-31', '2027-01-02', 2, 1)
    expect(openDays(rent)).toBe(3)
    expect(heldRange(rent)).toEqual({ start: '2026-12-29', end: '2027-01-04' })
    expect(rolesOf(rent).map(({ day, role }) => `${day.slice(5)} ${role}`)).toEqual(['12-29 setup', '12-30 setup', '12-31 open', '01-01 open', '01-02 open', '01-03 teardown'])
  })
  it('설치일이나 철수일 하루만 겹쳐도 빌릴 수 없다', () => {
    const list = days('2026-12-31', '2027-01-06')
    const tryRent = (...rent: Parameters<typeof span>) => rentProblem(rule, list, span(...rent), MON)
    // 1월 2일부터 4일까지 열면 앞뒤로 하루씩이 비어 있다.
    expect(tryRent('2027-01-02', '2027-01-04', 1, 1)).toBeNull()
    expect(tryRent('2027-01-02', '2027-01-04', 2, 1)).toContain('이미 찬 날')
    expect(tryRent('2027-01-02', '2027-01-04', 1, 2)).toContain('이미 찬 날')
    expect(tryRent('2027-01-01', '2027-01-05')).toBeNull()
    expect(tryRent('2027-01-01', '2027-01-06')).toContain('이미 찬 날')
  })
  it('앞사람이 철수한 다음 날부터 설치할 수 있다', () => {
    const before = heldRange(span('2026-12-29', '2026-12-30', 1, 1))
    const list = days(...daysFrom(before.start, before.end))
    expect(before.end).toBe('2027-01-01')
    expect(rentProblem(rule, list, span('2027-01-02', '2027-01-03', 1, 0), MON)).toBeNull()
    expect(rentProblem(rule, list, span('2027-01-01', '2027-01-03', 1, 0), MON)).toContain('이미 찬 날')
  })
  it('최소 일수와 최대 일수는 설치일과 철수일을 빼고 센다', () => {
    const three = { minDays: 3, maxDays: 5 }
    expect(rentProblem(three, days(), span('2027-01-02', '2027-01-03', 2, 2), MON)).toBe('행사 기간은 최소 3일입니다.')
    expect(rentProblem(three, days(), span('2027-01-02', '2027-01-04', 2, 2), MON)).toBeNull()
    expect(rentProblem(three, days(), span('2027-01-02', '2027-01-07'), MON)).toBe('행사 기간은 최대 5일입니다.')
  })
  it('거꾸로 된 기간, 너무 이른 설치, 받지 않는 날짜를 막는다', () => {
    expect(rentProblem(rule, days(), span('2027-01-05', '2027-01-04'), MON)).toContain('앞으로 고를 수 없어요')
    expect(rentProblem(rule, days(), span('2027-01-01', '2027-01-01', 1), '2027-01-01')).toContain('너무 가까워요')
    expect(rentProblem(rule, days(), span('2027-01-17', '2027-01-18'), MON)).toContain('아직 신청을 받지 않는')
  })
  it('문을 열 수 있는 날은 최소 일수와 앞뒤 날까지 이어서 비어 있는 날이다', () => {
    const three = { minDays: 3, maxDays: 10 }
    const list = days('2027-01-04')
    const open = (day: string) => canOpen(three, list, day, { setup: 1, teardown: 1 }, MON)
    expect(daysFrom(MON, addDays(MON, 21)).filter(open)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', ...daysFrom('2027-01-06', '2027-01-15')])
    expect(nearestOpen(three, list, { setup: 1, teardown: 1 }, MON)).toBe('2026-12-29')
    expect(nearestOpen(three, list, { setup: 1, teardown: 1 }, '2027-01-01')).toBe('2027-01-06')
  })
})

describe('여러 방을 함께 빌린다', () => {
  it('모든 방이 비어야 빈 날이고 하루 요금은 더한다', () => {
    const joined = joinRooms([days('2026-12-29'), buildDays(fixtureRates(40, 50, [3]), [], new Map([['2026-12-31', 'booked']]), MON, addDays(MON, 21))])
    expect(joined.slice(0, 6).map(({ state, price }) => [state, price])).toEqual([['open', 140], ['booked', 140], ['closed', 140], ['booked', 140], ['open', 140], ['open', 200]])
  })
  it('최소 일수는 긴 쪽, 최대 일수는 짧은 쪽을 따른다', () => {
    expect(strictest([{ minDays: 1, maxDays: 30 }, { minDays: 3, maxDays: 14 }])).toEqual({ minDays: 3, maxDays: 14 })
  })
})

it('전화번호를 한 모양으로 적고 잘못된 번호를 거른다', () => {
  expect(formatPhone('01012345678')).toBe('010-1234-5678')
  expect([isPhone('010-1234-5678'), isPhone('1234')]).toEqual([true, false])
  expect(weekday(MON)).toBe(1)
})
