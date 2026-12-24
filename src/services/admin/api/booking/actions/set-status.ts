'use server'

import { bookingStatus, STATUS_MOVES } from '@/lib/venue'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { recordId, venueAction } from '@/server/venue'
import type { AdminBookingAPI } from '../types'

const _setStatus: AdminBookingAPI['setStatus'] = (id, from, to) =>
  venueAction(async () => {
    await requireAdmin()
    const [before, after] = [bookingStatus.parse(from), bookingStatus.parse(to)]
    if (!STATUS_MOVES[before].includes(after)) throw new ActionError('이 상태로는 바꿀 수 없어요.')
    const row = await bookingRepository.findById(recordId.parse(id))
    const changed = row?.status === before && (await bookingRepository.setStatus(row, 'day', after))
    if (changed === 'taken') throw new ActionError('그 사이 다른 예약이 들어온 날이라 되살릴 수 없어요.')
    if (!changed) throw new ActionError('그 사이 상태가 바뀌었어요. 목록을 새로 열어 주세요.')
  })

export const setStatus = createAction(_setStatus)
