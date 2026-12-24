'use client'

export * from './types'

import { create } from '@comwit/state'
import { editActions } from './actions/edit'
import { calendar } from './model'
import type { AdminCalendarActions, AdminCalendarState } from './types'

export const useAdminCalendar = create<AdminCalendarState, AdminCalendarActions>(calendar, { actions: [editActions] })
