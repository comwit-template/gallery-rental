import { resolveActions } from '@/lib/utils'

export * from './types'

import { findAll } from './actions/find-all'
import { reorder } from './actions/reorder'
import { save } from './actions/save'

export const adminRoom = resolveActions({ findAll, save, reorder })
