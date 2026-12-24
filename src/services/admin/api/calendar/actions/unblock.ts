'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { dayList, recordId, venueAction } from '@/server/venue'
import { slotRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _unblock: AdminCalendarAPI['unblock'] = (roomId, days) =>
  venueAction(async () => {
    await requireAdmin()
    await slotRepository.unblock(recordId.parse(roomId), dayList.parse(days))
  })

export const unblock = createAction(_unblock)
