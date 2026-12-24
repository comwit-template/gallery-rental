import type { Piece, Place, Placed, Plan, Room } from './types'

/** 도면 위의 계산. 길이는 모두 cm 이고, 화면의 크기와 방향은 모른다. */
type Box = { x: number; y: number; width: number; depth: number; turn: number }
type Sized = Pick<Piece, 'width' | 'depth'>

const rad = (turn: number) => (turn * Math.PI) / 180

/** 돌린 집기가 차지하는 가로와 세로 */
export function spread({ width, depth }: Sized, turn: number): { width: number; depth: number } {
  const [cos, sin] = [Math.abs(Math.cos(rad(turn))), Math.abs(Math.sin(rad(turn)))]
  // 90도에서 생기는 아주 작은 소수를 없앤다.
  const round = (value: number) => Math.round(value * 100) / 100
  return { width: round(width * cos + depth * sin), depth: round(width * sin + depth * cos) }
}

export const roomAt = <T extends Pick<Room, 'place'>>(rooms: T[], x: number, y: number): T | undefined =>
  rooms.find(({ place }) => x >= place.x && x <= place.x + place.width && y >= place.y && y <= place.y + place.depth)

const away = ({ place }: Pick<Room, 'place'>, x: number, y: number) =>
  Math.hypot(Math.max(place.x - x, 0, x - place.x - place.width), Math.max(place.y - y, 0, y - place.y - place.depth))

const between = (value: number, low: number, high: number) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value)))

/** 집기를 고른 방 안에 넣는다. 벽 밖으로 끌면 가장 가까운 방의 벽에 붙는다. 5cm 눈금에 맞춘다. */
export function keepInside(rooms: Pick<Room, 'place'>[], piece: Sized, placed: Placed): Placed {
  const room = roomAt(rooms, placed.x, placed.y) ?? [...rooms].sort((a, b) => away(a, placed.x, placed.y) - away(b, placed.x, placed.y))[0]
  if (!room) return placed
  const { width, depth } = spread(piece, placed.turn)
  const { place } = room
  const snap = (value: number, low: number, high: number) => Math.round(between(Math.round(value / 5) * 5, low, high))
  return {
    ...placed,
    x: snap(placed.x, Math.ceil(place.x + width / 2), Math.floor(place.x + place.width - width / 2)),
    y: snap(placed.y, Math.ceil(place.y + depth / 2), Math.floor(place.y + place.depth - depth / 2)),
  }
}

function corners({ x, y, width, depth, turn }: Box): [number, number][] {
  const [cos, sin] = [Math.cos(rad(turn)), Math.sin(rad(turn))]
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const [dx, dy] = [(a * width) / 2, (b * depth) / 2]
    return [x + dx * cos - dy * sin, y + dx * sin + dy * cos]
  })
}

/** 돌린 네모 둘이 겹치는지. 맞닿기만 한 것은 겹치지 않은 것으로 본다. */
export function overlaps(a: Box, b: Box): boolean {
  const [first, second] = [corners(a), corners(b)]
  return [a.turn, a.turn + 90, b.turn, b.turn + 90].every((turn) => {
    const [ax, ay] = [Math.cos(rad(turn)), Math.sin(rad(turn))]
    const line = (points: [number, number][]) => points.map(([x, y]) => x * ax + y * ay)
    const [p, q] = [line(first), line(second)]
    return Math.max(...p) - Math.min(...q) > 0.01 && Math.max(...q) - Math.min(...p) > 0.01
  })
}

const boxOf = (piece: Sized, { x, y, turn }: Placed, room = 0): Box => ({ x, y, turn, width: piece.width + room, depth: piece.depth + room })

/** 기둥과 겹쳐 놓은 집기인지 */
export const hitsColumn = (plan: Plan, piece: Sized, placed: Placed): boolean =>
  plan.columns.some(({ x, y, size }) => overlaps(boxOf(piece, placed), { x, y, width: size, depth: size, turn: 0 }))

