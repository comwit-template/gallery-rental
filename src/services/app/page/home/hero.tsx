'use client'

import Link from 'next/link'
import { dayLabel, dayOn } from '@/lib/booking'
import { planView, Walls, type Frame } from '@/lib/components/floor-plan'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { fromPrice, nearestRoom, windowArea, won, type Room, type Venue } from '@/lib/venue'
import { container, DraftDay, Photo, useRents } from '@/services/app/_components'

/** 넓은 화면은 가로 도면, 휴대폰은 같은 도면을 오른쪽으로 돌려 문이 맨 위에 온다. */
export function Hero({ venue, rooms }: { venue: Venue; rooms: Room[] }) {
  return (
    <section aria-label="도면" className={container}>
      <Sheet venue={venue} rooms={rooms} className="hidden md:block" />
      <Sheet venue={venue} rooms={rooms} upright className="md:hidden" />
    </section>
  )
}

/** 도면 바깥의 여백(cm). 휴대폰에서는 문 앞, 곧 도면의 위쪽에 빈 날짜를 둔다. */
const PAD = { wide: 84, wideTop: 30, tall: 40, street: 330 }

function Sheet({ venue, rooms, upright = false, className }: { venue: Venue; rooms: Room[]; upright?: boolean; className?: string }) {
  const { plan, name } = venue
  const view = planView(plan, upright, upright ? { side: PAD.tall, top: PAD.street } : { side: PAD.wide, top: PAD.wideTop })
  const points = plan.walk.map(({ x, y }) => view.point(x, y))
  // 세로 도면에서는 날짜 밑에서 시작해 문으로 들어가고 뒷문으로 나간다. 가로 도면에서는 날짜 밑에서 끝난다.
  const walk = upright && points[0] ? [[0, -110], [points[0][0], -110], ...points.slice(0, -1)] : points
  const last = plan.walk.at(-1)
  const note: Frame | null = upright ? { x: 0, y: -PAD.street, width: plan.depth, height: 200 } : plan.note && {
        // 붉은 선이 끝나는 자리 바로 위에 날짜를 놓아 선이 밑줄이 되게 한다.
        ...plan.note,
        x: Math.max(plan.note.x, last?.x ?? 0),
        height: Math.min(plan.note.depth, (last?.y ?? Infinity) - plan.note.y - 14),
      }
  return (
    <div className={cn('relative', className)} style={{ aspectRatio: `${view.box.width} / ${view.box.height}` }}>
      <svg viewBox={view.viewBox} aria-hidden="true" className="absolute inset-0 size-full">
        <Walls plan={plan} rooms={rooms} view={view} />
        <Wordmark name={name} from={Math.max(plan.door.from + 30, (plan.walk[0]?.y ?? 0) + 60)} to={plan.door.to - 30} view={view} />
        <path d={`M${walk.map((point) => point.join(' ')).join('L')}`} pathLength={1} fill="none" stroke="var(--pencil)" strokeWidth={upright ? 5 : 3.5} strokeLinejoin="round" className="walk" />
      </svg>
      {rooms.map((room, index) => {
        const image = upright ? room.mobileWindow : room.window
        const frame = fit(view.rect(windowArea(plan, room.place)), image.width / image.height)
        return (
          <Link key={room.id} href={`/rooms#${room.slug}`} style={view.place(frame)} className={cn('group absolute block', focusRing)}>
            <Photo image={image} alt={`비어 있는 ${room.name}`} sizes={upright ? '80vw' : `${Math.round((frame.width / view.box.width) * 100)}vw`} eager={index < 2} className="size-full" />
            <span className="absolute left-0 bg-background px-1.5 py-0.5 text-caption leading-tight whitespace-nowrap max-xl:top-0 xl:bottom-full xl:mb-1 xl:px-0">
              <strong className="font-semibold underline-offset-4 group-hover:underline">{room.name}</strong>
              <span className="ml-2 max-md:hidden md:max-xl:ml-0 md:max-xl:block">하루 {won(fromPrice(room))}부터<span className="max-xl:hidden"> · </span><span className="max-xl:block">최소 {room.minDays}일</span></span>
            </span>
          </Link>
        )
      })}
      {note ? <Nearest venue={venue} rooms={rooms} upright={upright} style={view.place(note)} /> : null}
    </div>
  )
}

/** 사진의 비율 그대로 자리 안에 가장 크게 넣고 아래쪽에 붙인다. */
function fit(area: { x: number; y: number; width: number; height: number }, ratio: number) {
  const width = Math.min(area.width, area.height * ratio)
  const height = width / ratio
  return { x: area.x + (area.width - width) / 2, y: area.y + area.height - height, width, height }
}

/** 문 자리에 꼭 맞게 놓는 이름. 글자 수가 달라도 붉은 선이 들어오는 틈만 남기고 문을 채운다. */
function Wordmark({ name, from, to, view }: { name: string; from: number; to: number; view: ReturnType<typeof planView> }) {
  const length = to - from
  const [x, y] = view.point(0, to)
  const size = Math.min(290, (length / Math.max(4, name.length)) * 1.6)
  return (
    <text
      transform={view.upright ? `translate(${x} ${y + size * 0.34})` : `translate(${x + size * 0.34} ${y}) rotate(-90)`}
      textLength={length}
      fontSize={size}
      fill="var(--ink)"
      className="draft"
    >
      {name}
    </text>
  )
}

/** 가장 가까운 빈 날 하나만 크게 적는다. */
function Nearest({ venue, rooms, upright, style }: { venue: Venue; rooms: Room[]; upright: boolean; style: React.CSSProperties }) {
  const { calendar } = useRents()
  const found = calendar ? nearestRoom(venue, calendar, rooms) : null
  if (!found || !calendar) return null
  const price = dayOn(calendar.rooms[found.room.id], found.day)?.price
  return (
    <Link
      href={`/reserve?room=${found.room.slug}&from=${found.day}`}
      style={style}
      aria-label={`${found.room.name}, ${dayLabel(found.day)} 행사 시작 가능. 대관 가능일·요금 보기`}
      className={cn('rise absolute flex', upright ? 'items-end gap-3' : 'flex-col justify-end', focusRing)}
    >
      <span className={cn('draft tracking-[-0.02em]', upright ? 'text-[15.5vw] leading-[0.8]' : 'text-[5vw] leading-[0.95] min-[1720px]:text-[5.3rem]')}><DraftDay day={found.day} /></span>
      <span className="text-caption leading-snug lg:text-label">
        {found.room.name} 첫 행사 가능일
        {upright && price !== undefined ? <span className="block font-medium">하루 {won(price)}</span> : null}
      </span>
      {!upright ? <span className="absolute top-full mt-4 bg-primary px-3 py-2 text-caption whitespace-nowrap text-primary-foreground lg:px-5 lg:py-3 lg:text-label">대관 가능일·요금 보기</span> : null}
    </Link>
  )
}
