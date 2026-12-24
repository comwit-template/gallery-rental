import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminVenue from '../../../src/services/admin/page/venue'

const meta = {
  id: 'admin-venue',
  title: '어드민/공간 정보와 도면',
  component: AdminVenue,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.venue } } },
} satisfies Meta<typeof AdminVenue>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
