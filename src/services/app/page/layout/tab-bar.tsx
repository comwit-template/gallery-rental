'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/rooms', label: '공간' },
  { href: '/reserve', label: '날짜' },
  { href: '/plan', label: '집기 배치' },
  { href: '/price', label: '요금' },
]

/** 휴대폰의 아래 막대. 그림 없이 글자만 두고 날짜 고르기만 채운다. 신청하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] lg:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t-[3px] border-foreground bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="grid h-14 grid-cols-5 items-stretch">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex h-full items-center justify-center text-label', href === '/reserve' ? 'bg-primary font-medium text-primary-foreground' : current ? 'font-semibold' : 'text-soft-foreground')}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
