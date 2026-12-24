/**
 * Drizzle ORM Schema
 *
 * This file is loaded by both the app and drizzle-kit. Do not import
 * server-only here; repository modules remain server-only boundaries.
 *
 * 예약 뼈대는 업종을 가리지 않는다. 자원은 빌려주는 방이고, unit 이 day 면 하루로, time 이면 시각으로 예약한다.
 * 이 공간에만 있는 내용(도면, 사진, 집기)은 resources.content 와 site_settings 의 JSON 에 둔다.
 */
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export * from './plugin/auth/admin-schema'

const id = () => text('id').primaryKey()
const timestamps = () => ({
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})
/** 견본을 옮긴 줄의 이름표. 같은 견본을 두 번 넣지 않는다. */
const seedKey = () => text('seed_key').unique()

/** 공간 정보와 첫 화면처럼 한 벌만 있는 내용. content 는 `Venue` JSON. */
export const siteSettings = sqliteTable(
  'site_settings',
  { id: id(), slug: text('slug').notNull(), content: text('content').notNull(), ...timestamps() },
  (t) => [uniqueIndex('site_settings_slug_uq').on(t.slug)],
)

/** 빌려주는 대상. 이 사이트에서는 방 하나가 한 줄이다. 지우지 않고 active 로 숨긴다. */
export const resources = sqliteTable(
  'resources',
  {
    id: id(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    unit: text('unit', { enum: ['day', 'time'] }).notNull(),
    position: integer('position').notNull(),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    /** 하루 단위는 여는 날의 최소·최대 일수, 시간 단위는 최소·최대 길이(분) */
    minLength: integer('min_length').notNull().default(1),
    maxLength: integer('max_length').notNull().default(1),
    /** 소개, 사진, 도면의 자리처럼 업종마다 다른 내용 */
    content: text('content').notNull(),
    seedKey: seedKey(),
    ...timestamps(),
  },
  (t) => [uniqueIndex('resources_slug_uq').on(t.slug), index('resources_position_idx').on(t.active, t.position, t.id)],
)

/** 방마다의 하루 요금과 빌려주는 요일. day 가 '0'~'6' 이면 요일, '2026-12-31' 이면 그날만의 값이고 날짜가 먼저다. */
export const resourceRates = sqliteTable(
  'resource_rates',
  {
    resourceId: text('resource_id').notNull().references(() => resources.id),
    day: text('day').notNull(),
    open: integer('open', { mode: 'boolean' }).notNull().default(true),
    price: integer('price').notNull(),
  },
  (t) => [primaryKey({ columns: [t.resourceId, t.day] })],
)

/** 주인이 막은 날. 하루에 한 줄씩 둔다. */
export const resourceBlocks = sqliteTable(
  'resource_blocks',
  {
    id: id(),
    resourceId: text('resource_id').notNull().references(() => resources.id),
    startsAt: text('starts_at').notNull(),
    endsAt: text('ends_at').notNull(),
    reason: text('reason').notNull().default(''),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('resource_blocks_start_idx').on(t.resourceId, t.startsAt)],
)

/**
 * 예약. 하루 단위에서 starts_at 은 설치 첫날, ends_at 은 철수 마지막 날의 다음 날이다.
 * 여는 날은 starts_at + setup_days 부터 ends_at - teardown_days 앞까지다.
 * 방 여럿을 한 번에 빌리므로 resource_ids 에 모두 적는다. 겹침은 방마다의 resource_slots 가 막는다.
 */
export const bookings = sqliteTable(
  'bookings',
  {
    id: id(),
    code: text('code').notNull(),
    /** 빌린 방들. string[] */
    resourceIds: text('resource_ids').notNull(),
    /** 신청할 때의 방 이름. 나중에 이름이 바뀌어도 그때 이름을 보여 준다. */
    resourceNames: text('resource_names').notNull(),
    startsAt: text('starts_at').notNull(),
    endsAt: text('ends_at').notNull(),
    setupDays: integer('setup_days').notNull().default(0),
    teardownDays: integer('teardown_days').notNull().default(0),
    /** 도면에 놓은 집기. [{ piece, x, y, turn }] */
    layout: text('layout').notNull().default('[]'),
    status: text('status', { enum: ['requested', 'confirmed', 'cancelled', 'done'] }).notNull(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    memo: text('memo').notNull().default(''),
    /** 그때 물은 질문과 답. [{ label, value }] */
    answers: text('answers').notNull().default('[]'),
    /** 그때의 값 내역. [{ label, detail, amount }] */
    lines: text('lines').notNull(),
    total: integer('total').notNull(),
    /** 주인만 보는 메모 */
    note: text('note').notNull().default(''),
    consentedAt: integer('consented_at', { mode: 'timestamp_ms' }).notNull(),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('bookings_code_uq').on(t.code),
    index('bookings_status_idx').on(t.status, t.startsAt, t.id),
    index('bookings_start_idx').on(t.startsAt, t.id),
    index('bookings_created_idx').on(t.createdAt),
    index('bookings_phone_idx').on(t.phone, t.createdAt),
  ],
)

/**
 * 이미 찬 칸. 예약이나 막은 날이 생길 때 같은 묶음으로 함께 넣는다.
 * (자원, 칸)이 기본 키라서 두 요청이 동시에 들어와도 하나만 저장된다. 이 표가 겹침을 막는 마지막 문이다.
 */
export const resourceSlots = sqliteTable(
  'resource_slots',
  {
    resourceId: text('resource_id').notNull().references(() => resources.id),
    slot: text('slot').notNull(),
    bookingId: text('booking_id').references(() => bookings.id),
    blockId: text('block_id').references(() => resourceBlocks.id),
  },
  (t) => [
    primaryKey({ columns: [t.resourceId, t.slot] }),
    index('resource_slots_booking_idx').on(t.bookingId),
    index('resource_slots_block_idx').on(t.blockId),
  ],
)

/** 신청할 때 더 묻는 것 */
export const bookingQuestions = sqliteTable('booking_questions', {
  id: id(),
  label: text('label').notNull(),
  kind: text('kind', { enum: ['choice', 'text'] }).notNull(),
  options: text('options').notNull().default('[]'),
  required: integer('required', { mode: 'boolean' }).notNull().default(false),
  position: integer('position').notNull(),
  /** 관리자에서 지운 것. 견본을 다시 옮겨도 되살아나지 않게 줄은 남긴다. */
  deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  seedKey: seedKey(),
  ...timestamps(),
})
