import { connection } from 'next/server'
import { sampleSite } from '@/lib/site-mode'
import { AppLayoutClient } from './client'

/** 손님 로그인은 없다. 예약은 예약번호와 전화번호로 찾는다. */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 실제 사이트는 요청마다 DB 의 최신 내용을 서버에서 그린다. 견본은 내용이 바뀌지 않아 빌드 때 그려 둔다.
  if (!sampleSite) await connection()
  return <AppLayoutClient>{children}</AppLayoutClient>
}
