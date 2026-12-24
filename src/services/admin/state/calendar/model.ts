import { keepPreviousData, model, query } from '@comwit/state'
import { adminCalendar, type AdminCalendar } from '@/services/admin/api/calendar'
import type { AdminCalendarState, CalendarArg } from './types'

export const calendar = model<AdminCalendarState>({
  days: query<AdminCalendar | null, CalendarArg>({
    initialData: null,
    queryFn: ({ from, to }) => adminCalendar.find(from, to),
    placeholderData: keepPreviousData,
  }),
  busy: false,
})
