import { type ComponentProps } from 'react'
import { DateInput } from '@ui-sdk/react/date-input'
import { cn } from '@/lib/utils'

/**
 * A date typed part by part (ui-sdk DateInput), drawn as the text inputs are. The value is an ISO
 * date ("2026-11-02") or null. It is a group, not an input: name it with `aria-labelledby`.
 */
export function DateField({ className, ...props }: ComponentProps<typeof DateInput>) {
  return (
    <DateInput
      className={cn(
        'flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent px-3 text-base tabular-nums shadow-xs transition-[color,box-shadow] md:text-sm dark:bg-input/30',
        'focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
        'data-invalid:border-destructive data-invalid:ring-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50',
        'gap-0.5 **:data-[slot=date-input-segment]:field-sizing-content **:data-[slot=date-input-segment]:rounded-sm **:data-[slot=date-input-segment]:bg-transparent **:data-[slot=date-input-segment]:px-0.5 **:data-[slot=date-input-segment]:text-center **:data-[slot=date-input-segment]:outline-none',
        '**:data-[slot=date-input-segment]:focus:bg-accent **:data-[slot=date-input-segment]:focus:text-accent-foreground',
        '**:data-[slot=date-input-segment]:data-empty:text-muted-foreground **:data-[type=literal]:px-0 **:data-[type=literal]:text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}
