'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { booking } from './model'
import type { AdminBookingActions, AdminBookingState } from './types'

export const useAdminBooking = create<AdminBookingState, AdminBookingActions>(booking, { actions: [manageActions] })
