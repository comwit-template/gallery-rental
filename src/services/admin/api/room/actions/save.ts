'use server'

import { dayLabel, daysFrom, kstToday, rateOf, type Day, type Rate } from '@/lib/booking'
import { roomSchema } from '@/lib/venue'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, recordId, toResource, venueAction } from '@/server/venue'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminRoomAPI } from '../types'

const _save: AdminRoomAPI['save'] = (id, room) =>
  venueAction(async () => {
    await requireAdmin()
    const parsed = roomSchema.parse(room)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const roomId = recordId.parse(id)
    const held = (await bookingRepository.findUpcoming(kstToday()))
      .filter(({ resourceIds }) => resourceIds.includes(roomId))
      .flatMap(({ startsAt, endsAt }) => daysFrom(startsAt, endsAt))
    if (!parsed.active && held.length)
      throw new ActionError('남은 예약이 있는 방이에요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (held.length) {
      const before = (await resourceRepository.findRates([roomId], held.sort())).get(roomId)!
      const special = before.filter(({ day }) => day.length > 1)
      const open = (list: Rate[], day: Day) => rateOf(list, day)?.open
      const lost = held.find((day) => open(before, day) && !open([...special, ...rates], day))
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 요일로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(roomId, input, rates))) throw new ActionError('방을 찾지 못했어요.')
  })

export const save = createAction(_save)
