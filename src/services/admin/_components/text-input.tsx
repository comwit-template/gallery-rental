'use client'

import { Input } from '@/lib/components/ui/input'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'

export function TextInput({ label, value, onChange, multiline, placeholder, helperText, error }: { label: string; value: string; onChange(value: string): void; multiline?: boolean; placeholder?: string; helperText?: string; error?: string }) {
  return (
    <TextField label={label} helperText={helperText} error={error}>
      {multiline ? (
        <Textarea value={value} onChange={(event) => onChange(event.target.value)} className="min-h-20 bg-card" />
      ) : (
        <Input value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className="h-11 bg-card" />
      )}
    </TextField>
  )
}

/** 숫자 칸. 세 자리마다 쉼표를 찍고 0은 빈칸으로 보인다. */
export function NumberInput({ label, value, onChange, unit, helperText, error }: { label: string; value: number; onChange(value: number): void; unit: string; helperText?: string; error?: string }) {
  return (
    <TextField label={`${label} (${unit})`} helperText={helperText} error={error}>
      <Input
        inputMode="numeric"
        value={value ? value.toLocaleString('ko-KR') : ''}
        placeholder="0"
        onChange={(event) => onChange(Number(event.target.value.replaceAll(/\D/g, '').slice(0, 9)))}
        className="h-11 bg-card tabular-nums"
      />
    </TextField>
  )
}
