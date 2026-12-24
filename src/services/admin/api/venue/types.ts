import type { QuestionInput, Venue } from '@/lib/venue'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type VenueContent = { venue: Venue; questions: EditedQuestion[] }

export interface AdminVenueAPI {
  find: () => Promise<VenueContent>
  save: (content: VenueContent) => Promise<void>
}
