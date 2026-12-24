'use client'

import { PlanSheet } from '@/lib/components/floor-plan'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { OPENING, type Plan, type Room } from '@/lib/venue'
import { AdminSection, NumberInput, PickChips, RowsEditor } from '@/services/admin/_components'

const WAYS = { across: '가로 벽', down: '세로 벽' } as const
const keyOf = <T extends string>(names: Record<T, string>, label: string) => (Object.keys(names) as T[]).find((key) => names[key] === label)!

/** 도면. 방의 자리는 방과 요금에서 정하고 여기서는 벽의 문과 기둥을 정한다. 고치면 위의 도면이 바로 바뀐다. */
export function PlanSection({ plan, rooms, onChange }: { plan: Plan; rooms: Pick<Room, 'place' | 'name'>[]; onChange(plan: Plan): void }) {
  const set = (change: Partial<Plan>) => onChange({ ...plan, ...change })
  const at = (row: { x: number; y: number }, change: (next: { x?: number; y?: number }) => void) => (
    <>
      <NumberInput label="왼쪽에서" unit="cm" value={row.x} onChange={(x) => change({ x })} />
      <NumberInput label="위에서" unit="cm" value={row.y} onChange={(y) => change({ y })} />
    </>
  )
  return (
    <AdminSection title="도면" description="길 쪽 벽을 왼쪽에 두고 cm로 적어 주세요. 방의 자리와 크기는 방과 요금에서 정해요.">
      <PlanSheet plan={plan} rooms={rooms} pieces={[]} layout={[]} label="지금 도면" className="w-full" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <NumberInput label="전체 가로" unit="cm" value={plan.width} onChange={(width) => set({ width })} />
        <NumberInput label="전체 세로" unit="cm" value={plan.depth} onChange={(depth) => set({ depth })} />
        <NumberInput label="길 쪽 문 위 끝" unit="cm" value={plan.door.from} onChange={(from) => set({ door: { ...plan.door, from } })} />
        <NumberInput label="길 쪽 문 아래 끝" unit="cm" value={plan.door.to} onChange={(to) => set({ door: { ...plan.door, to } })} />
      </div>
      <Block name="뚫린 곳, 창, 문">
        <RowsEditor rows={plan.openings} noun="뚫린 곳" blank={() => ({ kind: 'gap' as const, way: 'down' as const, x: 0, y: 0, length: 100 })} onChange={(openings) => set({ openings })}>
          {(row, change) => (
            <>
              <PickChips label="종류" options={Object.values(OPENING)} value={OPENING[row.kind]} onChange={(label) => change({ kind: keyOf(OPENING, label) })} />
              <PickChips label="어느 벽" options={Object.values(WAYS)} value={WAYS[row.way]} onChange={(label) => change({ way: keyOf(WAYS, label) })} />
              {at(row, change)}
              <NumberInput label="길이" unit="cm" value={row.length} onChange={(length) => change({ length })} />
            </>
          )}
        </RowsEditor>
      </Block>
      <Block name="기둥">
        <RowsEditor rows={plan.columns} noun="기둥" blank={() => ({ x: 100, y: 100, size: 40 })} onChange={(columns) => set({ columns })}>
          {(row, change) => (
            <>
              {at(row, change)}
              <NumberInput label="한 변" unit="cm" value={row.size} helperText="자리는 기둥의 가운데예요." onChange={(size) => change({ size })} />
            </>
          )}
        </RowsEditor>
      </Block>
      <Block name="첫 화면의 붉은 선">
        <RowsEditor rows={plan.walk} noun="꺾이는 점" blank={() => ({ x: 0, y: 0 })} onChange={(walk) => set({ walk })}>{(row, change) => at(row, change)}</RowsEditor>
      </Block>
      <div>
        <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={plan.note !== null} onCheckedChange={(on) => set({ note: on === true ? { x: 0, y: 0, width: 400, depth: 300 } : null })} /> 도면의 빈 구석에 가까운 빈 날짜 적기</Label>
        {plan.note ? (
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {at(plan.note, (change) => set({ note: { ...plan.note!, ...change } }))}
            <NumberInput label="가로" unit="cm" value={plan.note.width} onChange={(width) => set({ note: { ...plan.note!, width } })} />
            <NumberInput label="세로" unit="cm" value={plan.note.depth} onChange={(depth) => set({ note: { ...plan.note!, depth } })} />
          </div>
        ) : null}
      </div>
    </AdminSection>
  )
}

const Block = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-4 text-label font-semibold">{name}</p>
    {children}
  </div>
)
