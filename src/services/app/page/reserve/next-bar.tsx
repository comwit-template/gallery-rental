'use client'

import { shortDay } from '@/lib/booking'
import { won } from '@/lib/venue'
import { Button } from '@/lib/components/ui/button'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

export function NextButton({ step, ready, busy, draft, onNext }: BarProps) {
  const next: Record<Step, string> = { days: '집기 놓기', plan: draft.layout.length ? '신청자 적기' : '집기 없이 가기', person: '확인하기', confirm: '대관 신청' }
  return (
    <Button type="button" className="h-13 w-full text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '보내는 중…' : next[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 총액, 다음 단추를 늘 둔다. */
export function NextBar(props: BarProps) {
  const { picked, span, days, price } = props.draft
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t-[3px] border-foreground bg-background px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block truncate text-title-sm font-medium tabular-nums">{price ? won(price.total) : '여는 날을 골라 주세요'}</span>
        <span className="block truncate text-caption text-muted-foreground tabular-nums">{[picked.map(({ name }) => name).join(', '), span && `${shortDay(span.from)}${days > 1 ? `–${shortDay(span.to)}` : ''}`].filter(Boolean).join(' ')}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
