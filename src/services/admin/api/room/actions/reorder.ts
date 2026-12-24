'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, venueAction } from '@/server/venue'
import type { AdminRoomAPI } from '../types'

const _reorder: AdminRoomAPI['reorder'] = (ids) =>
  venueAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
