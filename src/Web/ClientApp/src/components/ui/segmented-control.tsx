import { type ComponentProps, type ReactNode } from 'react'
import {
  SegmentedControl as SegmentedControlRoot,
  SegmentedControlIndicator,
  SegmentedControlItem as SegmentedControlItemPart,
} from '@ui-sdk/react/segmented-control'
import { cn } from '@/lib/utils'

/**
 * A choice between a few views of the same list (ui-sdk SegmentedControl), drawn as the tabs are:
 * a compact grey row, the chosen one a white pill that slides along it. Name it with `aria-label`.
 */
function SegmentedControl({
  className,
  children,
  onValueChange,
  ...props
}: Omit<
  ComponentProps<typeof SegmentedControlRoot>,
  'onValueChange' | 'children'
> & {
  onValueChange?: (value: string) => void
  children?: ReactNode
}) {
  return (
    <SegmentedControlRoot
      className={cn(
        'relative inline-flex h-8 w-fit items-center rounded-lg bg-muted p-[3px]',
        className
      )}
      onValueChange={(next) => {
        if (next != null) onValueChange?.(String(next))
      }}
      {...props}
    >
      <SegmentedControlIndicator className='absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md border bg-background shadow-xs transition-[left,width] duration-200 motion-reduce:transition-none' />
      {children}
    </SegmentedControlRoot>
  )
}

function SegmentedControlItem({
  className,
  ...props
}: ComponentProps<typeof SegmentedControlItemPart>) {
  return (
    <SegmentedControlItemPart
      className={cn(
        'relative z-10 inline-flex h-full cursor-pointer items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-checked:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedControlItem }
