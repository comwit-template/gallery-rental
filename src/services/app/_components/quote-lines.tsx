import { won, type Quote } from '@/lib/venue'
import { cn } from '@/lib/utils'

/** 값 내역과 총액. 요금 계산기, 예약, 예약 확인, 관리자가 함께 쓴다. */
export function QuoteLines({ lines, total, className }: Quote & { className?: string }) {
  return (
    <dl className={cn('border-t border-foreground', className)}>
      {lines.map(({ label, detail, amount }) => (
        <div key={label} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-border py-3">
          <dt className="text-body">{label}<span className="mt-0.5 block text-caption text-muted-foreground tabular-nums">{detail}</span></dt>
          <dd className="text-body tabular-nums">{won(amount)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-4">
        <dt className="text-body font-medium">총액</dt>
        <dd aria-live="polite" className="text-[1.5rem] leading-tight font-medium tracking-[-0.02em] tabular-nums">{won(total)}</dd>
      </div>
    </dl>
  )
}
