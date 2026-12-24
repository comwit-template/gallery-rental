import { fn } from 'storybook/test'

const ok = async () => ({ data: null, error: null })
export const adminAuth = {
  signIn: { email: fn(ok) },
  changePassword: fn(ok),
  signOut: fn(ok),
}
