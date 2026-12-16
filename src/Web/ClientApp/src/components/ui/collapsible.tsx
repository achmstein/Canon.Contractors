import { type ComponentProps, type ReactElement } from 'react'
import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from '@ui-sdk/react/collapsible'
import { cn } from '@/lib/utils'

/**
 * The app's one collapsible (ui-sdk Collapsible). `asChild` hands the part's behaviour to the
 * child element, as before. The open state is on `data-open` / `data-closed`; the content slides
 * to its measured height.
 */
function Collapsible({ asChild, children, ...props }: ComponentProps<typeof CollapsibleRoot> & { asChild?: boolean }) {
  if (asChild) return <CollapsibleRoot data-slot='collapsible' render={children as ReactElement<Record<string, unknown>>} {...props} />
  return (
    <CollapsibleRoot data-slot='collapsible' {...props}>
      {children}
    </CollapsibleRoot>
  )
}

function CollapsibleTrigger({
  asChild,
  children,
  ...props
}: ComponentProps<typeof CollapsibleTriggerPart> & { asChild?: boolean }) {
  if (asChild)
    return <CollapsibleTriggerPart data-slot='collapsible-trigger' render={children as ReactElement<Record<string, unknown>>} {...props} />
  return (
    <CollapsibleTriggerPart data-slot='collapsible-trigger' {...props}>
      {children}
    </CollapsibleTriggerPart>
  )
}

function CollapsibleContent({ className, ...props }: ComponentProps<typeof CollapsiblePanel>) {
  return (
    <CollapsiblePanel
      data-slot='collapsible-content'
      className={cn(
        'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none',
        className
      )}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
