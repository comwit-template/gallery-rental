import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import { BOOKING_STATUS, type BookingStatus } from '@/lib/venue'
import { adminBooking, type AdminBooking } from '@/services/admin/api/booking'
import { calendar } from '../../calendar/model'
import { toastError } from '../../reason'
import { booking } from '../model'
import type { AdminBookingActions, BookingListArg } from '../types'

export const manageActions = action<AdminBookingActions>(({ state }) => {
  class ManageActions {
    private model = state(booking)

    show(change: Partial<BookingListArg>) {
      this.model.arg = { ...this.model.arg, page: 1, ...change }
    }
    open(id: string | null) {
      this.model.openId = id
    }

    async setStatus({ id, status, name }: AdminBooking, to: BookingStatus) {
      if (to === 'cancelled') {
        const ok = await popup.confirm({
          title: `${name} 님의 예약을 취소할까요?`,
          description: '설치일부터 철수일까지 바로 다시 열려요. 신청한 분께는 직접 연락해 주세요.',
          confirmText: '예약 취소',
          cancelText: '그대로 두기',
          destructive: true,
        })
        if (!ok) return
      }
      await this.run(async () => {
        await adminBooking.setStatus(id, status, to)
        await this.refresh()
        toast.success(`${BOOKING_STATUS[to]}(으)로 바꿨어요.`)
      })
    }

    async setNote(id: string, note: string) {
      await this.run(async () => {
        await adminBooking.setNote(id, note)
        await this.refresh()
        toast.success('메모를 남겼어요.')
      })
    }

    async remove(id: string) {
      const ok = await popup.confirm({
        title: '완전히 지울까요?',
        description: '이름과 전화번호까지 사라지고 되돌릴 수 없어요.',
        confirmText: '지우기',
        destructive: true,
      })
      if (!ok) return
      await this.run(async () => {
        await adminBooking.remove(id)
        this.model.openId = null
        await this.refresh()
      })
    }

    private async refresh() {
      const { list, counts, detail, openId } = this.model
      await Promise.all([list.refetch(), counts.refetch(), openId && detail.refetch(), state(calendar).days.refetch()])
    }
    private async run(work: () => Promise<void>) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await work()
      } catch (error) {
        toastError(error)
        await this.refresh()
      } finally {
        this.model.busy = false
      }
    }
  }
  return new ManageActions()
})
