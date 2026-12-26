'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, Rows } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

export default function Location() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data) return null
  const { location, contact, koreanName } = venue.view.data.venue
  return (
    <div className={cn(container, 'pt-6 pb-16 md:pt-14 md:pb-28')}>
      <Photo image={location.day} alt={`낮에 길에서 본 ${koreanName}`} eager sizes="100vw" className="-mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none sm:mx-0 sm:w-full lg:w-5/6" />
      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12">
        <div className="md:col-span-6">
          <h1 className="text-label text-muted-foreground">오시는 길</h1>
          <p className={cn(pageTitle, 'mt-2')}>{location.address}</p>
          <p className="mt-7 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? (
              <Button asChild variant="outline" className="h-12 bg-transparent px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
            ) : null}
            {!sampleSite ? <Button asChild variant="outline" className="h-12 bg-transparent px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button> : null}
          </p>
        </div>
        <Rows wide rows={location.guides.map(({ title, text }) => [title, text])} className="md:col-span-6" />
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사하지 못했습니다. 주소를 직접 선택해 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
