import { model, query } from '@comwit/state'
import type { VenueView } from '@/lib/venue'
import { venueApi } from '../source'
import type { VenueState } from './types'

export const venue = model<VenueState>({
  view: query<VenueView | null>({ initialData: null, queryFn: () => venueApi.find() }),
})
