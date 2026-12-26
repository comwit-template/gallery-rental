'use client'

import { useBooking } from '@/services/app/state/booking'

/** 방마다의 하루하루. 오늘 날짜가 필요해 브라우저에서 읽으므로 처음에는 null 이다. */
export function useRents() {
  const booking = useBooking((state) => ({ calendar: state.calendar.load() }))
  const { data, isError, error } = booking.calendar
  return { calendar: data, failed: isError ? (error ?? '대관 일정을 불러오지 못했습니다. 다시 시도해 주세요.') : null }
}
