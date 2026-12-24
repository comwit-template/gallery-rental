'use server'

import { createAction } from '@/lib/utils'
import { resourceRepository } from '@/server/repository'
import { bookableRange, publicDays, readDays, readUsedPieces, readVenue, venueAction } from '@/server/venue'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  venueAction(async () => {
    const [venue, rooms] = await Promise.all([readVenue(), resourceRepository.findAll({ active: true })])
    const { today, until } = bookableRange(venue)
    const [days, pieces] = await Promise.all([readDays(venue, rooms.map(({ id }) => id), today, until), readUsedPieces(today, until)])
    return { today, pieces, rooms: Object.fromEntries([...days].map(([id, list]) => [id, publicDays(list)])) }
  })

export const calendar = createAction(_calendar)
