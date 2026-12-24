'use client'

import { WEEKDAYS } from '@/lib/booking'
import { Input } from '@/lib/components/ui/input'
import { Switch } from '@/lib/components/ui/switch'
import type { RoomInput } from '@/lib/venue'

type Rates = RoomInput['rates']

/** 요일마다 빌려주는지와 하루 요금. 월요일부터 보여 준다. */
export function WeekRates({ rates, onChange }: { rates: Rates; onChange(rates: Rates): void }) {
  const set = (day: number, change: Partial<Rates[number]>) => onChange(rates.map((rate, index) => (index === day ? { ...rate, ...change } : rate)))
  return (
    <ul className="divide-y divide-border border-y border-border">
      {[1, 2, 3, 4, 5, 6, 0].map((day) => {
        const rate = rates[day]
        return (
          <li key={day} className="flex h-15 items-center gap-4">
            <span className="w-6 text-body">{WEEKDAYS[day]}</span>
            <Switch checked={rate.open} onCheckedChange={(open) => set(day, { open })} aria-label={`${WEEKDAYS[day]}요일에 빌려주기`} />
            {rate.open ? (
              <span className="flex flex-1 items-center justify-end gap-2">
                <Input inputMode="numeric" aria-label={`${WEEKDAYS[day]}요일 하루 요금`} value={rate.price ? rate.price.toLocaleString('ko-KR') : ''} placeholder="0" onChange={(event) => set(day, { price: Number(event.target.value.replaceAll(/\D/g, '').slice(0, 9)) })} className="h-11 w-40 bg-card text-right tabular-nums" /> 원
              </span>
            ) : <span className="flex-1 text-right text-label text-muted-foreground">빌려주지 않음</span>}
          </li>
        )
      })}
    </ul>
  )
}
