import { PER, won, type Piece } from '@/lib/venue'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

export function PieceGrid({ pieces, className }: { pieces: Piece[]; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-4 md:gap-y-14', className)}>
      {pieces.map((piece) => (
        <li key={piece.id}>
          <Photo image={piece.image} alt={piece.name} sizes="(min-width: 768px) 24vw, 45vw" className="aspect-square w-full" />
          <h3 className="mt-3 text-title-sm font-medium">{piece.name}</h3>
          <p className="mt-0.5 text-label text-soft-foreground">{piece.text}</p>
          <p className="mt-2 text-label text-muted-foreground tabular-nums">{piece.width} × {piece.depth} × {piece.height}cm, {piece.count}개</p>
          <p className="text-label tabular-nums">{piece.price ? `${won(piece.price)}, ${PER[piece.per]}` : '대관료에 들어 있어요'}</p>
        </li>
      ))}
    </ul>
  )
}
