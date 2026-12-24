'use client'

import { DraftDay, QuoteLines } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고를 때마다 총액이 바뀐다. */
export function Summary(props: BarProps) {
  const { picked, span, days, price } = props.draft
  return (
    <aside aria-label="고른 대관" className="hidden self-start lg:sticky lg:top-32 lg:block">
      <p className="text-title-lg font-light">{picked.map(({ name }) => name).join(', ')}</p>
      <p className="draft mt-3 mb-6 text-[2rem] leading-none tracking-[-0.02em]">{span ? <><DraftDay day={span.from} />{days > 1 ? <> – <DraftDay day={span.to} /></> : null}</> : <span className="font-sans text-body text-muted-foreground">날짜를 아직 고르지 않았어요</span>}</p>
      {price ? <QuoteLines {...price} /> : null}
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
