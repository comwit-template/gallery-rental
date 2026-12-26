import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-venue`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const won = (name: string) => z.number(`${name}을 숫자로 적어 주세요.`).int(`${name}은 원 단위로 적어 주세요.`).min(0).max(100_000_000, `${name}이 너무 커요.`)
const itemId = z.string().regex(/^[a-z0-9-]{1,40}$/i, '집기 id 는 영문과 숫자로 적어 주세요.')
/** 도면 위의 길이와 자리. 모두 cm 이고 왼쪽 위가 0, 0 이다. */
const cm = z.number('숫자로 적어 주세요.').int('cm 단위의 정수로 적어 주세요.').min(0, '0보다 작을 수 없어요.').max(10_000, '100m를 넘을 수 없어요.')
const size = cm.min(5, '5cm보다 크게 적어 주세요.')

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 도면에 그리는 모양 */
export const SHAPES = { wall: '벽', box: '상자', rail: '행거', table: '테이블', chair: '의자', mirror: '거울' } as const
/** 요금을 세는 방법. rent 는 빌리는 동안 한 번, day 는 여는 날마다 */
export const PER = { rent: '대관 1회 기준', day: '행사 1일 기준' } as const

/** 빌려주는 집기 하나. 크기는 도면에 그대로 그린다. */
export const pieceSchema = z.object({
  id: itemId,
  name: text(20, '집기 이름'),
  text: optional(60),
  shape: z.enum(['wall', 'box', 'rail', 'table', 'chair', 'mirror']),
  /** 위에서 본 가로와 세로, 그리고 높이(cm) */
  width: size.max(1000, '10m까지 정할 수 있어요.'),
  depth: size.max(1000, '10m까지 정할 수 있어요.'),
  height: size.max(1000, '10m까지 정할 수 있어요.'),
  price: won('집기 요금'),
  per: z.enum(['rent', 'day']),
  /** 가지고 있는 개수. 날짜가 겹치는 다른 신청이 쓰는 만큼 빼고 빌려준다. */
  count: z.number().int().min(1, '한 개부터 정할 수 있어요.').max(200, '이백 개까지 정할 수 있어요.'),
  /** 정사각형 1:1 */
  image: imageSchema,
})

/** 도면에 놓은 집기 하나. x, y 는 집기의 가운데(cm), turn 은 돌린 각도 */
export const placedSchema = z.object({ piece: itemId, x: cm, y: cm, turn: z.number().int().min(0).max(315).multipleOf(45) })
export const layoutSchema = z.array(placedSchema).max(80, '집기는 여든 개까지 놓을 수 있어요.')

/** 벽을 뚫은 곳. gap 은 문 없이 뚫린 곳, glass 는 유리창, door 는 여닫는 문 */
export const OPENING = { gap: '뚫린 곳', glass: '유리창', door: '문' } as const
const openingSchema = z.object({
  kind: z.enum(['gap', 'glass', 'door']),
  /** across 는 가로 벽, down 은 세로 벽 */
  way: z.enum(['across', 'down']),
  x: cm,
  y: cm,
  length: size,
})

/**
 * 1층 도면. 길 쪽 벽이 늘 왼쪽이고, 그 벽에 난 문 자리에 이름을 세로로 놓는다.
 * 휴대폰에서는 같은 도면을 오른쪽으로 90도 돌려 그린다. 방의 자리는 방마다 적는다.
 */
export const planSchema = z.object({
  width: size,
  depth: size,
  /** 길 쪽 벽에서 이름이 들어가는 문의 위 끝과 아래 끝 */
  door: z.object({ from: cm, to: cm }).refine(({ from, to }) => to - from >= 200, '문은 2m보다 넓게 적어 주세요.'),
  openings: z.array(openingSchema).max(30),
  columns: z.array(z.object({ x: cm, y: cm, size: size.max(300) })).max(30),
  /** 방이 없는 빈 구석. 첫 화면에서는 빈 날짜를, 놓아 보기에서는 단추를 둔다. 없으면 null 이고 도면 아래에 나온다. */
  note: z.object({ x: cm, y: cm, width: size, depth: size }).nullable(),
  /** 문에서 시작해 빈 날짜까지 가는 붉은 선 */
  walk: z.array(z.object({ x: cm, y: cm })).max(12),
})

/** 공간 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const venueSchema = z
  .object({
    /** 도면의 문 자리에 놓는 영어 이름. 로고 글자다. */
    name: text(12, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    hero: z.object({ title: text(40, '첫 화면 글'), text: optional(120) }),
    plan: planSchema,
    /** 같은 방을 쓰는 방법. 사진은 모두 같은 자리에서 찍은 4:5 */
    uses: z.object({
      empty: imageSchema,
      items: z
        .array(z.object({ name: text(12, '이름'), text: text(160, '글'), image: imageSchema, layout: layoutSchema }))
        .max(8, '여덟 가지까지 넣을 수 있어요.'),
    }),
    pieces: z.array(pieceSchema).max(30, '집기는 서른 가지까지 넣을 수 있어요.'),
    /** 요금 아래에 적는 한 줄. 부가세를 넣은 값인지 적는다. */
    priceNote: optional(120),
    refunds: z.array(z.object({ when: text(30, '취소하는 때'), back: text(30, '돌려주는 돈') })).max(8),
    closures: z
      .array(
        z.object({
          day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-07 처럼 적어 주세요.'),
          name: text(20, '쉬는 까닭'),
        }),
      )
      .max(80),
    booking: z.object({
      /** 설치일과 철수일에 받는 돈. 하루 요금의 몇 % 인지 적는다. */
      setupPercent: z.number().int().min(0).max(100, '100%까지 정할 수 있어요.'),
      teardownPercent: z.number().int().min(0).max(100, '100%까지 정할 수 있어요.'),
      maxSetup: z.number().int().min(0).max(14, '14일까지 정할 수 있어요.'),
      maxTeardown: z.number().int().min(0).max(14, '14일까지 정할 수 있어요.'),
      /** 며칠 뒤부터 설치를 시작할 수 있는지 */
      lead: z.number().int().min(0).max(90, '90일까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(12, '열두 달까지 정할 수 있어요.'),
    }),
    guides: guides(8),
    location: z.object({ address: text(100, '주소'), mapUrl: link, day: imageSchema, night: imageSchema, guides: guides(6) }),
    contact: z.object({ phone: text(20, '전화'), email: optional(80), owner: optional(20), businessNumber: optional(20) }),
  })
  .superRefine(({ pieces, plan }, context) => {
    if (new Set(pieces.map(({ id }) => id)).size !== pieces.length) context.addIssue({ code: 'custom', path: ['pieces'], message: '같은 집기가 두 번 들어 있어요.' })
    if (plan.door.to > plan.depth) context.addIssue({ code: 'custom', path: ['plan'], message: '문이 도면 밖으로 나갔어요.' })
  })

const weekRates = z
  .array(z.object({ day: z.string().regex(/^[0-6]$/), open: z.boolean(), price: won('하루 요금') }))
  .length(7, '요일마다 요금을 정해 주세요.')
  .refine((rates) => rates.every((rate, index) => rate.day === String(index)), '요일마다 요금을 정해 주세요.')
  .refine((rates) => rates.some((rate) => rate.open), '빌려주는 요일이 하루는 있어야 해요.')
  .refine((rates) => rates.every((rate) => !rate.open || rate.price > 0), '빌려주는 요일에는 요금을 적어 주세요.')

/** 방 하나. 요금과 최소 일수는 표의 칸으로, 소개와 사진과 도면의 자리는 JSON 으로 저장한다. */
export const roomSchema = z
  .object({
    name: text(12, '이름'),
    line: text(60, '한 줄 소개'),
    text: text(300, '소개'),
    /** 도면에서 방의 왼쪽 위 자리와 크기(cm) */
    place: z.object({ x: cm, y: cm, width: size, depth: size }),
    /** 도면 안에 창처럼 넣는 사진. 가로 도면과 세로 도면(휴대폰)에서 방의 모양이 다르다. */
    window: imageSchema,
    mobileWindow: imageSchema,
    /** 공간 화면의 사진. 가로 3:2 */
    photos: z.array(imageSchema).min(1, '사진을 한 장 넘게 넣어 주세요.').max(12, '사진은 열두 장까지 넣을 수 있어요.'),
    /** 면적, 천장 높이, 하중, 전기 용량. 잰 값만 적는다. */
    specs: z.array(z.object({ name: text(20, '이름'), value: text(40, '값') })).max(10),
    minDays: z.number().int().min(1, '하루부터 정할 수 있어요.').max(60),
    maxDays: z.number().int().min(1).max(180, '180일까지 정할 수 있어요.'),
    /** 일요일부터 토요일까지 하루 요금 */
    rates: weekRates,
    active: z.boolean(),
  })
  .refine((room) => room.maxDays >= room.minDays, { path: ['maxDays'], error: '최대 일수는 최소 일수보다 짧을 수 없어요.' })

/** 신청할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '이용 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')
const day = z.string().refine(isDay, '날짜를 골라 주세요.')

export const bookingSchema = z.object({
  roomIds: z
    .array(z.string().min(1).max(60))
    .min(1, '방을 골라 주세요.')
    .max(20)
    .refine((ids) => new Set(ids).size === ids.length, '같은 방을 두 번 골랐어요.'),
  /** 여는 첫날과 마지막 날. 설치일과 철수일은 넣지 않는다. */
  from: day,
  to: day,
  setup: z.number().int().min(0).max(14),
  teardown: z.number().int().min(0).max(14),
  layout: layoutSchema,
  /** 고객이 본 총액. 그 사이 요금이 바뀌었으면 받지 않고 다시 보여 준다. */
  total: z.number().int().min(0),
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
