import { shortDay, type Day } from '@/lib/booking'

/** 가는 도면 글씨로 적는 날짜. 점이 너무 가늘어 14로 읽히지 않게 점만 굵게 벌려 둔다. */
export function DraftDay({ day }: { day: Day }) {
  const [month, date] = shortDay(day).split('.')
  return <span className="whitespace-nowrap">{month}<span className="px-[0.05em] font-semibold">.</span>{date}</span>
}
