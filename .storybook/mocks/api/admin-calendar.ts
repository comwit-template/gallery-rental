import { fn } from 'storybook/test'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data, daysOf } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({
    today: data.today,
    rooms: data.rooms.map((room) => ({ id: room.id, name: room.name, active: room.active, days: daysOf(room, from, to) })),
  })),
  setPrice: fn<AdminCalendarAPI['setPrice']>(async (roomId, days, price) => {
    for (const day of days) {
      if (price === null) data.prices.delete(`${roomId} ${day}`)
      else data.prices.set(`${roomId} ${day}`, price)
    }
  }),
  block: fn<AdminCalendarAPI['block']>(async (roomId, days, reason) => {
    data.blocks.push(...days.map((day) => ({ roomId, day, reason })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (roomId, days) => {
    data.blocks = data.blocks.filter((block) => block.roomId !== roomId || !days.includes(block.day))
  }),
} satisfies AdminCalendarAPI
