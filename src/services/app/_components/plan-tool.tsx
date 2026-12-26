'use client'

import { useRef, useState } from 'react'
import { RotateCcwIcon, Trash2Icon } from '@comwit/ui/icons'
import type { RentSpan } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Grid, PlacedSymbol, planView, Symbol, Walls, type PlanView } from '@/lib/components/floor-plan'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { josa } from '@/lib/utils/josa'
import { won, countPieces, freeSpot, hitsColumn, keepInside, layoutIn, piecesLeft, roomAt, type Piece, type Placed, type RentCalendar, type Room, type Venue } from '@/lib/venue'

type Props = {
  venue: Venue
  rooms: Room[]
  /** 집기를 놓을 수 있는 방 */
  picked: Room[]
  layout: Placed[]
  onChange(layout: Placed[]): void
  /** 날짜를 골랐으면 그 기간에 다른 신청이 쓰는 개수를 뺀다. */
  used?: RentCalendar['pieces']
  span?: RentSpan | null
}
/** 옮기는 중인 집기. index 가 null 이면 목록에서 새로 끌어 온 것이다. */
type Drag = { index: number | null; placed: Placed; over: boolean; x: number; y: number; scale: number }

/**
 * 도면에 집기를 끌어 놓고 돌린다. 목록에서 끌거나 누르면 놓이고, 놓은 것은 끌어서 옮긴다.
 * 끄는 동안의 자리는 이 안에만 두고, 손을 뗄 때 한 번만 onChange 를 부른다.
 */
