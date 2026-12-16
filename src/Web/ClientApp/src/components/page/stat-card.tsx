import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

type StatCardProps = {
  label: string
  /** The figure, already formatted. */
  value: string | undefined
  icon?: LucideIcon
  hint?: string
  tone?: 'default' | 'warning' | 'destructive' | 'success'
  loading?: boolean
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-muted-foreground',
  warning: 'text-warning',
  destructive: 'text-destructive',
  success: 'text-success',
}

/** One figure with its label: the only way the app shows a single number in a card. */
export function StatCard({ label, value, icon: Icon, hint, tone = 'default', loading }: StatCardProps) {
  return (
    <Card className='min-w-0 gap-2 py-4 md:py-6'>
      <CardHeader className='px-4 md:px-6'>
        <CardDescription>{label}</CardDescription>
        <CardTitle className='truncate text-lg font-semibold tabular-nums md:text-2xl'>
          {loading ? <Skeleton className='h-8 w-24' /> : (value ?? '—')}
        </CardTitle>
        {Icon && (
          <CardAction>
            <Icon className={cn('size-4', toneClasses[tone])} />
          </CardAction>
        )}
      </CardHeader>
      {hint && <CardFooter className='px-4 text-xs text-muted-foreground md:px-6'>{hint}</CardFooter>}
    </Card>
  )
}
