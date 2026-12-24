import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import UsesPage from '../../../src/services/app/page/uses'

const meta = {
  id: 'app-uses',
  title: '사용자/쓰는 방법',
  component: UsesPage,
  parameters: { nextjs: { navigation: { pathname: '/uses' } } },
} satisfies Meta<typeof UsesPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
