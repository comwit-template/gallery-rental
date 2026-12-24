'use client'

export * from './types'

import { create } from '@comwit/state'
import { uploadActions } from './actions/upload'
import { media } from './model'
import type { AdminMediaActions, AdminMediaState } from './types'

export const useAdminMedia = create<AdminMediaState, AdminMediaActions>(media, { actions: [uploadActions] })
