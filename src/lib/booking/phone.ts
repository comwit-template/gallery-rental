/** 숫자만 남겨 읽기 좋은 모양으로 바꾼다. 01012345678 → 010-1234-5678 */
export function formatPhone(value: string): string {
  const digits = value.replaceAll(/\D/g, '').slice(0, 11)
  const area = digits.startsWith('02') ? 2 : 3
  if (digits.length <= area) return digits
  const rest = digits.slice(area)
  if (rest.length <= 3) return `${digits.slice(0, area)}-${rest}`
  const middle = rest.length > 7 ? 4 : 3
  return [digits.slice(0, area), rest.slice(0, middle), rest.slice(middle)].filter(Boolean).join('-')
}
export const isPhone = (value: string): boolean => /^0\d{1,2}-\d{3,4}-\d{4}$/.test(value)
