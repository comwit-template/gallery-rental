'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Venue } from '@/lib/venue'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ venue }: { venue: Venue }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = venue
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto pt-10">
      <div className="h-[3px] bg-foreground md:h-1" />
      <div className={cn(container, 'grid gap-8 py-9 md:grid-cols-[1fr_auto] md:gap-16 md:py-12')}>
        <address className="space-y-1.5 text-label text-soft-foreground not-italic">
          <p>{venue.koreanName}, {location.address}</p>
          <p className="flex flex-wrap gap-x-4">
            <a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>
            {contact.email ? <span>{contact.email}</span> : null}
          </p>
          {facts.length ? <p>{facts.join(', ')}</p> : null}
          {sampleSite ? <p className="pt-4 text-caption text-muted-foreground">견본 사이트예요. 공간과 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-8 text-label">
            {[...menu, { href: '/reserve', label: '날짜 고르기' }, { href: '/booking', label: '신청 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-8">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
