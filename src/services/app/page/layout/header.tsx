'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Venue } from '@/lib/venue'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)

/**
 * 홈에서는 메뉴만 둔다. 이름은 도면의 문 자리에 있다.
 * 다른 화면에서는 화면 끝에서 끝까지 벽을 긋고, 벽이 끊긴 문 자리에 이름을 놓는다.
 */
export function Header({ venue }: { venue: Venue }) {
  const pathname = usePathname()
  const home = pathname === '/'
  return (
    <header className={cn('z-sticky bg-background', !home && 'sticky top-0')}>
      <div className={cn(container, 'relative flex items-center justify-between gap-6', home ? 'h-14 md:h-18' : 'h-16 pb-4 md:h-22 md:pb-6')}>
        {home ? (
          <h1 className="text-label md:text-body">{venue.hero.title}</h1>
        ) : (
          <>
            <span aria-hidden="true" className="absolute bottom-2.5 left-1/2 h-[3px] w-screen -translate-x-1/2 bg-foreground md:bottom-4 md:h-1" />
            <Link href="/" aria-label={`${venue.name} ${venue.koreanName} 첫 화면`} className={cn('draft absolute -bottom-3 left-5 z-raised flex h-11 items-center bg-background px-2.5 text-[1.75rem] leading-none tracking-[0.05em] sm:left-10 md:-bottom-1.5 md:px-4 md:text-[2.5rem]', focusRing)}>{venue.name}</Link>
            <span />
          </>
        )}
        <nav aria-label="주요 메뉴">
          <ul className="flex items-center gap-6 lg:gap-8">
            {menu.map(({ href, label }) => (
              <li key={href} className="max-lg:hidden">
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline decoration-1')}>{label}</Link>
              </li>
            ))}
            <li><Link href="/booking" aria-current={pathname === '/booking' ? 'page' : undefined} className={cn(link, pathname === '/booking' && 'underline decoration-1')}>신청 확인</Link></li>
            <li className="max-md:hidden"><Link href="/reserve" aria-current={pathname === '/reserve' ? 'page' : undefined} className={cn(link, 'font-semibold')}>날짜 고르기</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
