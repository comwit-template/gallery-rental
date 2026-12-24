'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentRoomInput, venueAction } from '@/server/venue'
import type { AdminRoomAPI } from '../types'

const _findAll: AdminRoomAPI['findAll'] = () =>
  venueAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentRoomInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
