'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { adminCard } from '@/services/admin/_components'
import { ConnectGuide } from './connect-guide'
import { LoginForm } from './login-form'

/** 공개 가입은 없다. 견본에는 로그인할 DB가 없어서 연결 방법을 보여 준다. */
export default function AdminLogin() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-secondary px-5 py-10">
      <div className={cn(adminCard, 'w-full max-w-[420px] p-7 sm:p-8')}>
        {sampleSite ? <ConnectGuide /> : <LoginForm />}
      </div>
    </main>
  )
}
