import type { Piece, Placed, Plan, Room } from '@/lib/venue'
import { WALL, type PlanView } from './view'

const INK = 'var(--ink)'
const PAPER = 'var(--canvas)'

/** 벽, 뚫린 곳, 문, 기둥. 방은 네모로 적고 맞닿은 벽은 겹쳐 그려 하나로 보인다. */
export function Walls({ plan, rooms, view }: { plan: Plan; rooms: Pick<Room, 'place'>[]; view: PlanView }) {
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    const [a, b] = [view.point(x1, y1), view.point(x2, y2)]
    return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }
  }
  return (
    <g>
      <g fill="none" stroke={INK} strokeWidth={WALL}>
        {rooms.map(({ place }, index) => <rect key={index} {...view.rect(place)} />)}
      </g>
      <line {...line(0, plan.door.from, 0, plan.door.to)} stroke={PAPER} strokeWidth={WALL + 4} />
      {plan.openings.map(({ kind, way, x, y, length }, index) => {
        const end: [number, number] = way === 'across' ? [x + length, y] : [x, y + length]
        // 문은 방 안쪽(위나 왼쪽)으로 열린다.
        const tip = view.point(way === 'across' ? x + length : x - length, way === 'across' ? y - length : y + length)
        return (
          <g key={index}>
            <line {...line(x, y, ...end)} stroke={PAPER} strokeWidth={WALL + 4} />
            {kind === 'glass' ? <line {...line(x, y, ...end)} stroke={INK} strokeWidth={3} /> : null}
            {kind === 'door' ? (
              <path d={`M${view.point(...end)} L${tip} A${length} ${length} 0 0 ${way === 'across' ? 0 : 1} ${view.point(x, y)}`} fill="none" stroke={INK} strokeWidth={2.5} />
            ) : null}
          </g>
        )
      })}
      {plan.columns.map(({ x, y, size }, index) => <rect key={index} {...view.rect({ x: x - size / 2, y: y - size / 2, width: size, depth: size })} fill={INK} />)}
    </g>
  )
}

/** 1m 눈금. 집기의 크기를 가늠하게 한다. */
export function Grid({ rooms, view }: { rooms: Pick<Room, 'place'>[]; view: PlanView }) {
  const steps = (from: number, length: number) => Array.from({ length: Math.ceil((from + length) / 100) - Math.floor(from / 100) - 1 }, (_, index) => (Math.floor(from / 100) + index + 1) * 100)
  return (
    <g stroke="var(--line)" strokeWidth={2}>
      {rooms.map(({ place: { x, y, width, depth } }, index) => (
        <g key={index}>
          {steps(x, width).map((at) => <Line key={at} from={view.point(at, y)} to={view.point(at, y + depth)} />)}
          {steps(y, depth).map((at) => <Line key={at} from={view.point(x, at)} to={view.point(x + width, at)} />)}
        </g>
      ))}
    </g>
  )
}
const Line = ({ from, to }: { from: [number, number]; to: [number, number] }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />

/** 위에서 본 집기. 가운데가 0, 0 이다. */
export function Symbol({ piece, tone = INK }: { piece: Pick<Piece, 'shape' | 'width' | 'depth'>; tone?: string }) {
  const { shape, width: w, depth: d } = piece
  const [x, y] = [-w / 2, -d / 2]
  const thin = { stroke: tone, strokeWidth: 3, fill: 'none' } as const
  if (shape === 'wall') return <rect x={x} y={y} width={w} height={d} fill={tone} />
  if (shape === 'rail')
    return (
      <g {...thin}>
        <path d={`M${x} 0H${-x} M${x} ${y}V${-y} M${-x} ${y}V${-y}`} strokeWidth={5} />
        <path d={Array.from({ length: Math.max(2, Math.round(w / 22)) }, (_, index, all = Math.max(2, Math.round(w / 22))) => `M${x + ((index + 1) * w) / (all + 1)} ${y * 0.72}l7 ${d * 0.72}`).join('')} />
      </g>
    )
  if (shape === 'mirror')
    return (
      <g {...thin}>
        <path d={`M${x} ${y}H${-x}`} strokeWidth={7} />
        <path d={`M${x * 0.7} ${y}L0 ${-y}L${-x * 0.7} ${y}`} />
      </g>
    )
  return (
    <g {...thin}>
      <rect x={x} y={y} width={w} height={d} fill="var(--canvas)" />
      {shape === 'box' ? <path d={`M${x} ${y}L${-x} ${-y}M${-x} ${y}L${x} ${-y}`} strokeWidth={2} /> : null}
      {shape === 'chair' ? <path d={`M${x} ${y + 3}H${-x}`} strokeWidth={9} /> : null}
      {shape === 'table' ? <rect x={x + 8} y={y + 8} width={w - 16} height={d - 16} strokeWidth={1.5} /> : null}
    </g>
  )
}

export function PlacedSymbol({ piece, placed, view, tone }: { piece: Piece; placed: Placed; view: PlanView; tone?: string }) {
  const [x, y] = view.point(placed.x, placed.y)
  return <g transform={`translate(${x} ${y}) rotate(${view.turn(placed.turn)})`}><Symbol piece={piece} tone={tone} /></g>
}
