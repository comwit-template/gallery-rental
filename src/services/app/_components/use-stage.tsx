import type { ImageAsset } from '@/lib/image'
import { cn } from '@/lib/utils'
import { josa } from '@/lib/utils/josa'
import type { Venue } from '@/lib/venue'
import { Photo } from './photo'

/** 같은 자리에서 찍은 사진을 겹쳐 둔다. 방은 그대로 있고 놓인 것만 바뀐다. at 이 null 이면 빈 방이다. */
export function UseStage({ uses, at, sizes, className }: { uses: Venue['uses']; at: number | null; sizes: string; className?: string }) {
  const layer = (image: ImageAsset, alt: string, on: boolean) => <Photo key={alt} image={image} alt={on ? alt : ''} sizes={sizes} className={cn('absolute inset-0 size-full transition-opacity duration-700', on ? 'opacity-100' : 'opacity-0')} />
  return (
    <div className={cn('relative aspect-[4/5] overflow-hidden', className)}>
      <Photo image={uses.empty} alt="비어 있는 방" sizes={sizes} className="size-full" />
      {uses.items.map(({ name, image }, index) => layer(image, `${josa(name, '으로', '로')} 쓴 같은 방`, index === at))}
    </div>
  )
}
