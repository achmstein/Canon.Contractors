import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Property = {
  label: string
  value?: ReactNode
  /** Let a long value (an address) take two columns. */
  wide?: boolean
}

/**
 * The facts about one thing, as a grid of label over value. An empty value shows an em dash so
 * the grid keeps its shape.
 */
export function PropertyList({ items, className }: { items: Property[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4', className)}>
      {items.map((p) => (
        <div key={p.label} className={cn('flex min-w-0 flex-col gap-0.5', p.wide && 'col-span-2')}>
          <dt className='text-xs text-muted-foreground'>{p.label}</dt>
          <dd className='text-sm font-medium break-words'>{p.value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
