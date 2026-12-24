import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import PricePage from '../../../src/services/app/page/price'

const meta = {
  id: 'app-price',
  title: '사용자/요금',
  component: PricePage,
  parameters: { nextjs: { navigation: { pathname: '/price' } } },
} satisfies Meta<typeof PricePage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
