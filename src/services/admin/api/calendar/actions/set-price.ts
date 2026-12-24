'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { dayList, recordId, venueAction } from '@/server/venue'
import { resourceRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _setPrice: AdminCalendarAPI['setPrice'] = (roomId, days, price) =>
  venueAction(async () => {
    await requireAdmin()
    const amount = z.number().int().min(1000, '요금은 1,000원부터 적을 수 있어요.').max(100_000_000).nullable().parse(price)
    await resourceRepository.setDayPrice(recordId.parse(roomId), dayList.parse(days), amount)
  })

export const setPrice = createAction(_setPrice)
