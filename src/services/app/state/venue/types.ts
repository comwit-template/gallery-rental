import type { Query } from '@comwit/state'
import type { VenueView } from '@/lib/venue'

export type VenueState = { view: Query<VenueView | null> }
export type VenueActions = { refresh(): Promise<void> }
