import { model, query } from '@comwit/state'
import { adminVenue, type VenueContent } from '@/services/admin/api/venue'
import type { AdminVenueState } from './types'

export const venue = model<AdminVenueState>({
  content: query<VenueContent | null>({ initialData: null, queryFn: () => adminVenue.find() }),
  busy: false,
})
