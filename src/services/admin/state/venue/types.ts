import type { Query } from '@comwit/state'
import type { VenueContent } from '@/services/admin/api/venue'

export type { EditedQuestion, VenueContent } from '@/services/admin/api/venue'
export type AdminVenueState = { content: Query<VenueContent | null>; busy: boolean }
export type AdminVenueActions = { save(content: VenueContent): Promise<void> }
