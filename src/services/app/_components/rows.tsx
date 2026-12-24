import { cn } from '@/lib/utils'

/** 이름과 값을 가는 선으로 나눈 표 */
export function Rows({ rows, wide, className }: { rows: string[][]; wide?: boolean; className?: string }) {
  return (
    <dl className={cn('border-t border-foreground', className)}>
      {rows.map(([name, value]) => (
        <div key={name} className={cn('border-b border-line-strong py-3.5 text-body', wide ? 'grid gap-x-6 gap-y-1 sm:grid-cols-[8rem_1fr]' : 'flex justify-between gap-6')}>
          <dt className={cn('shrink-0', wide ? 'font-medium' : 'text-muted-foreground')}>{name}</dt>
          <dd className={cn('tabular-nums', wide ? 'text-pretty whitespace-pre-line text-soft-foreground' : 'text-right')}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
