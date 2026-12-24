'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentRoom, readVenue, venueAction } from '@/server/venue'
import type { VenueAPI } from '../types'

const _find: VenueAPI['find'] = () =>
  venueAction(async () => {
    const [venue, rows, questions] = await Promise.all([
      readVenue(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { venue, rooms: rows.map((row) => presentRoom(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
