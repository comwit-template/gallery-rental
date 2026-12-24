import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { RoomInput } from '@/lib/venue'
import { adminRoom } from '@/services/admin/api/room'
import { toastError } from '../../reason'
import { room } from '../model'
import type { AdminRoomActions } from '../types'

export const manageActions = action<AdminRoomActions>(({ state }) => {
  class ManageActions {
    private model = state(room)

    async save(id: string | null, input: RoomInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminRoom.save(id, input)
        await this.model.rooms.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminRoom.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.rooms.refetch()
    }
  }
  return new ManageActions()
})
