'use client'

import { PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { RowButtons, moved } from './upload-fields'

/** 안내 글, 사진과 글처럼 줄을 더하고 빼고 옮기는 목록 */
export function RowsEditor<T>({ rows, onChange, blank, noun, children }: { rows: T[]; onChange(rows: T[]): void; blank(): T; noun: string; children(row: T, set: (change: Partial<T>) => void): React.ReactNode }) {
  return (
    <div>
      <ul className="divide-y divide-border">
        {rows.map((row, index) => (
          <li key={index} className="flex flex-col gap-3 py-5 first:pt-0 sm:flex-row sm:items-start">
            <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
              {children(row, (change) => onChange(rows.map((other, i) => (i === index ? { ...other, ...change } : other))))}
            </div>
            <RowButtons index={index} count={rows.length} name={`${index + 1}번째 ${noun}`} onMove={(to) => onChange(moved(rows, index, to))} onRemove={() => onChange(rows.filter((_, i) => i !== index))} />
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" className="mt-2 h-11 bg-card" onClick={() => onChange([...rows, blank()])}>
        <PlusIcon /> {noun} 더하기
      </Button>
    </div>
  )
}
