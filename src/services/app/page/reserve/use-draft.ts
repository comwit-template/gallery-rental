'use client'

import { useSearchParams } from 'next/navigation'
import { addDays, isDay, openDays, rentProblem, type Day, type RentSpan } from '@/lib/booking'
import { layoutParam, layoutProblem, nearestRoom, opensOn, quote, readLayout, rentView, usualEnds, type Placed, type RentCalendar, type VenueView } from '@/lib/venue'

export const STEPS = ['days', 'plan', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { days: '방과 날짜', plan: '도면', person: '신청자', confirm: '확인' }

type Change = { room?: string[]; from?: Day | null; to?: Day | null; setup?: number; teardown?: number; plan?: Placed[]; step?: Step }

/** 0 부터 max 까지의 정수로 읽는다. 없거나 이상하면 usual */
function readCount(value: string | null, max: number, usual: number): number {
  const count = value === null ? Number.NaN : Number(value)
  return Number.isInteger(count) && count >= 0 ? Math.min(count, max) : usual
}

/**
 * 고르는 중인 신청을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ venue, rooms }: VenueView, calendar: RentCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const slugs = (params.get('room') ?? '').split(',')
  const asked = rooms.filter(({ slug }) => slugs.includes(slug))
  const nearest = calendar && !asked.length ? nearestRoom(venue, calendar, rooms)?.room : null
  const picked = asked.length ? asked : [nearest ?? rooms[0]]
  const usual = usualEnds(venue)
  const ends = {
    setup: readCount(params.get('setup'), venue.booking.maxSetup, usual.setup),
    teardown: readCount(params.get('teardown'), venue.booking.maxTeardown, usual.teardown),
  }
  const view = calendar ? rentView(venue, calendar, picked) : null

  const [from, to] = [params.get('from'), params.get('to')]
  /** 고른 날이 더는 안 되면 비우고 까닭을 알린다. */
  let span: RentSpan | null = null
  let problem: string | null = null
  if (view && from && isDay(from)) {
    const least = addDays(from, view.rule.minDays - 1)
    const wanted: RentSpan = { from, to: to && isDay(to) && to > least ? to : least, ...ends }
    problem = rentProblem(view.rule, view.days, wanted, view.earliest)
    if (!problem) span = wanted
    else if (opensOn(view, from, ends)) {
      span = { ...wanted, to: least }
      problem = null
    }
  }
  const layout = readLayout(picked, venue.pieces, params.get('plan'))
  const price = calendar && span ? quote(venue, picked.map((room) => ({ room, days: calendar.rooms[room.id] })), span, layout) : null
  const trouble = calendar && span ? layoutProblem(venue, picked, layout, calendar.pieces, span) : null

  const reachable = !span ? 0 : trouble ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(Math.max(0, STEPS.indexOf((params.get('step') ?? 'days') as Step)), reachable)]

  function go({ room, plan, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const query = new URLSearchParams(window.location.search)
    const entries = Object.entries({
      ...change,
      ...(room === undefined ? {} : { room: room.join(',') }),
      ...(plan === undefined ? {} : { plan: layoutParam(plan) || null }),
    })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) query.delete(key)
      else query.set(key, String(value))
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${query}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { picked, ends, view, span, days: span ? openDays(span) : 0, problem, layout, trouble, price, step, go }
}
export type Draft = ReturnType<typeof useDraft>
