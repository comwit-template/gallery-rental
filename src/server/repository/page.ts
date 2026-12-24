import 'server-only'
import type { Pageable, PageRequest } from './types'

export function toPage<T>(items: T[], total: number, { page, limit }: PageRequest): Pageable<T> {
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

/** 검색어를 LIKE 무늬로 바꾼다. 무늬 글자(%, _)는 찾는 말에서 뺀다. */
export function contains(search: string | undefined): string | null {
  const word = search?.replaceAll(/[%_\\]/g, '').trim()
  return word ? `%${word}%` : null
}
