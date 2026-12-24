import { addDays, addMonths, daysBetween, daysFrom, monthDays, monthOf, type Day } from './day'
import { rateOf, type Rate } from './rates'

/** 달력 한 칸. open 은 빈 날, booked 는 예약된 날, closed 는 쉬는 날. price 는 하루 요금. */
export type RentDay = { day: Day; price: number; state: 'open' | 'booked' | 'closed' }
/** 모든 방이 쉬는 날. '12-25' 는 해마다, '2027-02-07' 은 그해만. */
export type Closure = { day: string; name: string }

export const closureOn = (closures: Closure[], day: Day): Closure | undefined =>
  closures.find((one) => one.day === day || one.day === day.slice(5))

/** 요금과 찬 칸으로 달력을 만든다. 견본과 서버가 같은 함수를 쓴다. */
export function buildDays(rates: Rate[], closures: Closure[], taken: ReadonlyMap<string, 'booked' | 'closed'>, from: Day, to: Day): RentDay[] {
  return daysFrom(from, to).map((day) => {
    const rate = rateOf(rates, day)
    const free = rate?.open && !closureOn(closures, day)
    return { day, price: rate?.price ?? 0, state: taken.get(day) ?? (free ? 'open' : 'closed') }
  })
}

/** 예약을 받는 마지막 날의 다음 날. 오늘이 24일이고 넉 달이면 넉 달 뒤 25일. */
export function bookableUntil(today: Day, months: number): Day {
  const days = monthDays(addMonths(monthOf(today), months))
  return addDays(days[Math.min(Number(today.slice(8)), days.length) - 1], 1)
}

export function dayOn(days: RentDay[], day: Day): RentDay | undefined {
  const found = days[0] && days[daysBetween(days[0].day, day)]
  return found?.day === day ? found : undefined
}

/** 여러 방을 함께 빌리는 달력. 모든 방이 비어야 빈 날이고, 값은 더한다. */
export function joinRooms(rooms: RentDay[][]): RentDay[] {
  const [first = [], ...rest] = rooms
  return first.map((one) =>
    rest.reduce<RentDay>((sum, days) => {
      const other = dayOn(days, one.day)
      if (!other) return { ...sum, state: 'closed' }
      const state = sum.state === 'booked' || other.state === 'booked' ? 'booked' : sum.state === 'closed' || other.state === 'closed' ? 'closed' : 'open'
      return { day: one.day, price: sum.price + other.price, state }
    }, one),
  )
}
