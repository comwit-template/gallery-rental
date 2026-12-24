'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Venue } from '@/lib/venue'
import { container, Photo, textLink } from '@/services/app/_components'

/** 해가 진 뒤 길에서 본 1층. 비어 있어도 불은 켜 둔다. */
export function Street({ venue }: { venue: Venue }) {
  return (
    <section aria-label="길에서 본 모습" className={cn(container, 'grid gap-5 pt-24 pb-12 md:grid-cols-12 md:gap-10 md:pt-44 md:pb-24')}>
      <Photo image={venue.location.night} alt={`해가 진 뒤 길에서 본 ${venue.koreanName}`} sizes="(min-width: 768px) 75vw, 100vw" className="-mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none sm:mx-0 sm:w-full md:col-span-9" />
      <div className="flex flex-col justify-end md:col-span-3">
        <p className="text-title-md font-light text-pretty">{venue.location.address}</p>
        <Link href="/location" className={cn(textLink, 'mt-2 self-start')}>오시는 길</Link>
      </div>
    </section>
  )
}
