import type { VenueView } from '@/lib/venue'

export interface VenueAPI {
  /** 공간 정보, 방, 신청할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<VenueView>
}
