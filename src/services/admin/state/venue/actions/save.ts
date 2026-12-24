import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminVenue, type VenueContent } from '@/services/admin/api/venue'
import { toastError } from '../../reason'
import { venue } from '../model'
import type { AdminVenueActions } from '../types'

export const saveActions = action<AdminVenueActions>(({ state }) => {
  class SaveActions {
    private model = state(venue)

    async save(content: VenueContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminVenue.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
