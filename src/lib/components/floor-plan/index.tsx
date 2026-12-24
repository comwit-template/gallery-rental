import type { Piece, Placed, Plan, Room } from '@/lib/venue'
import { Grid, PlacedSymbol, Walls } from './drawing'
import { planView } from './view'

export { Grid, PlacedSymbol, Symbol, Walls } from './drawing'
export { planView, WALL, type Frame, type PlanView } from './view'

/** 배치를 보여 주기만 하는 도면. 신청 확인, 쓰는 방법, 관리자에서 쓴다. 빌리지 않은 방은 옅게 그린다. */
export function PlanSheet({ plan, rooms, picked, pieces, layout, upright = false, label, className }: { plan: Plan; rooms: (Pick<Room, 'place' | 'name'> & { id?: string })[]; picked?: string[]; pieces: Piece[]; layout: Placed[]; upright?: boolean; label: string; className?: string }) {
  const view = planView(plan, upright, 20)
  const mine = rooms.filter(({ id }) => !picked || (id !== undefined && picked.includes(id)))
  return (
    <svg viewBox={view.viewBox} role="img" aria-label={label} className={className}>
      <Grid rooms={mine} view={view} />
      <Walls plan={plan} rooms={rooms} view={view} />
      {rooms.filter((room) => !mine.includes(room)).map(({ place, name }) => <rect key={name} {...view.rect(place)} fill="var(--canvas)" opacity={0.72} />)}
      {rooms.map(({ place, name }) => {
        const frame = view.rect(place)
        return <text key={name} x={frame.x + 34} y={frame.y + 72} fontSize={44} fill="var(--ink)" opacity={mine.some((room) => room.name === name) ? 1 : 0.4}>{name}</text>
      })}
      {layout.map((placed, index) => {
        const piece = pieces.find(({ id }) => id === placed.piece)
        return piece ? <PlacedSymbol key={index} piece={piece} placed={placed} view={view} /> : null
      })}
    </svg>
  )
}
