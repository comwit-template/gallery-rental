import { connection } from 'next/server'
import { AppLayoutClient } from './client'

/** 손님 로그인은 없다. 예약은 예약번호와 전화번호로 찾는다. */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 요청마다 서버에서 그린다. 실제 사이트는 DB 의 최신 내용을 담고, 견본도 빌드 때 그려 두면 본문이 빠진 HTML 이 나간다.
  await connection()
  return <AppLayoutClient>{children}</AppLayoutClient>
}
