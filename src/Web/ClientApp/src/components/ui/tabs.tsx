import { type ComponentProps, type ReactNode } from 'react'
import {
  Tabs as TabsRoot,
  TabsIndicator,
  TabsList as TabsListPart,
  TabsPanel,
  TabsTab,
} from '@ui-sdk/react/tabs'
import { cn } from '@/lib/utils'

/**
 * The app's one set of tabs (ui-sdk Tabs): a compact grey row, the selected tab a white pill that
 * slides along it. A page's view switch and a detail sheet's tabs are the same control.
 */
function Tabs({
  className,
  onValueChange,
  ...props
}: Omit<ComponentProps<typeof TabsRoot>, 'onValueChange'> & { onValueChange?: (value: string) => void }) {
  return (
    <TabsRoot
      data-slot='tabs'
      className={cn('flex flex-col gap-2', className)}
      onValueChange={(next) => {
        if (next != null) onValueChange?.(String(next))
      }}
      {...props}
    />
  )
}

function TabsList({ className, children, ...props }: ComponentProps<typeof TabsListPart> & { children?: ReactNode }) {
  return (
    <TabsListPart
      data-slot='tabs-list'
      className={cn('relative inline-flex h-9 w-fit items-center rounded-lg bg-muted p-[3px]', className)}
      {...props}
    >
      <TabsIndicator className='absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-md border bg-background shadow-xs transition-[left,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none' />
      {children}
    </TabsListPart>
  )
}

function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsTab>) {
  return (
    <TabsTab
      data-slot='tabs-trigger'
      className={cn(
        "relative z-10 inline-flex h-full items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPanel>) {
  return <TabsPanel data-slot='tabs-content' className={cn('flex-1 outline-none', className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
