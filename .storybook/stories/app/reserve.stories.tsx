import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-venue'
import Reserve from '../../../src/services/app/page/reserve'

const meta = {
  id: 'app-reserve',
  title: '사용자/날짜 고르기',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '달력',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: /월 .*일.*하루 / })
    await expect(first).toBeVisible()
  },
}
export const Picking: Story = {
  name: '날짜 누르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { room: sampleData.rooms.at(-1)!.slug } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const days = await canvas.findAllByRole('button', { name: /월 .*일.*하루 / })
    const free = days.find((day) => !(day as HTMLButtonElement).disabled)
    if (free) await userEvent.click(free)
  },
}
