/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "베이컨트",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 공간 정보를 따른다. */
  wordmark: "VACANT",
  title: "베이컨트 VACANT | 전시와 팝업 공간 대여",
  description: "전시와 팝업스토어에 하루 단위로 빌려드리는 1층 공간. 도면에 집기를 놓아 보고, 설치일과 철수일까지 달력에서 한 번에 고르세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
