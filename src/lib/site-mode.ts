/**
 * 견본 사이트인지 여부. 기본은 견본이다. 견본 내용을 보여 주고 예약 신청은 이 브라우저에만 남긴다.
 *
 * 실제로 운영할 때는 `open-venue` 스킬을 따른다. DB·저장소를 연결하고 견본을 그대로 옮긴 다음
 * `NEXT_PUBLIC_SITE_MODE=live` 를 넣으면, `src/services/app/state/source.ts` 가 견본 대신 실제 API 를 부른다.
 */
export const sampleSite = process.env.NEXT_PUBLIC_SITE_MODE !== "live";
