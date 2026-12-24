import { keptBookings, sampleBooking, sampleVenueApi } from '@/lib/sample-venue'
import { sampleSite } from '@/lib/site-mode'
import { booking } from '@/services/app/api/booking'
import { venue } from '@/services/app/api/venue'

/**
 * 견본과 실제가 갈리는 유일한 곳. 상태 모델, 메타데이터, 사이트맵이 모두 여기서 가져온다.
 * `api/*\/index.ts` 는 빌드가 통째로 바꿔 쓰므로 그쪽에 조건을 넣지 않는다.
 */
export const venueApi = sampleSite ? sampleVenueApi : venue
export const bookingApi = sampleSite ? sampleBooking : booking
/** 견본에서만 이 브라우저의 신청을 다시 보여 준다. 실제로는 예약번호와 전화번호로 찾는다. */
export const recentBookings = async () => (sampleSite ? keptBookings() : [])
