'use client'

import { useState } from 'react'
import { CheckIcon, CopyIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

export function ConnectGuide() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="space-y-4">
      <h1 className="text-title-lg font-normal">관리자는 연결한 뒤에 열려요</h1>
      <p className="text-body-sm text-soft-foreground">
        지금은 견본 사이트예요. 아래 글의 빈칸을 채워 AI 채팅에 보내면 우리 공간에 맞게 바꾸고
        관리자를 열어 줘요. 모르는 칸은 비워 두세요.
      </p>
      <p className="rounded-control bg-muted p-4 text-body-sm leading-relaxed whitespace-pre-line text-foreground">
        {SETUP_PROMPT}
      </p>
      <Button
        size="lg"
        className="w-full"
        onClick={async () => {
          await navigator.clipboard.writeText(SETUP_PROMPT).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? '복사했어요' : '글 복사하기'}
      </Button>
    </div>
  )
}
