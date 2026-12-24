'use client'

import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { BookingList } from './booking-list'
import { BookingSheet } from './booking-sheet'
import { Timeline } from './timeline'

export default function AdminBookings() {
  return (
    <AdminPage width="full" className="max-w-[1400px]">
      <AdminPageHeader title="대관 신청" />
      <Timeline />
      <BookingList />
      <BookingSheet />
    </AdminPage>
  )
}
