import { resolveActions } from '@/lib/utils'

export * from './types'

import { block } from './actions/block'
import { find } from './actions/find'
import { setPrice } from './actions/set-price'
import { unblock } from './actions/unblock'

export const adminCalendar = resolveActions({ find, setPrice, block, unblock })
