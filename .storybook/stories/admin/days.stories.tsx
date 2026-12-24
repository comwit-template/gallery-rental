import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminDays from '../../../src/services/admin/page/days'

const meta = {
  id: 'admin-days',
  title: '어드민/요금과 막기',
  component: AdminDays,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.days } } },
} satisfies Meta<typeof AdminDays>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Picked: Story = {
  name: '날짜 고르기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '다음 달' }))
    await userEvent.click(await canvas.findByRole('button', { name: '토·일 고르기' }))
    await expect(await canvas.findByRole('button', { name: '요금 바꾸기' })).toBeVisible()
  },
}
