'use client'

import { useState, type FormEvent } from 'react'
import { Alert } from '@/lib/components/ui/alert'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { TextField } from '@/lib/components/ui/text-field'
import { useAdminUser } from '@/services/admin/state/user'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [failed, setFailed] = useState(false)
  const adminUser = useAdminUser((state) => ({
    isLoading: state.isLoading,
    actions: state.actions,
  }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFailed(false)
    try {
      await adminUser.actions.signIn({ email, password })
    } catch {
      setFailed(true)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-title-lg">관리자 로그인</h1>
      <TextField label="이메일" required>
        <Input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
      </TextField>
      <TextField label="비밀번호" required>
        <Input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />
      </TextField>
      {failed ? (
        <Alert tone="destructive">로그인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.</Alert>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={adminUser.isLoading}>
        {adminUser.isLoading ? '로그인 중…' : '로그인'}
      </Button>
    </form>
  )
}
