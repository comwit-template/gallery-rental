'use client'

import { useState } from 'react'
import { PlanSheet } from '@/lib/components/floor-plan'
import { Button } from '@/lib/components/ui/button'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { fieldErrors } from '@/lib/form-errors'
import { roomSchema, type Place, type RoomInput } from '@/lib/venue'
import { ImageField, ImagesField, NumberInput, RowsEditor, TextInput, WeekRates } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'
import { useAdminVenue } from '@/services/admin/state/venue'

const title = 'text-title-md font-medium'

export function RoomForm({ id, initial, onClose }: { id: string | null; initial: RoomInput; onClose(): void }) {
  const admin = useAdminRoom((state) => ({ rooms: state.rooms.load(), busy: state.busy, actions: state.actions }))
  const venue = useAdminVenue((state) => ({ content: state.content.load() }))
  const [room, setRoom] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<RoomInput>) => {
    setErrors({})
    setRoom((now) => ({ ...now, ...change }))
  }
  const move = (change: Partial<Place>) => set({ place: { ...room.place, ...change } })
  const plan = venue.content.data?.venue.plan
  const others = admin.rooms.data.filter((other) => other.id !== id)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!room.window.url || !room.mobileWindow.url) return setErrors({ window: '도면에 넣을 사진 두 장을 모두 골라 주세요.' })
    const found = fieldErrors(roomSchema, room)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, room))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={room.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="한 줄 소개" value={room.line} onChange={(line) => set({ line })} error={errors.line} />
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={room.text} onChange={(text) => set({ text })} error={errors.text} /></div>
        </div>
        <section className="space-y-4">
          <h3 className={title}>하루 요금</h3>
          <p className="text-body-sm text-muted-foreground">하루만 다른 요금을 받거나 막을 때는 요금과 막기에서 정해 주세요.</p>
          <WeekRates rates={room.rates} onChange={(rates) => set({ rates })} />
          {errors.rates ? <p role="alert" className="text-caption text-destructive">{errors.rates}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="최소 여는 날" unit="일" value={room.minDays} helperText="설치일과 철수일은 빼고 세요." onChange={(minDays) => set({ minDays })} error={errors.minDays} />
            <NumberInput label="최대 여는 날" unit="일" value={room.maxDays} onChange={(maxDays) => set({ maxDays })} error={errors.maxDays} />
          </div>
        </section>
        <section className="space-y-4">
          <h3 className={title}>도면의 자리</h3>
          <p className="text-body-sm text-muted-foreground">길 쪽 벽을 왼쪽에 두고, 도면 왼쪽 위에서 몇 cm 떨어졌는지 적어 주세요. 옆방과 벽이 맞닿으면 같은 숫자로 이어 적어요.</p>
          {plan ? <PlanSheet plan={plan} rooms={[...others, { ...room, id: 'this' }]} picked={['this']} pieces={[]} layout={[]} label="지금 고치는 방의 자리" className="w-full" /> : null}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <NumberInput label="왼쪽에서" unit="cm" value={room.place.x} onChange={(x) => move({ x })} />
            <NumberInput label="위에서" unit="cm" value={room.place.y} onChange={(y) => move({ y })} />
            <NumberInput label="가로" unit="cm" value={room.place.width} onChange={(width) => move({ width })} />
            <NumberInput label="세로" unit="cm" value={room.place.depth} onChange={(depth) => move({ depth })} />
          </div>
          {errors.place ? <p role="alert" className="text-caption text-destructive">{errors.place}</p> : null}
        </section>
        <section className="space-y-4">
          <h3 className={title}>사진</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageField label="첫 화면 도면 안 (넓은 화면)" image={room.window.url ? room.window : null} onChange={(image) => image && set({ window: image })} error={errors.window} />
            <ImageField label="첫 화면 도면 안 (휴대폰)" image={room.mobileWindow.url ? room.mobileWindow : null} onChange={(image) => image && set({ mobileWindow: image })} error={errors.mobileWindow} />
          </div>
          <p className="text-body-sm text-muted-foreground">휴대폰에서는 도면을 옆으로 돌려 그려서 방의 모양이 달라요. 세로로 긴 방이면 넓은 화면에는 세로 사진을, 휴대폰에는 가로 사진을 넣어 주세요.</p>
          <ImagesField label="공간 화면 (가로 3:2)" images={room.photos} onChange={(photos) => set({ photos })} error={errors.photos} />
        </section>
        <section className="space-y-4">
          <h3 className={title}>공간 정보</h3>
          <RowsEditor rows={room.specs} noun="항목" blank={() => ({ name: '', value: '' })} onChange={(specs) => set({ specs })}>
            {(row, change) => (
              <>
                <TextInput label="이름" value={row.name} placeholder="천장 높이" onChange={(name) => change({ name })} />
                <TextInput label="값" value={row.value} placeholder="3.4m" onChange={(value) => change({ value })} />
              </>
            )}
          </RowsEditor>
        </section>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 신청 받기
          <Switch checked={room.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
