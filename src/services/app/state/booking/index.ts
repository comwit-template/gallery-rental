'use client'

export * from './types'

import { create } from '@comwit/state'
import { requestActions } from './actions/request'
import { booking } from './model'
import type { BookingActions, BookingState } from './types'

export const useBooking = create<BookingState, BookingActions>(booking, { actions: [requestActions] })
