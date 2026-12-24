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
  hero: { title: '비어 있어서 무엇이든 되는 방', text: '전시와 팝업스토어에 하루 단위로 빌려드리는 1층 공간이에요.' },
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
        text: '긴 벽에 그림을 걸고, 가벽을 세워 벽을 늘려요. 레일에 조명을 옮겨 달 수 있어요.',
        image: inUse('show'),
        layout: [put('wall', 760, 560, 90), put('wall', 1080, 620), put('plinth', 960, 450), put('plinth', 1200, 450), put('plinth', 1400, 640), put('case', 1160, 840)],
      },
      {
        name: '팝업',
        text: '행거와 긴 테이블이면 하루 만에 가게가 돼요. 길에서 앞방을 지나 큰방까지 한눈에 보여요.',
        image: inUse('popup'),
        layout: [put('rail', 1000, 120), put('rail', 1180, 120), put('mirror', 1290, 420), put('table', 1240, 660, 90), put('stage', 900, 700), put('rail', 670, 640, 90)],
      },
      {
        name: '촬영',
        text: '빈 벽과 회색 바닥 앞에 물건 하나만 놓아 보세요. 하루만 빌려도 돼요.',
        image: inUse('shoot'),
        layout: [put('stage', 1080, 220), put('table', 760, 760), put('chair', 1320, 700), put('mirror', 1450, 480, 90)],
      },
      {
        name: '발표',
        text: '의자를 줄지어 놓고 뒷벽을 화면으로 써요. 앞방은 손님을 맞는 자리로 남겨 두세요.',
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
    piece('plinth', '좌대', 'box', [40, 40, 100], 5000, 12, '작은 것을 눈높이에'),
    piece('rail', '행거', 'rail', [150, 50, 150], 10000, 8, '검은 철 행거'),
    piece('table', '긴 테이블', 'table', [240, 80, 74], 15000, 4, '자작나무 상판'),
    piece('chair', '접이식 의자', 'chair', [45, 50, 80], 1000, 40, '나무 등받이'),
    piece('stage', '낮은 단', 'box', [120, 120, 20], 10000, 6, '붙여서 넓힐 수 있어요'),
    piece('mirror', '전신 거울', 'mirror', [60, 45, 170], 5000, 3, '기대어 세우는 거울'),
    piece('case', '유리 진열장', 'table', [120, 60, 95], 20000, 3, '잠금 없는 유리 덮개'),
  ],
  priceNote: '부가세를 넣은 값이에요. 전기와 수도, 냉난방이 들어 있어요.',
  refunds: [
    { when: '설치일 30일 전까지', back: '전액' },
    { when: '설치일 14일 전까지', back: '절반' },
    { when: '그 뒤', back: '돌려드리지 못해요' },
  ],
  closures: [
    { day: '2027-02-06', name: '설날' },
    { day: '2027-02-07', name: '설날' },
    { day: '2027-02-08', name: '설날' },
  ],
  booking: { setupPercent: 50, teardownPercent: 50, maxSetup: 3, maxTeardown: 2, lead: 3, months: 4 },
  guides: [
    { title: '벽', text: '못과 나사를 써도 돼요. 나가실 때 구멍을 메우고 같은 흰색으로 칠해 주세요. 페인트는 창고에 있어요.' },
    { title: '짐', text: '앞방의 접이문이 활짝 열려서 큰 짐도 바로 들어와요. 뒷문 앞에 차를 잠시 세울 수 있어요.' },
    { title: '소리', text: '위층에 이웃이 있어 저녁 9시부터는 음악과 공구를 쓸 수 없어요.' },
    { title: '음식', text: '음료와 간단한 다과는 괜찮아요. 불을 쓰는 조리는 할 수 없어요.' },
    { title: '철수', text: '마지막 날 저녁 8시까지 처음처럼 비워 주세요. 쓰레기는 함께 가져가 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 빈터로 24, 1층 (견본 주소)',
    mapUrl: '',
    day: wide('street-day'),
    night: wide('street-night'),
    guides: [
      { title: '걸어서', text: '큰길에서 빈터로로 들어와 두 번째 골목이에요. 1층 전체가 유리라 멀리서도 보여요.' },
      { title: '차로', text: '건물에 주차장이 없어요. 걸어서 3분 거리의 공영 주차장을 이용해 주세요.' },
      { title: '짐을 실은 차', text: '설치하는 날과 철수하는 날에는 뒷문 앞에 한 대를 세울 수 있어요. 오시는 시각을 미리 알려 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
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
    text: '접이문을 다 열면 길이 방 안까지 들어와요. 지나가던 사람이 먼저 보는 자리라 작은 팝업이나 입구로 써요.',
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
    text: '가장 넓은 방이에요. 뒷벽에는 문도 창도 없어서 큰 그림을 걸거나 화면으로 쓰기 좋아요. 기둥은 옮길 수 없어요.',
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
    text: '창이 없고 천장에서만 빛이 내려와요. 영상 작업이나 작품 하나를 오래 보게 하는 자리로 어울려요.',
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
  { id: 'use', label: '무엇으로 쓰세요?', kind: 'choice', options: ['전시', '팝업', '촬영', '발표', '다른 일'], required: true },
  { id: 'truck', label: '짐을 실은 차가 오나요?', kind: 'choice', options: ['승용차', '1톤 트럭', '더 큰 차', '아니요'], required: false },
]
