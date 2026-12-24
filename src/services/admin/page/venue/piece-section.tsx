'use client'

import { PlanSheet } from '@/lib/components/floor-plan'
import { layoutParam, PER, readLayout, SHAPES, type Piece, type Room, type Venue } from '@/lib/venue'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const keyOf = <T extends string>(names: Record<T, string>, label: string) => (Object.keys(names) as T[]).find((key) => names[key] === label)!

/** 빌려주는 집기. 집기 화면, 놓아 보기, 신청의 총액이 모두 이 목록을 쓴다. */
export function PieceSection({ venue, onChange }: { venue: Venue; onChange(pieces: Piece[]): void }) {
  return (
    <AdminSection title="집기" description="크기는 도면에 그대로 그려요. 날짜가 겹치는 다른 신청이 쓰는 만큼은 저절로 빼고 빌려줘요.">
      <RowsEditor rows={venue.pieces} noun="집기" blank={(): Piece => ({ id: newId(), name: '', text: '', shape: 'box', width: 60, depth: 60, height: 60, price: 0, per: 'rent', count: 1, image: venue.pieces[0]?.image ?? venue.location.day })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <NumberInput label="가로" unit="cm" value={row.width} onChange={(width) => change({ width })} />
              <NumberInput label="세로" unit="cm" value={row.depth} onChange={(depth) => change({ depth })} />
              <NumberInput label="높이" unit="cm" value={row.height} onChange={(height) => change({ height })} />
            </div>
            <NumberInput label="요금" unit="원" value={row.price} helperText="0이면 대관료에 들어 있는 집기예요." onChange={(price) => change({ price })} />
            <NumberInput label="가지고 있는 개수" unit="개" value={row.count} onChange={(count) => change({ count })} />
            <PickChips label="요금 세는 방법" options={Object.values(PER)} value={PER[row.per]} onChange={(label) => change({ per: keyOf(PER, label) })} />
            <PickChips label="도면에 그리는 모양" options={Object.values(SHAPES)} value={SHAPES[row.shape]} onChange={(label) => change({ shape: keyOf(SHAPES, label) })} />
            <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}

type Uses = Venue['uses']
/** 쓰는 방법과 그때의 배치. 배치는 사이트의 놓아 보기에서 만들고 주소를 붙여 넣는다. */
export function UseSection({ venue, rooms, onChange }: { venue: Venue; rooms: Pick<Room, 'place' | 'name'>[]; onChange(uses: Uses): void }) {
  const { uses } = venue
  return (
    <AdminSection title="쓰는 방법" description="사진은 삼각대를 세워 두고 같은 자리에서 찍어 주세요. 방은 그대로 있고 놓인 것만 바뀌어야 해요.">
      <ImageField label="빈 방 (세로 4:5)" image={uses.empty} onChange={(empty) => empty && onChange({ ...uses, empty })} />
      <RowsEditor rows={uses.items} noun="쓰는 방법" blank={() => ({ name: '', text: '', image: uses.empty, layout: [] })} onChange={(items) => onChange({ ...uses, items })}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <ImageField label="사진 (세로 4:5)" image={row.image} onChange={(image) => image && change({ image })} />
            <div className="sm:col-span-2"><TextInput label="글" multiline value={row.text} onChange={(text) => change({ text })} /></div>
            <div className="space-y-3 sm:col-span-2">
              <PlanSheet plan={venue.plan} rooms={rooms} pieces={venue.pieces} layout={row.layout} label={`${row.name} 배치`} className="w-full max-w-lg" />
              <TextInput
                label="배치"
                value={layoutParam(row.layout)}
                helperText="사이트의 놓아 보기에서 집기를 놓고 주소를 복사해 여기에 붙여 넣으세요."
                onChange={(value) => change({ layout: readLayout(rooms, venue.pieces, /[?&]plan=([^&#]*)/.exec(value)?.[1] ?? value) })}
              />
            </div>
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
