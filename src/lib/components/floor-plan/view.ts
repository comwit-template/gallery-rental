import type { Place, Plan } from '@/lib/venue'

/** 벽의 두께(cm) */
export const WALL = 12

export type Frame = { x: number; y: number; width: number; height: number }
/**
 * 도면을 화면에 놓는 방법. upright 면 오른쪽으로 90도 돌려 세로로 그린다. 왼쪽 벽의 문이 맨 위로 온다.
 * 좌표는 늘 도면의 cm 로 두고 그릴 때만 바꾼다. 글자는 돌아가지 않는다.
 */
export function planView(plan: Pick<Plan, 'width' | 'depth'>, upright: boolean, pad: number | { side: number; top: number }) {
  const [width, height] = upright ? [plan.depth, plan.width] : [plan.width, plan.depth]
  const point = (x: number, y: number): [number, number] => (upright ? [plan.depth - y, x] : [x, y])
  const { side, top } = typeof pad === 'number' ? { side: pad, top: pad } : pad
  const box = { x: -side, y: -top, width: width + side * 2, height: height + side + top }
  return {
    upright,
    box,
    point,
    viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`,
    rect: ({ x, y, width: w, depth: d }: Place): Frame => (upright ? { x: plan.depth - y - d, y: x, width: d, height: w } : { x, y, width: w, height: d }),
    turn: (turn: number) => turn + (upright ? 90 : 0),
    /** 화면의 자리를 도면의 cm 로 */
    back: (x: number, y: number): [number, number] => (upright ? [y, plan.depth - x] : [x, y]),
    /** 도면 위에 겹치는 요소의 자리(%) */
    place(frame: Frame): React.CSSProperties {
      const percent = (value: number, all: number) => `${(value / all) * 100}%`
      return {
        left: percent(frame.x - box.x, box.width),
        top: percent(frame.y - box.y, box.height),
        width: percent(frame.width, box.width),
        height: percent(frame.height, box.height),
      }
    },
  }
}
export type PlanView = ReturnType<typeof planView>
