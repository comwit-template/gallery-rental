import type { Query } from '@comwit/state'
import type { RoomInput } from '@/lib/venue'
import type { AdminRoom } from '@/services/admin/api/room'

export type { AdminRoom } from '@/services/admin/api/room'
export type AdminRoomState = { rooms: Query<AdminRoom[]>; busy: boolean }
export type AdminRoomActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, room: RoomInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
