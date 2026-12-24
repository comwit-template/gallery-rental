import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import * as schema from '@/server/db/schema'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null, cookie: '' }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('next/server', () => ({ connection: async () => undefined }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ cookie: context.cookie }) }))

import { requireAdmin } from '@/server/auth'
import { createAdminAuthForProvisioning } from '@/server/auth/admin'

const origin = 'http://localhost:3000'
const password = 'fixture-password-only'
let close: () => void
beforeEach(async () => {
  vi.stubEnv('NODE_ENV', 'development')
  vi.stubEnv('ADMIN_AUTH_SECRET', 'fixture-secret-for-local-tests-only-123456789')
  vi.stubEnv('APP_URL', origin)
  context.cookie = ''
  const local = await temporaryDb()
  context.db = local.db
  close = local.close
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

it('공개 가입과 계정 만들기 주소가 막혀 있다', async () => {
  const auth = await createAdminAuthForProvisioning()
  for (const path of ['sign-up/email', 'admin/create-user']) {
    const response = await auth.handler(
      new Request(`${origin}/admin/api/auth/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin },
        body: JSON.stringify({ email: 'x@example.test', password, name: 'x', role: 'admin' }),
      }),
    )
    expect(response.status, path).toBeGreaterThanOrEqual(400)
  }
  expect(await context.db!.select().from(schema.adminAuthUser)).toHaveLength(0)
})

it('서버에서 만든 관리자만 통과하고 로그아웃하면 바로 막힌다', async () => {
  await expect(requireAdmin()).rejects.toThrow('관리자 로그인')
  const auth = await createAdminAuthForProvisioning()
  await auth.api.createUser({
    body: { email: 'owner@example.test', password, name: '관리자', role: 'admin' },
  })
  const signIn = await auth.api.signInEmail({
    body: { email: 'owner@example.test', password },
    asResponse: true,
  })
  context.cookie = signIn.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ')
  expect((await requireAdmin()).email).toBe('owner@example.test')
  await auth.api.signOut({ headers: new Headers({ cookie: context.cookie, origin }) })
  await expect(requireAdmin()).rejects.toThrow('관리자 로그인')
})
