import 'server-only'
import { ActionError } from '@/lib/utils'
import { getAdminServerSession } from './admin'

/** 관리자 API 는 모두 이 확인을 먼저 거친다. */
export async function requireAdmin() {
  const session = await getAdminServerSession()
  if (!session?.user || session.user.role !== 'admin' || session.user.banned)
    throw new ActionError('관리자 로그인이 필요해요.')
  return session.user
}
