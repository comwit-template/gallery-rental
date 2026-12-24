'use client'

import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useVenue } from '@/services/app/state/venue'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!venue.view.data) return null
  if (booking.shown) return <BookingCard booking={booking.shown} venue={venue.view.data.venue} rooms={venue.view.data.rooms} />
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-20 sm:pt-14 sm:pb-28 lg:grid-cols-[26rem_1fr] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>신청 확인</h1>
        <p className="mt-2 text-body text-soft-foreground">신청번호와 신청할 때 적은 전화번호를 넣어 주세요.</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
