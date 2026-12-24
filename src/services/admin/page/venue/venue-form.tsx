'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { venueSchema, questionsSchema, type Venue } from '@/lib/venue'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { VenueContent, EditedQuestion } from '@/services/admin/state/venue'
import type { AdminRoom } from '@/services/admin/state/room'
import { BookingSection, ClosureSection } from './booking-section'
import { PieceSection, UseSection } from './piece-section'
import { PlanSection } from './plan-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', plan: '도면', uses: '쓰는 방법', pieces: '집기',
  priceNote: '요금과 취소', refunds: '요금과 취소', closures: '쉬는 날', booking: '신청 받기', guides: '쓰시기 전에', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function VenueForm({ initial, rooms, busy, onSave }: { initial: VenueContent; rooms: AdminRoom[]; busy: boolean; onSave(content: VenueContent): Promise<void> }) {
  const [venue, setVenue] = useState(initial.venue)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Venue>) => {
    setError(null)
    setVenue((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Venue[K]>) => {
    setError(null)
    setVenue((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = venueSchema.safeParse(venue)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`신청할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ venue: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면" description="도면 안의 사진은 방과 요금에서 바꿔요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={venue.name} helperText="도면의 문 자리에 놓는 로고 글자예요. 열두 자까지 써요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={venue.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="첫 화면 글" value={venue.hero.title} onChange={(title) => set('hero', { title })} />
          <TextInput label="소개 한 줄" value={venue.hero.text} onChange={(text) => set('hero', { text })} />
        </div>
      </AdminSection>

      <PlanSection plan={venue.plan} rooms={rooms} onChange={(plan) => put({ plan })} />
      <BookingSection booking={venue.booking} onChange={(change) => set('booking', change)} />
      <ClosureSection closures={venue.closures} onChange={(closures) => put({ closures })} />
      <PieceSection venue={venue} onChange={(pieces) => put({ pieces })} />
      <UseSection venue={venue} rooms={rooms} onChange={(uses) => put({ uses })} />

      <AdminSection title="요금과 취소" description="하루 요금은 방과 요금에서 정해요.">
        <TextInput label="요금 안내" value={venue.priceNote} placeholder="부가세를 넣은 값이에요." onChange={(priceNote) => put({ priceNote })} />
        <RowsEditor rows={venue.refunds} noun="취소 기준" blank={() => ({ when: '', back: '' })} onChange={(refunds) => put({ refunds })}>
          {(row, change) => (
            <>
              <TextInput label="취소하는 때" value={row.when} placeholder="설치일 14일 전까지" onChange={(when) => change({ when })} />
              <TextInput label="돌려주는 돈" value={row.back} placeholder="전액" onChange={(back) => change({ back })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="신청할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="쓰시기 전에"><Guides rows={venue.guides} noun="안내" onChange={(guides) => put({ guides })} /></AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={venue.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={venue.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageField label="낮에 길에서 본 모습 (가로 3:2)" image={venue.location.day} onChange={(day) => day && set('location', { day })} />
          <ImageField label="해가 진 뒤 (가로 3:2)" image={venue.location.night} onChange={(night) => night && set('location', { night })} />
        </div>
        <Guides rows={venue.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 사업자 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={venue.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={venue.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={venue.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={venue.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Venue['guides']; noun: string; onChange(rows: Venue['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
