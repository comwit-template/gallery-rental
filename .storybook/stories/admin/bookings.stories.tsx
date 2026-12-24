import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import { adminBooking } from '../../mocks/api/admin-booking'
import AdminBookings from '../../../src/services/admin/page/bookings'

const meta = {
  id: 'admin-bookings',
  title: '어드민/대관 신청',
  component: AdminBookings,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.dashboard } } },
} satisfies Meta<typeof AdminBookings>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Detail: Story = {
  name: '신청 열기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click((await canvas.findAllByRole('button', { name: /^신청.*방/ }))[0])
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
export const Failed: Story = {
  name: '불러오지 못함',
  beforeEach() {
    adminBooking.findAll.mockRejectedValueOnce(new Error('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'))
  },
}
