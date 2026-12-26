'use client'

import { sampleSite } from '@/lib/site-mode'
import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import type { Question } from '@/lib/venue'
import { pageTitle } from '@/services/app/_components'

export type Person = { name: string; phone: string; memo: string; answers: Record<string, string>; agreed: boolean }
export type PersonErrors = { name?: string; phone?: string; answers?: string; agreed?: string }
export const emptyPerson: Person = { name: '', phone: '', memo: '', answers: {}, agreed: false }

export function PersonStep({ person, questions, errors, onChange }: { person: Person; questions: Question[]; errors: PersonErrors; onChange(change: Partial<Person>): void }) {
  const answer = (id: string, value: string) => onChange({ answers: { ...person.answers, [id]: value } })
  return (
    <>
      <h1 className={pageTitle}>신청자 정보</h1>
      {sampleSite ? <p className="mt-3 text-body">신청 내용은 이 브라우저에만 저장하며 실제로 접수하지 않습니다. 실명과 실제 연락처 대신 별칭과 010-0000-0000을 입력해 주세요.</p> : null}
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="person-name">
            <TextField label="이름이나 팀 이름" required error={errors.name}>
              <Input value={person.name} maxLength={20} autoComplete={sampleSite ? "off" : "name"} onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="person-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete={sampleSite ? "off" : "tel"} placeholder="010-0000-0000" value={person.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
            </TextField>
          </div>
        </div>
        <div id="person-answers" className="space-y-7">
          {questions.map((question) =>
            question.kind === 'choice' ? (
              <div key={question.id} role="radiogroup" aria-label={question.label}>
                <p className="text-label font-semibold">{question.label}{question.required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = person.answers[question.id] === option
                    return (
                      <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => answer(question.id, on && !question.required ? '' : option)} className="h-12 bg-card px-5 text-body data-[on=true]:bg-foreground" data-on={on}>
                        {option}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ) : (
              <TextField key={question.id} label={question.label} required={question.required}>
                <Input value={person.answers[question.id] ?? ''} maxLength={200} onChange={(event) => answer(question.id, event.target.value)} className="h-13 bg-card text-body" />
              </TextField>
            ),
          )}
          {errors.answers ? <p role="alert" className="text-label text-destructive">{errors.answers}</p> : null}
        </div>
        <TextField label="요청 사항">
          <Textarea value={person.memo} maxLength={300} onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 bg-card text-body" />
        </TextField>
        <div id="person-agreed" className="border-t border-border pt-6">
          <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
            <Checkbox checked={person.agreed} onCheckedChange={(next) => onChange({ agreed: next === true })} className="size-5" />
            {sampleSite ? '이 브라우저에 신청 내용을 저장하는 데 동의합니다.' : '개인정보 수집·이용에 동의합니다.'}
          </Label>
          <p className="pl-8 text-label text-pretty text-muted-foreground">{sampleSite ? '최근 10건까지 저장합니다. 공용 기기에서는 다른 사람이 내역을 볼 수 있습니다.' : '대관 신청 확인과 안내에 이름과 전화번호를 사용합니다. 철수 후 1년이 지나면 삭제합니다. 동의하지 않으면 신청할 수 없습니다.'}</p>
          {errors.agreed ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{errors.agreed}</p> : null}
        </div>
      </div>
    </>
  )
}
