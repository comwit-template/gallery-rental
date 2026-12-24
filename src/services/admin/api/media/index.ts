import { resolveActions } from '@/lib/utils'

export * from './types'

import { prepare } from './actions/prepare'

export const adminMedia = resolveActions({ prepare })
