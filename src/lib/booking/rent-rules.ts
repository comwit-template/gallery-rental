import { addDays, daysBetween, daysFrom, type Day } from './day'
import { dayOn, type RentDay } from './rent-days'

/** 방을 빌릴 때 지키는 규칙. minDays 와 maxDays 는 설치일과 철수일을 뺀 '여는 날' 수다. */
export type RentRule = { minDays: number; maxDays: number }
/** 고른 기간. from 부터 to 까지(양끝 포함)가 여는 날이고, 그 앞뒤로 설치일과 철수일이 붙는다. */
export type RentSpan = { from: Day; to: Day; setup: number; teardown: number }
export type DayRole = 'setup' | 'open' | 'teardown'
export const ROLE_NAMES: Record<DayRole, string> = { setup: '설치', open: '행사일', teardown: '철수' }

export const openDays = ({ from, to }: Pick<RentSpan, 'from' | 'to'>): number => daysBetween(from, to) + 1

/**
 * 실제로 방을 차지하는 기간. 설치 첫날부터 철수 마지막 날의 다음 날까지이고 end 는 들어가지 않는다.
 * 겹침은 이 기간으로 본다. 앞사람이 철수하는 날에는 뒷사람이 설치할 수 없다.
 */
export const heldRange = ({ from, to, setup, teardown }: RentSpan): { start: Day; end: Day } => ({
  start: addDays(from, -setup),
  end: addDays(to, teardown + 1),
})

/** 빌리는 날마다 무엇을 하는 날인지 */
export function rolesOf(span: RentSpan): { day: Day; role: DayRole }[] {
  const { start, end } = heldRange(span)
  return daysFrom(start, end).map((day) => ({ day, role: day < span.from ? 'setup' : day > span.to ? 'teardown' : 'open' }))
}

/** 여러 방을 함께 빌리면 가장 까다로운 방을 따른다. */
export const strictest = (rules: RentRule[]): RentRule => ({
  minDays: Math.max(1, ...rules.map(({ minDays }) => minDays)),
  maxDays: Math.min(...rules.map(({ maxDays }) => maxDays)),
})

/**
 * 이 기간으로 빌릴 수 없으면 까닭을, 빌릴 수 있으면 null 을 준다. 화면, 견본, 서버가 모두 이 함수로 판단한다.
 * earliest 는 설치를 시작할 수 있는 가장 이른 날이다.
 */
export function rentProblem(rule: RentRule, days: RentDay[], span: RentSpan, earliest: Day): string | null {
  const count = openDays(span)
  if (count < 1) return '끝나는 날을 시작하는 날보다 앞으로 고를 수 없어요.'
  const { start, end } = heldRange(span)
  if (start < earliest) return '설치를 시작하는 날이 너무 가까워요. 조금 뒤로 골라 주세요.'
  const held = daysFrom(start, end).map((day) => dayOn(days, day))
  if (held.some((day) => !day)) return '아직 신청을 받지 않는 날짜예요.'
  if (held.some((day) => day!.state !== 'open')) return '설치일부터 철수일 사이에 이미 찬 날이 있어요. 기간을 다시 골라 주세요.'
  if (count < rule.minDays) return `행사 기간은 최소 ${rule.minDays}일입니다.`
  if (count > rule.maxDays) return `행사 기간은 최대 ${rule.maxDays}일입니다.`
  return null
}

/** 그날 문을 열 수 있는지. 최소 일수와 앞뒤 설치·철수일까지 이어서 비어 있어야 한다. */
export const canOpen = (rule: RentRule, days: RentDay[], day: Day, { setup, teardown }: Pick<RentSpan, 'setup' | 'teardown'>, earliest: Day): boolean =>
  !rentProblem(rule, days, { from: day, to: addDays(day, rule.minDays - 1), setup, teardown }, earliest)

/** 문을 열 수 있는 가장 가까운 날 */
export const nearestOpen = (rule: RentRule, days: RentDay[], around: Pick<RentSpan, 'setup' | 'teardown'>, earliest: Day): Day | null =>
  days.find(({ day }) => canOpen(rule, days, day, around, earliest))?.day ?? null
