'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readVenue, venueAction } from '@/server/venue'
import type { AdminVenueAPI } from '../types'

const _find: AdminVenueAPI['find'] = () =>
  venueAction(async () => {
    await requireAdmin()
    const [venue, questions] = await Promise.all([readVenue(), questionRepository.findAll()])
    return { venue, questions }
  })

export const find = createAction(_find)
