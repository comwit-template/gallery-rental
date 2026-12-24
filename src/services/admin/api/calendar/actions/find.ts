'use server'

import { daysBetween, isDay, kstToday } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { readDays, readVenue, venueAction } from '@/server/venue'
import { resourceRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _find: AdminCalendarAPI['find'] = (from, to) =>
  venueAction(async () => {
    await requireAdmin()
    if (!isDay(from) || !isDay(to) || daysBetween(from, to) < 1 || daysBetween(from, to) > 62)
      throw new ActionError('날짜를 다시 골라 주세요.')
    const [venue, rooms] = await Promise.all([readVenue(), resourceRepository.findAll()])
    const days = await readDays(venue, rooms.map(({ id }) => id), from, to)
    return { today: kstToday(), rooms: rooms.map(({ id, name, active }) => ({ id, name, active, days: days.get(id)! })) }
  })

export const find = createAction(_find)
