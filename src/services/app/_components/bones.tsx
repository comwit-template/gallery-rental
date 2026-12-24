import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { container } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 제목, 큰 사진, 글 줄 순서가 실제 화면과 같다. */
export function PageBones() {
  return (
    <div className={cn(container, 'pt-10 pb-24 sm:pt-16')} aria-hidden="true">
      <Skeleton className="h-10 w-56 sm:h-14" />
      <Skeleton className="mt-10 aspect-[3/2] w-full sm:aspect-[2/1]" />
      <Skeleton className="mt-8 h-6 w-2/3" />
    </div>
  )
}
