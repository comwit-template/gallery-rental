import { sampleSite } from '@/lib/site-mode'
import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import type { Booking, BookingInput } from '@/lib/venue'
import { bookingApi } from '../../source'
import { booking } from '../model'
import type { BookingActions } from '../types'

const reason = (error: unknown) => (error instanceof Error ? error.message : '요청을 처리하지 못했습니다. 다시 시도해 주세요.')

export const requestActions = action<BookingActions>(({ state }) => {
  class RequestActions {
    private model = state(booking)

    async request(input: BookingInput) {
      const done = await this.run(async () => {
        this.model.shown = await bookingApi.create(input)
        return true
      })
      // 막 신청한 날이 달력에 바로 찬 것으로 보이게 하고, 거절됐다면 그 사이 바뀐 모습을 보여 준다.
      await Promise.all([this.model.calendar.refetch(), this.model.recent.refetch()])
      return done ?? false
    }

    async find(code: string, phone: string) {
      const found = await this.run(() => bookingApi.find(code, phone))
      if (found) this.model.shown = found
      return Boolean(found)
    }

    show(next: Booking | null) {
      this.model.shown = next
    }

    async cancel({ code, phone }: Booking) {
      const ok = await popup.confirm({
        title: sampleSite ? '저장한 신청을 취소할까요?' : '대관 신청을 취소할까요?',
        description: sampleSite ? '이 브라우저에서만 일정을 다시 선택할 수 있습니다. 취소한 내역은 남습니다.' : '취소하면 다른 사람이 해당 일정을 신청할 수 있습니다.',
        confirmText: '신청 취소',
        cancelText: '그대로 두기',
        destructive: true,
      })
      if (!ok) return
      await this.run(async () => {
        this.model.shown = await bookingApi.cancel(code, phone)
      })
      await Promise.all([this.model.calendar.refetch(), this.model.recent.refetch()])
    }

    private async run<T>(work: () => Promise<T>): Promise<T | null> {
      if (this.model.busy) return null
      this.model.busy = true
      try {
        return await work()
      } catch (error) {
        toast.error(reason(error))
        return null
      } finally {
        this.model.busy = false
      }
    }
  }
  return new RequestActions()
})
