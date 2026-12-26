'use client'

import { useState } from 'react'
import { formatPhone } from '@/lib/booking'
import { Alert } from '@/lib/components/ui/alert'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { TextField } from '@/lib/components/ui/text-field'
import { readCode } from '@/lib/venue'
import { useBooking } from '@/services/app/state/booking'

export function FindForm() {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [missing, setMissing] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setMissing(!(await booking.actions.find(code, phone)))
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <TextField label="신청번호" required>
        <Input value={code} autoCapitalize="characters" autoComplete="off" placeholder="ABCD-2345" onChange={(event) => setCode(readCode(event.target.value))} className="h-13 bg-card text-body tracking-wider uppercase" />
      </TextField>
      <TextField label="전화번호" required>
        <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={phone} onChange={(event) => setPhone(formatPhone(event.target.value))} className="h-13 bg-card text-body tabular-nums" />
      </TextField>
      {missing ? <Alert tone="destructive">일치하는 신청 내역이 없습니다. 신청번호와 전화번호를 다시 확인해 주세요.</Alert> : null}
      <Button type="submit" disabled={booking.busy || code.length < 9 || phone.length < 9} className="h-13 w-full text-body">신청 찾기</Button>
    </form>
  )
}
