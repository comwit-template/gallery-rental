import { keepPreviousData, model, query, type QuerySeedContext } from '@comwit/state'
import type { BookingStatus } from '@/lib/venue'
import { adminBooking, type AdminBooking } from '@/services/admin/api/booking'
import type { Pageable } from '@/server/repository/types'
import type { AdminBookingState, BookingListArg } from './types'

export const booking = model<AdminBookingState>({
  arg: { status: 'requested', search: '', page: 1 },
  list: query<Pageable<AdminBooking>, BookingListArg>({
    initialData: { items: [], total: 0, page: 1, limit: 10, totalPages: 0 },
    queryFn: ({ page, ...filter }) => adminBooking.findAll(filter, { page, limit: 10 }),
    placeholderData: keepPreviousData,
  }),
  counts: query<Record<BookingStatus, number> | null>({ initialData: null, queryFn: () => adminBooking.counts() }),
  openId: null,
  detail: query<AdminBooking | null, string, AdminBooking>({
    initialData: null,
    queryFn: (id) => adminBooking.find(id),
    seed: (id, { state }: QuerySeedContext<AdminBookingState>) => state.list.data.items.find((item) => item.id === id),
  }),
  busy: false,
})
