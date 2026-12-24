'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { venue } from './model'
import type { VenueActions, VenueState } from './types'

export const useVenue = create<VenueState, VenueActions>(venue, { actions: [loadActions] })
