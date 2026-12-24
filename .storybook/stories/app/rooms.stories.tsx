import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Rooms from '../../../src/services/app/page/rooms'

const meta = {
  id: 'app-rooms',
  title: '사용자/공간과 도면',
  component: Rooms,
  parameters: { nextjs: { navigation: { pathname: '/rooms' } } },
} satisfies Meta<typeof Rooms>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
