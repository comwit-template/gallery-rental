'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { bigButton, container, pageTitle, PieceGrid } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

export default function PiecesPage() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data) return null
  const { pieces } = venue.view.data.venue
  return (
    <div className={cn(container, 'pt-8 pb-16 md:pt-14 md:pb-28')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h1 className={pageTitle}>집기</h1>
          <p className="mt-2 text-body text-soft-foreground">설치일에 선택한 방으로 집기를 가져다드립니다. 크기는 가로 × 세로 × 높이 순입니다.</p>
        </div>
        <Button asChild className={cn(bigButton, 'max-sm:w-full')}><Link href="/plan">도면에 집기 배치하기</Link></Button>
      </div>
      <PieceGrid pieces={pieces} className="mt-10 md:mt-16" />
    </div>
  )
}
