'use client'

import type { Venue } from '@/lib/venue'
import { AdminSection, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

type Rules = Venue['booking']

export function BookingSection({ booking, onChange }: { booking: Rules; onChange(change: Partial<Rules>): void }) {
  return (
    <AdminSection title="신청 받기" description="설치일과 철수일도 방을 차지해요. 앞사람이 철수하는 날에는 뒷사람이 들어올 수 없어요.">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput label="설치일 요금" unit="%" value={booking.setupPercent} helperText="50이면 하루 요금의 절반, 0이면 받지 않아요." onChange={(setupPercent) => onChange({ setupPercent })} />
        <NumberInput label="설치일은 많아야" unit="일" value={booking.maxSetup} onChange={(maxSetup) => onChange({ maxSetup })} />
        <NumberInput label="철수일 요금" unit="%" value={booking.teardownPercent} onChange={(teardownPercent) => onChange({ teardownPercent })} />
        <NumberInput label="철수일은 많아야" unit="일" value={booking.maxTeardown} onChange={(maxTeardown) => onChange({ maxTeardown })} />
        <NumberInput label="적어도 며칠 뒤부터" unit="일" value={booking.lead} helperText="3이면 오늘부터 사흘 뒤에 설치를 시작할 수 있어요." onChange={(lead) => onChange({ lead })} />
        <NumberInput label="몇 달 뒤까지" unit="달" value={booking.months} onChange={(months) => onChange({ months })} />
      </div>
    </AdminSection>
  )
}

export function ClosureSection({ closures, onChange }: { closures: Venue['closures']; onChange(closures: Venue['closures']): void }) {
  return (
    <AdminSection title="쉬는 날" description="모든 방을 함께 쉬어요. 해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-07처럼 적어 주세요.">
      <RowsEditor rows={closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
            <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
