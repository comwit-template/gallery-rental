'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { recordId, venueAction } from '@/server/venue'
import type { AdminBookingAPI } from '../types'

const _setNote: AdminBookingAPI['setNote'] = (id, note) =>
  venueAction(async () => {
    await requireAdmin()
    await bookingRepository.setNote(recordId.parse(id), z.string().trim().max(500, '메모는 500자까지 쓸 수 있어요.').parse(note))
  })

export const setNote = createAction(_setNote)
