import { Star } from 'lucide-react'
import { cn } from '#/lib/utils'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  labels?: Record<number, string>
  className?: string
  readOnly?: boolean
}

export function StarRating({
  value,
  onChange,
  labels,
  className,
  readOnly,
}: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex gap-1">
        {Array.from({ length: 5 }, (_, i) => {
          const starValue = i + 1
          if (readOnly) {
            return (
              <Star
                key={starValue}
                size={22}
                className={
                  starValue <= value
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-muted-foreground/40'
                }
              />
            )
          }
          return (
            <button
              key={starValue}
              type="button"
              onClick={() => onChange?.(starValue)}
              className="cursor-pointer p-0.5 transition-transform hover:scale-110"
              aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
            >
              <Star
                size={22}
                className={
                  starValue <= value
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-muted-foreground/40 hover:text-muted-foreground/60'
                }
              />
            </button>
          )
        })}
      </div>
      {labels && value > 0 && (
        <span className="text-sm text-muted-foreground">{labels[value]}</span>
      )}
    </div>
  )
}
