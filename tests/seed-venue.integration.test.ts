import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))

import { sampleFiles, seedVenue } from '../scripts/seed/venue'
import { sampleBooking, sampleData, sampleVenueApi } from '@/lib/sample-venue'
import { questionRepository, resourceRepository, siteRepository } from '@/server/repository'
import { booking } from '@/services/app/api/booking'
import { venue } from '@/services/app/api/venue'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 저장소 주소와 새로 붙은 id 만 빼면 견본과 같아야 한다. */
const same = (value: unknown) =>
  JSON.parse(JSON.stringify(value), function (key, child) {
    if (key === 'id') return undefined
    return typeof child === 'string' ? child.replace(BASE, '') : child
  })

const everything = sampleData.rooms.length + sampleData.questions.length

let close: () => void
beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  close = temporary.close
})
afterEach(() => close())

it('옮긴 뒤 손님 화면의 내용이 견본과 같다', async () => {
  expect(await seedVenue(uploads)).toEqual({ added: everything, venueKept: false })
  const [mine, theirs] = await Promise.all([venue.find(), sampleVenueApi.find()])
  expect(same(mine)).toEqual(same(theirs))
})

it('방마다 하루 요금과 쉬는 날이 견본과 같고, 견본 예약은 옮기지 않아 모든 날이 비어 있다', async () => {
  await seedVenue(uploads)
  const [mine, theirs, { rooms }] = await Promise.all([booking.calendar(), sampleBooking.calendar(), venue.find()])
  expect(mine.pieces).toEqual({})
  for (const { id, slug } of rooms) {
    expect(mine.rooms[id].map(({ day, price }) => [day, price])).toEqual(theirs.rooms[slug].map(({ day, price }) => [day, price]))
    expect(mine.rooms[id].some(({ state }) => state === 'booked')).toBe(false)
    expect(mine.rooms[id].filter(({ state }) => state === 'closed').map(({ day }) => day)).toEqual(sampleData.venue.closures.map(({ day }) => day).filter((day) => mine.rooms[id].some((one) => one.day === day)))
  }
})

it('다시 실행해도 두 번 들어가지 않고, 고치거나 지운 것을 되돌리지 않는다', async () => {
  await seedVenue(uploads)
  const { venue: content, questions } = await venue.find()
  await siteRepository.save({ ...content, koreanName: '우리 공간' })
  await questionRepository.saveAll([{ ...questions[0], label: '고친 질문' }])
  const [room] = await resourceRepository.findAll()
  const { id: _id, ...input } = room
  await resourceRepository.update(room.id, { ...input, name: '고친 이름', active: false }, [{ day: '0', open: true, price: 7000 }])

  expect(await seedVenue(uploads)).toEqual({ added: 0, venueKept: true })
  const after = await venue.find()
  expect(after.venue.koreanName).toBe('우리 공간')
  expect(after.questions.map(({ label }) => label)).toEqual(['고친 질문'])
  expect(after.rooms).toHaveLength(sampleData.rooms.length - 1)
  expect((await resourceRepository.findRates([room.id])).get(room.id)![0]).toEqual({ day: '0', open: true, price: 7000 })
})

it('사진을 다 올리지 못했으면 아무것도 넣지 않고, 다음 실행이 채운다', async () => {
  const missing = { ...uploads }
  delete missing[sampleFiles()[0]]
  await expect(seedVenue(missing)).rejects.toThrow('아직 올리지 않은')
  expect(await resourceRepository.findAll()).toEqual([])
  expect((await seedVenue(uploads)).added).toBe(everything)
})
