import { action } from '@comwit/state'
import { venue } from '../model'
import type { VenueActions } from '../types'

export const loadActions = action<VenueActions>(({ state }) => {
  class LoadActions {
    private model = state(venue)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