export function PlanTool({ venue, rooms, picked, layout, onChange, used = {}, span = null }: Props) {
  const { plan, pieces } = venue
  const [selected, setSelected] = useState<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const boards = useRef<(SVGSVGElement | null)[]>([])
  const dragged = useRef(false)

  const pieceOf = (id: string) => pieces.find((piece) => piece.id === id)!
  const counts = countPieces(layout)
  const left = (piece: Piece) => piecesLeft(piece, used, span) - (counts[piece.id] ?? 0)
  const current = selected !== null ? layout[selected] : undefined
  const blocked = layout.filter((placed) => hitsColumn(plan, pieceOf(placed.piece), placed))

  const replace = (index: number, placed: Placed) => onChange(layout.map((other, at) => (at === index ? placed : other)))
  const add = (placed: Placed) => {
    onChange([...layout, placed])
    setSelected(layout.length)
  }
  const turn = (index: number) => {
    const placed = layout[index]
    replace(index, keepInside(picked, pieceOf(placed.piece), { ...placed, turn: (placed.turn + 45) % 360 }))
  }
  const remove = (index: number) => {
    onChange(layout.filter((_, at) => at !== index))
    setSelected(null)
  }

  /** 지금 보이는 도면(가로나 세로)에서 손가락 아래의 cm 자리 */
  function under(x: number, y: number): { at: [number, number]; over: boolean; scale: number } | null {
    const board = boards.current.find((one) => one?.getClientRects().length)
    if (!board) return null
    const view = views[boards.current.indexOf(board)]
    const box = board.getBoundingClientRect()
    const scale = box.width / view.box.width
    const at = view.back(view.box.x + (x - box.left) / scale, view.box.y + (y - box.top) / scale)
    return { at, scale, over: x >= box.left && x <= box.right && y >= box.top && y <= box.bottom }
  }
  const views: PlanView[] = [planView(plan, false, 24), planView(plan, true, 24)]

  /** 놓은 집기를 끈다. */
  function grab(event: React.PointerEvent<SVGGElement>, index: number) {
    if (event.button) return
    const spot = under(event.clientX, event.clientY)
    if (!spot) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const placed = layout[index]
    const [dx, dy] = [spot.at[0] - placed.x, spot.at[1] - placed.y]
    setSelected(index)
    let now = placed
    const target = event.currentTarget
    const move = (next: PointerEvent) => {
      const to = under(next.clientX, next.clientY)
      if (!to) return
      now = keepInside(picked, pieceOf(placed.piece), { ...placed, x: Math.max(0, Math.round(to.at[0] - dx)), y: Math.max(0, Math.round(to.at[1] - dy)) })
      setDrag({ index, placed: now, over: true, x: next.clientX, y: next.clientY, scale: to.scale })
    }
    const stop = () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', stop)
      target.removeEventListener('pointercancel', stop)
      setDrag(null)
      if (now !== placed) replace(index, now)
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', stop)
    target.addEventListener('pointercancel', stop)
  }

  /** 목록에서 새로 끌어 온다. 조금만 움직였으면 누른 것으로 본다. */
  function take(event: React.PointerEvent<HTMLButtonElement>, piece: Piece) {
    if (event.button || left(piece) < 1) return
    dragged.current = false
    const target = event.currentTarget
    const [x, y] = [event.clientX, event.clientY]
    target.setPointerCapture(event.pointerId)
    let now: Drag | null = null
    const move = (next: PointerEvent) => {
      if (!dragged.current && Math.hypot(next.clientX - x, next.clientY - y) < 8) return
      dragged.current = true
      const to = under(next.clientX, next.clientY)
      if (!to) return
      const placed = keepInside(picked, piece, { piece: piece.id, x: Math.max(0, Math.round(to.at[0])), y: Math.max(0, Math.round(to.at[1])), turn: 0 })
      now = { index: null, placed, over: to.over, x: next.clientX, y: next.clientY, scale: to.scale }
      setDrag(now)
    }
    const finish = (drop: boolean) => () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', cancel)
      setDrag(null)
      if (drop && now?.over) add(now.placed)
    }
    const [up, cancel] = [finish(true), finish(false)]
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', cancel)
  }

  function press(event: React.KeyboardEvent, index: number, view: PlanView) {
    const step = event.shiftKey ? 50 : 10
    const way = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key]
    const placed = layout[index]
    if (way) {
      // 세로 도면에서는 화면의 방향을 도면의 방향으로 바꾼다.
      const [dx, dy] = view.upright ? [way[1], -way[0]] : way
      replace(index, keepInside(picked, pieceOf(placed.piece), { ...placed, x: Math.max(0, placed.x + dx), y: Math.max(0, placed.y + dy) }))
    } else if (event.key === 'r' || event.key === 'R' || event.key === 'Enter' || event.key === ' ') turn(index)
    else if (event.key === 'Delete' || event.key === 'Backspace') remove(index)
    else return
    event.preventDefault()
  }

  const shown = drag?.index != null ? layout.map((placed, index) => (index === drag.index ? drag.placed : placed)) : layout
  const board = (view: PlanView, order: number, className: string) => (
    <div className={cn('relative', className)} style={{ aspectRatio: `${view.box.width} / ${view.box.height}` }}>
      <svg
        ref={(node) => {
          boards.current[order] = node
        }}
        viewBox={view.viewBox}
        role="group"
        aria-label="도면. 집기를 끌어 옮기고, 화살표로 움직이고, R로 돌리고, 지우기 글쇠로 빼요."
        className="absolute inset-0 size-full select-none"
        onPointerDown={(event) => event.target === event.currentTarget && setSelected(null)}
      >
        <rect {...view.box} fill="transparent" onPointerDown={() => setSelected(null)} />
        <Grid rooms={picked} view={view} />
        <Walls plan={plan} rooms={rooms} view={view} />
        {rooms.filter((room) => !picked.includes(room)).map(({ id, place }) => <rect key={id} {...view.rect(place)} fill="var(--canvas)" opacity={0.75} pointerEvents="none" />)}
        {rooms.map((room) => {
          const frame = view.rect(room.place)
          return <text key={room.id} x={frame.x + 28} y={frame.y + frame.height - 30} fontSize={view.upright ? 44 : 30} fill="var(--ink-muted)" opacity={picked.includes(room) ? 1 : 0.5} pointerEvents="none">{room.name}</text>
        })}
        {shown.map((placed, index) => {
          const piece = pieceOf(placed.piece)
          const bad = hitsColumn(plan, piece, placed)
          const [x, y] = view.point(placed.x, placed.y)
          // 손가락으로 잡기 쉽게 작은 집기는 잡는 자리를 넓힌다.
          const [w, h] = [Math.max(piece.width, view.upright ? 100 : 60) + 10, Math.max(piece.depth, view.upright ? 100 : 60) + 10]
          return (
            <g
              key={index}
              role="button"
              tabIndex={0}
              data-piece={piece.id}
              aria-label={`${piece.name}, ${roomAt(rooms, placed.x, placed.y)?.name ?? ''}${bad ? ', 기둥과 겹쳐요' : ''}`}
              aria-pressed={selected === index}
              onPointerDown={(event) => grab(event, index)}
              onFocus={() => setSelected(index)}
              onKeyDown={(event) => press(event, index, view)}
              className={cn('touch-none outline-none', drag?.index === index ? 'cursor-grabbing' : 'cursor-grab')}
            >
              <g transform={`translate(${x} ${y}) rotate(${view.turn(placed.turn)})`}>
                <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="transparent" />
                {selected === index ? <rect x={-piece.width / 2 - 14} y={-piece.depth / 2 - 14} width={piece.width + 28} height={piece.depth + 28} fill="none" stroke="var(--ink)" strokeWidth={2} strokeDasharray="10 8" /> : null}
              </g>
              <PlacedSymbol piece={piece} placed={placed} view={view} tone={bad ? 'var(--pencil)' : undefined} />
            </g>
          )
        })}
        {drag?.index === null && drag.over ? <g opacity={0.6}><PlacedSymbol piece={pieceOf(drag.placed.piece)} placed={drag.placed} view={view} /></g> : null}
      </svg>
      {plan.note ? (
        <div style={view.place(view.rect(plan.note))} className="absolute flex flex-col justify-end p-[1.6%] pr-[4%] md:pr-0">{panel(view.upright)}</div>
      ) : null}
    </div>
  )

  const tool = 'h-11 bg-transparent px-2 max-md:text-caption md:px-3 lg:px-4'
  const panel = (narrow: boolean) => (
    <div aria-live="polite" className={cn(narrow ? 'space-y-2' : 'space-y-1 lg:space-y-3')}>
      {current && selected !== null ? (
        <>
          <p className="text-label leading-tight font-medium lg:text-body">{pieceOf(current.piece).name}</p>
          <div className={cn('flex gap-2', narrow && 'flex-col')}>
            <Button type="button" variant="outline" className={tool} onClick={() => turn(selected)}><RotateCcwIcon className="-scale-x-100" /> 돌리기</Button>
            <Button type="button" variant="outline" className={tool} onClick={() => remove(selected)}><Trash2Icon /> 빼기</Button>
          </div>
        </>
      ) : layout.length ? (
        <>
          <p className="text-label leading-tight lg:text-body">집기 {layout.length}개</p>
          <Button type="button" variant="outline" className={tool} onClick={() => onChange([])}>모두 빼기</Button>
        </>
      ) : <p className="text-label leading-snug text-pretty text-muted-foreground">집기를 선택하거나 도면으로 끌어오세요.</p>}
    </div>
  )

  return (
    <div className="flex flex-col">
      {board(views[0], 0, 'hidden md:block')}
      {board(views[1], 1, 'md:hidden')}
      {plan.note ? null : <div className="mt-4">{panel(false)}</div>}
      {blocked.length ? <p role="alert" className="mt-3 text-label text-pencil">{josa(pieceOf(blocked[0].piece).name, '이', '가')} 기둥과 겹쳐요. 자리를 옮겨 주세요.</p> : null}

      <ul aria-label="집기 목록" className="no-scrollbar -mx-5 flex touch-pan-x overflow-x-auto max-md:order-first max-md:mb-5 md:mt-5 border-y border-line-strong px-5 sm:-mx-10 sm:px-10 md:mx-0 md:grid md:grid-cols-4 md:border-l md:px-0 xl:grid-cols-8">
        {pieces.map((piece) => {
          const rest = left(piece)
          return (
            <li key={piece.id} className="shrink-0 max-md:border-r max-md:border-line-strong max-md:first:border-l md:border-r md:border-line-strong md:max-xl:[&:nth-child(-n+4)]:border-b">
              <button
                type="button"
                disabled={rest < 1}
                onPointerDown={(event) => take(event, piece)}
                onClick={() => {
                  if (dragged.current) return void (dragged.current = false)
                  add(freeSpot(plan, picked, pieces, layout, piece))
                }}
                aria-label={`${piece.name} 놓기. ${rest > 0 ? `${rest}개 남음` : '남은 수량 없음'}`}
                className={cn('flex w-30 cursor-grab touch-pan-x flex-col px-3 pt-2 pb-3 text-left select-none hover:bg-card disabled:cursor-default disabled:opacity-40 md:w-full', focusRing)}
              >
                <svg viewBox="-130 -70 260 140" aria-hidden="true" className="h-16 w-full"><Symbol piece={piece} /></svg>
                <span className="mt-1 text-label font-medium">{piece.name}</span>
                <span className="text-caption tabular-nums">{piece.price ? `${won(piece.price)} / ${piece.per === 'rent' ? '회' : '행사일'}` : '대관료에 포함'}</span>
                <span className="text-caption text-muted-foreground tabular-nums">{counts[piece.id] ? `${counts[piece.id]}개 배치` : `${Math.max(0, rest)}개 남음`}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {drag && !drag.over ? (
        <svg viewBox="-150 -150 300 300" width={300 * drag.scale} height={300 * drag.scale} aria-hidden="true" className="pointer-events-none fixed z-toast -translate-1/2" style={{ left: drag.x, top: drag.y }}>
          <Symbol piece={pieceOf(drag.placed.piece)} />
        </svg>
      ) : null}
    </div>
  )
}

/** 쓰는 방법마다 준비해 둔 배치. 고른 방 안에 드는 것만 놓는다. */
export const presetFor = (venue: Venue, picked: Room[], layout: Placed[]): Placed[] => layoutIn(picked, venue.pieces, layout)
