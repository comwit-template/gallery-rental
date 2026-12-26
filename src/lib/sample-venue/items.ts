import type { ImageAsset } from '@/lib/image'
import type { Piece, Placed, QuestionInput, RoomInput, Venue } from '@/lib/venue'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/venue/${name}.webp`, width, height, thumb: `/venue/${name}-s.webp` })
const wide = (name: string) => photo(name, 1536, 1024)
const inUse = (name: string) => photo(`use-${name}`, 1120, 1400)

const piece = (id: string, name: string, shape: Piece['shape'], [width, depth, height]: [number, number, number], price: number, count: number, text: string): Piece => ({
  id, name, shape, width, depth, height, price, count, text, per: 'rent', image: photo(`piece-${id}`, 640, 640),
})
const put = (piece: string, x: number, y: number, turn = 0): Placed => ({ piece, x, y, turn })

export const venue: Venue = {
  name: 'VACANT',
  koreanName: '베이컨트',
  hero: { title: '전시·팝업을 위한 1층 대관', text: '전시와 팝업에 맞춘 집기 배치' },
  plan: {
    width: 2040,
    depth: 1040,
    door: { from: 60, to: 980 },
    openings: [
      { kind: 'gap', way: 'down', x: 620, y: 110, length: 260 },
      { kind: 'gap', way: 'down', x: 1540, y: 140, length: 190 },
      { kind: 'door', way: 'across', x: 1925, y: 700, length: 100 },
    ],
    columns: [
      { x: 880, y: 340, size: 44 },
      { x: 1280, y: 340, size: 44 },
    ],
    note: { x: 1540, y: 700, width: 500, depth: 340 },
    walk: [
      { x: 0, y: 190 },
      { x: 1975, y: 190 },
      { x: 1975, y: 950 },
      { x: 1590, y: 950 },
    ],
  },
  uses: {
    empty: inUse('empty'),
    items: [
      {
        name: '전시',
        text: '작품이 많으면 가벽으로 전시 면을 늘리고, 작품 위치에 맞춰 레일 조명을 옮길 수 있습니다.',
        image: inUse('show'),
        layout: [put('wall', 760, 560, 90), put('wall', 1080, 620), put('plinth', 960, 450), put('plinth', 1200, 450), put('plinth', 1400, 640), put('case', 1160, 840)],
      },
      {
        name: '팝업',
        text: '길에서 앞방 너머 큰방까지 보입니다. 행거 옆에 전신 거울을 두고 긴 테이블에 상품을 진열할 수 있습니다.',
        image: inUse('popup'),
        layout: [put('rail', 1000, 120), put('rail', 1180, 120), put('mirror', 1290, 420), put('table', 1240, 660, 90), put('stage', 900, 700), put('rail', 670, 640, 90)],
      },
      {
        name: '촬영',
        text: '제품 크기에 맞춰 낮은 단을 이어 붙이고, 긴 테이블을 소품 준비대로 활용할 수 있습니다.',
        image: inUse('shoot'),
        layout: [put('stage', 1080, 220), put('table', 760, 760), put('chair', 1320, 700), put('mirror', 1450, 480, 90)],
      },
      {
        name: '발표',
        text: '큰방 뒷벽에 발표 자료를 투사하고, 앞방을 함께 빌리면 접수 공간으로 쓸 수 있습니다.',
        image: inUse('talk'),
        layout: [
          ...[480, 570, 660, 750, 840].flatMap((y) => [900, 960, 1020, 1140, 1200, 1260].map((x) => put('chair', x, y))),
          put('plinth', 940, 220),
        ],
      },
    ],
  },
  pieces: [
    piece('wall', '가벽', 'wall', [240, 20, 240], 30000, 8, '흰 페인트로 칠한 이동 벽'),
    piece('plinth', '좌대', 'box', [40, 40, 100], 5000, 12, '소형 작품 전시용'),
    piece('rail', '행거', 'rail', [150, 50, 150], 10000, 8, '검은 철 행거'),
    piece('table', '긴 테이블', 'table', [240, 80, 74], 15000, 4, '자작나무 상판'),
    piece('chair', '접이식 의자', 'chair', [45, 50, 80], 1000, 40, '나무 등받이'),
    piece('stage', '낮은 단', 'box', [120, 120, 20], 10000, 6, '여러 개를 이어서 사용'),
    piece('mirror', '전신 거울', 'mirror', [60, 45, 170], 5000, 3, '기대어 세우는 거울'),
    piece('case', '유리 진열장', 'table', [120, 60, 95], 20000, 3, '잠금 없는 유리 덮개'),
  ],
  priceNote: '대관료에는 부가세와 전기·수도·냉난방비가 포함됩니다.',
  refunds: [
    { when: '설치일 30일 전까지', back: '전액 환불' },
    { when: '설치일 29~14일 전', back: '50% 환불' },
    { when: '설치일 13일 전부터', back: '환불 불가' },
  ],
  closures: [
    { day: '2027-02-06', name: '설날' },
    { day: '2027-02-07', name: '설날' },
    { day: '2027-02-08', name: '설날' },
  ],
  booking: { setupPercent: 50, teardownPercent: 50, maxSetup: 3, maxTeardown: 2, lead: 3, months: 4 },
  guides: [
    { title: '벽', text: '못과 나사를 사용할 수 있습니다. 철수할 때 구멍을 메우고 창고에 있는 흰색 페인트로 칠해 주세요.' },
    { title: '짐', text: '큰 짐은 앞방 접이문을 열고 들일 수 있습니다. 설치·철수일에는 뒷문 앞에 잠시 정차할 수 있습니다.' },
    { title: '소리', text: '위층 이웃을 위해 오후 9시부터는 음악을 틀거나 공구를 사용할 수 없습니다.' },
    { title: '음식', text: '음료와 간단한 다과는 허용합니다. 불을 쓰는 조리는 금지합니다.' },
    { title: '철수', text: '대관 마지막 날 오후 8시까지 공간을 원상 복구하고 쓰레기를 모두 가져가 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 빈터로 24, 1층',
    mapUrl: '',
    day: wide('street-day'),
    night: wide('street-night'),
    guides: [
      { title: '걸어서', text: '큰길에서 빈터로로 들어와 두 번째 골목의 유리 외벽 건물 1층입니다.' },
      { title: '차로', text: '건물에 주차장이 없습니다. 공영 주차장에서 걸어서 3분 거리입니다.' },
      { title: '짐을 실은 차', text: '설치·철수일에는 뒷문 앞에 한 대만 잠시 정차할 수 있습니다. 도착 시각을 미리 알려 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

/** 월~목, 금, 토·일 하루 요금 */
const week = (weekdays: number, friday: number, weekend: number): RoomInput['rates'] =>
  [weekend, weekdays, weekdays, weekdays, weekdays, friday, weekend].map((price, day) => ({ day: String(day), open: true, price }))
/** 잰 값을 받기 전까지 비워 두는 자리. 어림으로 채우지 않는다. */
const specs = [
  { name: '면적', value: '○○㎡' },
  { name: '천장 높이', value: '○.○m' },
  { name: '바닥 하중', value: '1㎡에 ○○○kg' },
  { name: '전기 용량', value: '○○kW' },
]

/** 방. slug 는 주소에 쓴다. 첫 번째 방이 길에서 가장 가깝다. */
export const rooms: (RoomInput & { slug: string })[] = [
  {
    slug: 'front',
    name: '앞방',
    line: '길과 맞닿은 유리문 안쪽',
    text: '거리에서 바로 들어오는 방입니다. 소규모 팝업이나 큰방 행사의 접수 공간으로 쓰기 좋습니다.',
    place: { x: 0, y: 0, width: 620, depth: 1040 },
    window: photo('front-tall', 1024, 1536),
    mobileWindow: wide('front'),
    photos: [wide('front')],
    specs,
    minDays: 1,
    maxDays: 30,
    rates: week(180000, 220000, 260000),
    active: true,
  },
  {
    slug: 'main',
    name: '큰방',
    line: '기둥 두 개와 긴 벽',
    text: '세 방 중 가장 넓습니다. 문과 창이 없는 뒷벽에 대형 작품을 걸거나 영상을 투사할 수 있습니다. 기둥 두 개는 고정입니다.',
    place: { x: 620, y: 0, width: 920, depth: 1040 },
    window: wide('main'),
    mobileWindow: inUse('empty'),
    photos: [wide('main')],
    specs,
    minDays: 3,
    maxDays: 60,
    rates: week(320000, 380000, 440000),
    active: true,
  },
  {
    slug: 'back',
    name: '뒷방',
    line: '천창 하나뿐인 조용한 방',
    text: '옆 창 없이 천창으로만 빛이 들어옵니다. 영상 작업이나 단일 작품 전시에 적합합니다.',
    place: { x: 1540, y: 0, width: 500, depth: 700 },
    window: photo('back', 1200, 1200),
    mobileWindow: photo('back', 1200, 1200),
    photos: [wide('back-wide')],
    specs,
    minDays: 1,
    maxDays: 30,
    rates: week(120000, 140000, 160000),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'use', label: '이용 목적', kind: 'choice', options: ['전시', '팝업', '촬영', '발표', '기타'], required: true },
  { id: 'truck', label: '짐 운반 차량', kind: 'choice', options: ['승용차', '1톤 트럭', '더 큰 차', '없음'], required: false },
]
