'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'
import { useAdminVenue } from '@/services/admin/state/venue'
import { VenueForm } from './venue-form'

export default function AdminVenue() {
  const venue = useAdminVenue((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const room = useAdminRoom((state) => ({ rooms: state.rooms.load() }))
  const { data, isError, error } = venue.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="공간 정보와 도면" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <VenueForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} rooms={room.rooms.data} busy={venue.busy} onSave={venue.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
