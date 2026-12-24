import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Location from '../../../src/services/app/page/location'

const meta = {
  id: 'app-location',
  title: '사용자/오시는 길',
  component: Location,
  parameters: { nextjs: { navigation: { pathname: '/location' } } },
} satisfies Meta<typeof Location>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
