/**
 * 한국 날짜 계산. 날짜는 늘 '2026-12-24' 글자로 다루고 보는 사람의 시간대를 쓰지 않는다.
 * 더하기 빼기는 UTC 자정끼리만 하므로 서머타임이 있는 곳에서 열어도 하루가 밀리지 않는다.
 */
export type Day = string

const DAY = 86_400_000
const KST = 9 * 3_600_000
export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

const toTime = (day: Day) => Date.parse(`${day}T00:00:00Z`)
const toDay = (time: number): Day => new Date(time).toISOString().slice(0, 10)

/** 지금 한국 날짜 */
export const kstToday = (now = new Date()): Day => toDay(now.getTime() + KST)
export const isDay = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toTime(value)) && toDay(toTime(value)) === value

export const addDays = (day: Day, count: number): Day => toDay(toTime(day) + count * DAY)
export const daysBetween = (from: Day, to: Day): number => Math.round((toTime(to) - toTime(from)) / DAY)
export const weekday = (day: Day): number => new Date(toTime(day)).getUTCDay()

/** 시작하는 날부터 끝나는 날 앞까지. 날을 셀 때 쓴다. */
export const daysFrom = (start: Day, end: Day): Day[] =>
  Array.from({ length: Math.max(0, daysBetween(start, end)) }, (_, index) => addDays(start, index))

export const monthOf = (day: Day): string => day.slice(0, 7)
export function addMonths(month: string, count: number): string {
  const [year, index] = month.split('-').map(Number)
  return toDay(Date.UTC(year, index - 1 + count, 1)).slice(0, 7)
}
/** 달의 첫날부터 끝날까지 */
export const monthDays = (month: string): Day[] => daysFrom(`${month}-01`, `${addMonths(month, 1)}-01`)
export function monthsBetween(from: Day, to: Day): string[] {
  const months = [monthOf(from)]
  while (months.at(-1)! < monthOf(to)) months.push(addMonths(months.at(-1)!, 1))
  return months
}

/** 12월 28일 (월) */
export function dayLabel(day: Day): string {
  const [, month, date] = day.split('-').map(Number)
  return `${month}월 ${date}일 (${WEEKDAYS[weekday(day)]})`
}
/** 12.28 */
export const shortDay = (day: Day): string => day.slice(5).split('-').map(Number).join('.')
/** 2026년 12월 */
export function monthLabel(month: string): string {
  const [year, index] = month.split('-').map(Number)
  return `${year}년 ${index}월`
}
