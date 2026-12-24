import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import PiecesPage from '../../../src/services/app/page/pieces'

const meta = {
  id: 'app-pieces',
  title: '사용자/집기',
  component: PiecesPage,
  parameters: { nextjs: { navigation: { pathname: '/pieces' } } },
} satisfies Meta<typeof PiecesPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
