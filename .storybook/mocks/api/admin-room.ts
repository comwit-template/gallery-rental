import { fn } from 'storybook/test'
import type { AdminRoomAPI } from '../../../src/services/admin/api/room'
import { data } from './admin-data'

export const adminRoom = {
  findAll: fn<AdminRoomAPI['findAll']>(async () => structuredClone(data.rooms)),
  save: fn<AdminRoomAPI['save']>(async (id, room) => {
    if (id) data.rooms = data.rooms.map((item) => (item.id === id ? { ...room, id } : item))
    else data.rooms.push({ ...room, id: `room-${data.rooms.length}` })
  }),
  reorder: fn<AdminRoomAPI['reorder']>(async (ids) => {
    data.rooms.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminRoomAPI
