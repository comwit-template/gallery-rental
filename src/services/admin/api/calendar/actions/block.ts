'use server'

import { z } from 'zod'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { dayList, dayRanges, recordId, venueAction } from '@/server/venue'
import { slotRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _block: AdminCalendarAPI['block'] = (roomId, days, reason) =>
  venueAction(async () => {
    await requireAdmin()
    const why = z.string().trim().max(60, '까닭은 60자까지 쓸 수 있어요.').parse(reason)
    if (!(await slotRepository.block(recordId.parse(roomId), 'day', dayRanges([...new Set(dayList.parse(days))]), why)))
      throw new ActionError('고른 날 가운데 예약이 있거나 이미 막은 날이 있어요. 비어 있는 날만 골라 주세요.')
  })

export const block = createAction(_block)
