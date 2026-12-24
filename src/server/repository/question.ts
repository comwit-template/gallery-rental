import 'server-only'
import { and, asc, eq, isNull, notInArray } from 'drizzle-orm'
import type { Question, QuestionInput } from '@/lib/venue'
import { getDb } from '@/server/db'
import { bookingQuestions } from '@/server/db/schema'
import { uuid } from './id'

export async function findAll(): Promise<Question[]> {
  const db = await getDb()
  const rows = await db
    .select()
    .from(bookingQuestions)
    .where(isNull(bookingQuestions.deletedAt))
    .orderBy(asc(bookingQuestions.position), asc(bookingQuestions.id))
  return rows.map(({ id, label, kind, options, required }) => ({
    id,
    label,
    kind,
    required,
    options: JSON.parse(options) as string[],
  }))
}

/** 견본 질문을 넣는다. 이미 있거나 관리자가 지운 것이면 false. */
export async function seed(key: string, position: number, { options, ...input }: QuestionInput): Promise<boolean> {
  const db = await getDb()
  const now = new Date()
  const rows = await db
    .insert(bookingQuestions)
    .values({ ...input, options: JSON.stringify(options), id: uuid(), position, seedKey: key, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: bookingQuestions.seedKey })
    .returning({ id: bookingQuestions.id })
  return rows.length > 0
}

/** 관리자가 고친 질문 목록으로 맞춘다. 빠진 질문은 지운 것으로 표시한다. */
export async function saveAll(questions: (QuestionInput & { id: string | null })[]): Promise<void> {
  const db = await getDb()
  const now = new Date()
  const known = new Set((await findAll()).map(({ id }) => id))
  const kept = questions.map(({ id, ...question }) => ({ ...question, id: id && known.has(id) ? id : null }))
  const ids = kept.flatMap(({ id }) => (id ? [id] : []))
  await db.batch([
    db
      .update(bookingQuestions)
      .set({ deletedAt: now })
      .where(and(isNull(bookingQuestions.deletedAt), ids.length ? notInArray(bookingQuestions.id, ids) : undefined)),
    ...kept.map(({ id, options, ...input }, index) => {
      const values = { ...input, options: JSON.stringify(options), position: index + 1, updatedAt: now }
      return id
        ? db.update(bookingQuestions).set(values).where(eq(bookingQuestions.id, id))
        : db.insert(bookingQuestions).values({ ...values, id: uuid(), createdAt: now })
    }),
  ])
}
