import { type ReactNode } from 'react'
import { type Tone } from '@/lib/tone'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const dot: Record<Tone, string> = {
  ok: 'bg-success',
  attention: 'bg-warning',
  problem: 'bg-destructive',
  neutral: 'bg-muted-foreground/50',
}

// The text stays the foreground colour on every tone: the warning and destructive tokens are too
// light to read as text on their own tint.
const surface: Record<Tone, string> = {
  ok: '',
  attention: 'border-warning/40 bg-warning/10',
  problem: 'border-destructive/40 bg-destructive/10',
  neutral: 'text-muted-foreground',
}

export function StatusDot({ tone, className }: { tone: Tone; className?: string }) {
  return <span aria-hidden='true' className={cn('size-2 shrink-0 rounded-full', dot[tone], className)} />
}

/** The one way a state is shown: a coloured dot and the state's word. */
export function StatusBadge({
  tone,
  children,
  className,
  title,
}: {
  tone: Tone
  children: ReactNode
  className?: string
  title?: string
}) {
  return (
    <Badge variant='outline' title={title} className={cn('gap-1.5 font-medium', surface[tone], className)}>
      <StatusDot tone={tone} />
      {children}
    </Badge>
  )
}
