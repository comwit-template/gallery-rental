import { fn } from 'storybook/test'
import type { AdminVenueAPI } from '../../../src/services/admin/api/venue'
import { data } from './admin-data'

export const adminVenue = {
  find: fn<AdminVenueAPI['find']>(async () => structuredClone(data.venue)),
  save: fn<AdminVenueAPI['save']>(async (content) => {
    data.venue = structuredClone(content)
  }),
} satisfies AdminVenueAPI
