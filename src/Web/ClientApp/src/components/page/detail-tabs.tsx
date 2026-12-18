import { type ComponentProps, type ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type DetailTabsProps = {
  value: string
  onValueChange: (value: string) => void
  /** Names the row of tabs for screen readers. */
  label: string
  /** The DetailTabs. */
  tabs: ReactNode
  /** The DetailPanels. */
  children: ReactNode
}

/** The tabs of a detail sheet: the app's tabs, with a count and an attention dot on each. */
export function DetailTabs({ value, onValueChange, label, tabs, children }: DetailTabsProps) {
  return (
    <Tabs value={value} onValueChange={onValueChange} className='gap-4'>
      <div className='max-w-full scrollbar-none overflow-x-auto'>
        <TabsList aria-label={label}>{tabs}</TabsList>
      </div>
      {children}
    </Tabs>
  )
}

type DetailTabProps = {
  value: string
  children: ReactNode
  /** How many things the tab holds. */
  count?: number
  /** Something in the tab needs a look: an amber dot after the count. */
  attention?: boolean
}

export function DetailTab({ value, children, count, attention }: DetailTabProps) {
  return (
    <TabsTrigger value={value}>
      {children}
      {count !== undefined && <span className='text-xs font-normal text-muted-foreground tabular-nums'>{count}</span>}
      {attention && <span aria-hidden='true' className='size-1.5 rounded-full bg-warning' />}
    </TabsTrigger>
  )
}

export function DetailPanel(props: ComponentProps<typeof TabsContent>) {
  return <TabsContent {...props} />
}