/** 새 집기를 놓을 빈자리. 다른 집기, 기둥과 30cm 넘게 떨어진 첫 자리를 찾는다. */
export function freeSpot(plan: Plan, rooms: Pick<Room, 'place'>[], pieces: Piece[], layout: Placed[], piece: Piece): Placed {
  const turn = 0
  const others = layout.flatMap((one) => {
    const item = pieces.find(({ id }) => id === one.piece)
    return item ? [boxOf(item, one)] : []
  })
  const posts = plan.columns.map(({ x, y, size }) => ({ x, y, width: size, depth: size, turn: 0 }))
  for (const { place } of [...rooms].sort((a, b) => b.place.width * b.place.depth - a.place.width * a.place.depth))
    for (let y = place.y + 60 + piece.depth / 2; y <= place.y + place.depth - 60 - piece.depth / 2; y += 40)
      for (let x = place.x + 60 + piece.width / 2; x <= place.x + place.width - 60 - piece.width / 2; x += 40) {
        const spot = keepInside(rooms, piece, { piece: piece.id, x: Math.round(x), y: Math.round(y), turn })
        if (![...others, ...posts].some((other) => overlaps(boxOf(piece, spot, 60), other))) return spot
      }
  const { place } = rooms[0]
  return keepInside(rooms, piece, { piece: piece.id, x: Math.round(place.x + place.width / 2), y: Math.round(place.y + place.depth / 2), turn })
}

/** 집기마다 몇 개 놓았는지 */
export function countPieces(layout: Placed[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const { piece } of layout) counts[piece] = (counts[piece] ?? 0) + 1
  return counts
}

/** 고른 방 밖에 있거나 지금 빌려주지 않는 집기는 뺀다. */
export const layoutIn = (rooms: Pick<Room, 'place'>[], pieces: Piece[], layout: Placed[]): Placed[] =>
  layout.filter(({ piece, x, y }) => pieces.some(({ id }) => id === piece) && roomAt(rooms, x, y))

/** 배치를 주소에 싣는 모양. 'wall.240.180.90_plinth.300.400.0' */
export const layoutParam = (layout: Placed[]): string => layout.map(({ piece, x, y, turn }) => `${piece}.${x}.${y}.${turn}`).join('_')
/** 주소는 누구나 고칠 수 있으므로 지금 빌려주는 집기를 방 안에 놓은 것만, 있는 개수만큼 남긴다. */
export function readLayout(rooms: Pick<Room, 'place'>[], pieces: Piece[], value: string | null): Placed[] {
  const counts: Record<string, number> = {}
  return (value ?? '').split('_').slice(0, 80).flatMap((part) => {
    const [id, ...rest] = part.split('.')
    const piece = pieces.find((one) => one.id === id)
    const [x, y, turn] = rest.map(Number)
    if (!piece || ![x, y, turn].every((one) => Number.isInteger(one) && one >= 0) || !roomAt(rooms, x, y)) return []
    counts[id] = (counts[id] ?? 0) + 1
    if (counts[id] > piece.count) return []
    return [keepInside(rooms, piece, { piece: id, x, y, turn: (Math.round(turn / 45) * 45) % 360 })]
  })
}

/** 방 안에서 사진이 들어갈 자리. 문의 글자, 걸어 들어가는 붉은 선, 위쪽 기둥은 비워 둔다. */
export function windowArea(plan: Plan, place: Place): Place {
  const EDGE = 60
  const [left, right, bottom] = [place.x + (place.x === 0 ? 150 : EDGE), place.x + place.width - EDGE, place.y + place.depth - EDGE]
  const middle = place.y + place.depth / 2
  const area = { left, right, top: place.y + EDGE }
  for (const { x, y, size } of plan.columns) if (roomAt([{ place }], x, y) && y < middle) area.top = Math.max(area.top, y + size / 2 + EDGE)
  plan.walk.forEach((to, index) => {
    const from = plan.walk[index - 1]
    if (!from) return
    const crosses = Math.max(from.x, to.x) > place.x && Math.min(from.x, to.x) < place.x + place.width
    if (from.y === to.y && crosses && to.y > place.y && to.y < middle) area.top = Math.max(area.top, to.y + 70)
    if (from.x === to.x && to.x > place.x + place.width / 2 && to.x < place.x + place.width && Math.min(from.y, to.y) < bottom) area.right = Math.min(area.right, to.x - 50)
  })
  return { x: area.left, y: area.top, width: Math.max(50, area.right - area.left), depth: Math.max(50, bottom - area.top) }
}
