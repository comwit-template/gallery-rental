import { resolveActions } from '@/lib/utils'

export * from './types'

import { calendar } from './actions/calendar'
import { cancel } from './actions/cancel'
import { create } from './actions/create'
import { find } from './actions/find'

export const booking = resolveActions({ calendar, create, find, cancel })
