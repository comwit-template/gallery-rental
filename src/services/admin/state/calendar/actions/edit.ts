import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { Day } from '@/lib/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { toastError } from '../../reason'
import { calendar } from '../model'
import type { AdminCalendarActions } from '../types'

export const editActions = action<AdminCalendarActions>(({ state }) => {
  class EditActions {
    private model = state(calendar)

    setPrice(roomId: string, days: Day[], price: number | null) {
      return this.save(() => adminCalendar.setPrice(roomId, days, price), price === null ? '요일 요금으로 되돌렸어요.' : '요금을 바꿨어요.')
    }
    block(roomId: string, days: Day[], reason: string) {
      return this.save(() => adminCalendar.block(roomId, days, reason), '신청을 받지 않게 막았어요.')
    }
    unblock(roomId: string, days: Day[]) {
      return this.save(() => adminCalendar.unblock(roomId, days), '다시 신청을 받아요.')
    }

    private async save(work: () => Promise<void>, done: string): Promise<boolean> {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await work()
        await this.model.days.refetch()
        toast.success(done)
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }
  }
  return new EditActions()
})
