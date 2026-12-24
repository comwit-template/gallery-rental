'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { venue } from './model'
import type { AdminVenueActions, AdminVenueState } from './types'

export const useAdminVenue = create<AdminVenueState, AdminVenueActions>(venue, { actions: [saveActions] })
