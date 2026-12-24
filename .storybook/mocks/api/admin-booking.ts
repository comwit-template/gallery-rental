import { fn } from 'storybook/test'
import type { AdminBookingAPI } from '../../../src/services/admin/api/booking'
import { data } from './admin-data'

const at = ({ from, id }: { from: string; id: string }) => `${from}${id}`
const pick = (id: string) => data.bookings.find((item) => item.id === id)

export const adminBooking = {
  findAll: fn<AdminBookingAPI['findAll']>(async ({ status, search }, { page, limit }) => {
    const found = data.bookings
      .filter((item) => (!status || item.status === status) && [item.name, item.phone, item.code].some((value) => value.includes(search.trim())))
      .sort((a, b) => (status === 'requested' || status === 'confirmed' ? at(a).localeCompare(at(b)) : at(b).localeCompare(at(a))))
    return { items: structuredClone(found.slice((page - 1) * limit, page * limit)), total: found.length, page, limit, totalPages: Math.ceil(found.length / limit) }
  }),
  find: fn<AdminBookingAPI['find']>(async (id) => structuredClone(pick(id) ?? null)),
  counts: fn<AdminBookingAPI['counts']>(async () => {
    const counts = { requested: 0, confirmed: 0, cancelled: 0, done: 0 }
    for (const { status } of data.bookings) counts[status] += 1
    return counts
  }),
  setStatus: fn<AdminBookingAPI['setStatus']>(async (id, _from, to) => {
    const item = pick(id)
    if (item) item.status = to
  }),
  setNote: fn<AdminBookingAPI['setNote']>(async (id, note) => {
    const item = pick(id)
    if (item) item.note = note
  }),
  remove: fn<AdminBookingAPI['remove']>(async (id) => {
    data.bookings = data.bookings.filter((item) => item.id !== id)
  }),
} satisfies AdminBookingAPI
