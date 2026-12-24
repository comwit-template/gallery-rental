import type { ImageAsset } from '@/lib/image'
import { cn } from '@/lib/utils'

/** 목록에서는 작은 파일을, 큰 자리에서는 본 파일을 브라우저가 고른다. */
export function Photo({
  image,
  alt,
  sizes,
  className,
  eager,
}: {
  image: ImageAsset
  /** 꾸밈 사진이면 빈 글자 */
  alt: string
  sizes: string
  className?: string
  eager?: boolean
}) {
  const thumbWidth = Math.round((640 * image.width) / Math.max(image.width, image.height))
  return (
    <img
      src={image.url}
      srcSet={image.thumb ? `${image.thumb} ${thumbWidth}w, ${image.url} ${image.width}w` : undefined}
      sizes={image.thumb ? sizes : undefined}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      className={cn('block bg-secondary object-cover', className)}
    />
  )
}
