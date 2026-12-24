import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-venue'
import { layoutParam } from '../../../src/lib/venue'
import PlanPage from '../../../src/services/app/page/plan'

const meta = {
  id: 'app-plan',
  title: '사용자/놓아 보기',
  component: PlanPage,
  parameters: { nextjs: { navigation: { pathname: '/plan' } } },
} satisfies Meta<typeof PlanPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '빈 도면',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const first = sampleData.venue.pieces[0]
    await expect(await canvas.findByRole('button', { name: new RegExp(`^${first.name} 놓기`) })).toBeEnabled()
  },
}
export const Placed: Story = {
  name: '놓은 도면',
  parameters: { nextjs: { navigation: { pathname: '/plan', query: { plan: layoutParam(sampleData.venue.uses.items[0].layout) } } } },
  play: async ({ canvasElement }) => {
    const [first] = await within(canvasElement).findAllByRole('button', { name: /, .*방$/ })
    await userEvent.click(first)
  },
}
