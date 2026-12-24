import { model, query } from '@comwit/state'
import { adminRoom, type AdminRoom } from '@/services/admin/api/room'
import type { AdminRoomState } from './types'

export const room = model<AdminRoomState>({
  rooms: query<AdminRoom[]>({ initialData: [], queryFn: () => adminRoom.findAll() }),
  busy: false,
})
