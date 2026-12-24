'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { PlanSheet } from '@/lib/components/floor-plan'
import { cn } from '@/lib/utils'
import { josa } from '@/lib/utils/josa'
import { countPieces, layoutParam, roomAt, type Placed, type Room, type Venue } from '@/lib/venue'
import { container, pageTitle, Photo, textLink, UseStage } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

/** 넓은 화면은 왼쪽의 방이 멈춰 있고, 글을 내리면 놓인 것만 바뀐다. 휴대폰은 사진이 차례로 나온다. */
export default function UsesPage() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data) return null
  return <UseList venue={venue.view.data.venue} rooms={venue.view.data.rooms} />
}

function UseList({ venue, rooms }: { venue: Venue; rooms: Room[] }) {
  const [at, setAt] = useState<number | null>(null)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => isIntersecting && setAt(Number((target as HTMLElement).dataset.at))), { rootMargin: '-45% 0px -45% 0px' })
    for (const item of list.current?.children ?? []) seen.observe(item)
    return () => seen.disconnect()
  }, [])
  return (
    <div className={cn(container, 'pt-8 pb-16 md:pt-14 md:pb-28')}>
      <h1 className={pageTitle}>같은 방, {venue.uses.items.length}가지 쓰임</h1>
      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-2 lg:gap-20">
        <UseStage uses={venue.uses} at={at} sizes="50vw" className="sticky top-28 h-[clamp(24rem,calc(100dvh-9rem),58vw)] w-auto self-start justify-self-start max-md:hidden" />
        <ol ref={list} className="space-y-20 md:space-y-0">
          {venue.uses.items.map(({ name, text, image, layout }, index) => (
            <li key={name} data-at={index} className="md:flex md:min-h-[78vh] md:flex-col md:justify-center">
              <Photo image={image} alt={`${josa(name, '으로', '로')} 쓴 같은 방`} sizes="100vw" className="-mx-5 aspect-[4/5] w-[calc(100%+2.5rem)] max-w-none sm:mx-0 sm:w-full md:hidden" />
              <h2 className="mt-6 text-[2.25rem] leading-tight font-light tracking-[-0.03em] md:mt-0 md:text-[3.5rem]">{name}</h2>
              <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{text}</p>
              {layout.length ? <Layout venue={venue} rooms={rooms} name={name} layout={layout} /> : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function Layout({ venue, rooms, name, layout }: { venue: Venue; rooms: Room[]; name: string; layout: Placed[] }) {
  const counts = Object.entries(countPieces(layout)).flatMap(([id, count]) => {
    const piece = venue.pieces.find((one) => one.id === id)
    return piece ? [`${piece.name} ${count}개`] : []
  })
  const used = rooms.filter((room) => layout.some(({ x, y }) => roomAt([room], x, y)))
  return (
    <div className="mt-7 max-w-xl">
      <PlanSheet plan={venue.plan} rooms={rooms} picked={used.map(({ id }) => id)} pieces={venue.pieces} layout={layout} label={`${josa(name, '으로', '로')} 쓸 때의 배치`} className="w-full" />
      <p className="mt-3 text-label text-muted-foreground">{counts.join(', ')}</p>
      <Link href={`/plan?plan=${layoutParam(layout)}`} className={cn(textLink, 'mt-1')}>이 배치에서 시작하기</Link>
    </div>
  )
}
