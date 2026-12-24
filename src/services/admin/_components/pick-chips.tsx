'use client'

import { Chip } from '@/lib/components/ui/chip'

/** 몇 가지 중 하나를 누르는 선택 */
export function PickChips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange(value: T): void }) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="text-label font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Chip key={option} variant="outline" selected={option === value} onClick={() => onChange(option)} className="h-10 px-4">
            {option}
          </Chip>
        ))}
      </div>
    </div>
  )
}
