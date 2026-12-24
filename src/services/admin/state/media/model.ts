import { model } from '@comwit/state'
import type { AdminMediaState } from './types'

export const media = model<AdminMediaState>({ uploading: 0 })
