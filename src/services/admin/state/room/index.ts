'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { room } from './model'
import type { AdminRoomActions, AdminRoomState } from './types'

export const useAdminRoom = create<AdminRoomState, AdminRoomActions>(room, { actions: [manageActions] })
