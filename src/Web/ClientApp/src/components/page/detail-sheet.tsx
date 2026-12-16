import { type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { grabHandle } from '@/lib/sheet-on-mobile'
import { useIsMobile } from '@/hooks/use-mobile'

type DetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Show the skeleton instead of the content (the thing is still loading). */
  loading?: boolean
  /** An Avatar or icon tile before the title. */
  media?: ReactNode
  title?: ReactNode
  /** Status badges and small controls on the title line. */
  badges?: ReactNode
  /** One muted line under the title: number · grade · building. */
  description?: ReactNode
  /** The primary action button and a ⋯ DropdownMenu, before the close button. */
  actions?: ReactNode
  /** Something waiting on the user, as an Alert under the header (a review to approve). */
  notice?: ReactNode
  /** The facts, as a PropertyList. */
  properties?: ReactNode
  /** The related lists, as Tabs. */
  children?: ReactNode
}

/**
 * One thing and everything about it, over the list it was opened from: header, properties, tabs.
 * Every detail sheet (employee, ID card) is this layout, so they share widths and spacing.
 */
export function DetailSheet({
  open,
  onOpenChange,
  loading,
  media,
  title,
  badges,
  description,
  actions,
  notice,
  properties,
  children,
}: DetailSheetProps) {
  // A phone gets a bottom sheet, nearly full height; anything wider, a panel on the end side.
  const isMobile = useIsMobile()
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? 'bottom' : 'right'}
        className={
          isMobile
            ? 'h-[94svh] gap-0 rounded-t-2xl p-0 pb-[env(safe-area-inset-bottom)]'
            : 'w-full gap-0 p-0 sm:w-2/3 sm:!max-w-3xl'
        }
      >
        {isMobile && <div aria-hidden className={`${grabHandle} mt-2.5 mb-0.5`} />}
        {loading ? (
          <div className='space-y-4 p-6'>
            <SheetTitle className='sr-only'>…</SheetTitle>
            <div className='flex items-center gap-4'>
              <Skeleton className='size-14 rounded-full' />
              <div className='space-y-2'>
                <Skeleton className='h-5 w-40' />
                <Skeleton className='h-4 w-24' />
              </div>
            </div>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className='h-8 w-full' />
            ))}
          </div>
        ) : (
          <ScrollArea className='h-full'>
            <div className='flex items-start justify-between gap-3 px-6 py-5'>
              <div className='flex min-w-0 flex-1 items-center gap-4'>
                {media}
                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <SheetTitle className='text-lg font-semibold'>{title}</SheetTitle>
                    {badges}
                  </div>
                  {description && (
                    <SheetDescription className='mt-0.5 truncate'>{description}</SheetDescription>
                  )}
                </div>
              </div>
              <div className='flex shrink-0 items-center gap-2'>
                {actions}
                <SheetClose asChild>
                  <Button variant='ghost' size='icon'>
                    <X />
                  </Button>
                </SheetClose>
              </div>
            </div>

            {notice && <div className='px-6 pb-5'>{notice}</div>}

            {properties && (
              <>
                <Separator />
                <div className='px-6 py-3'>{properties}</div>
              </>
            )}

            {children && (
              <>
                <Separator />
                <div className='px-6 py-5'>{children}</div>
              </>
            )}
          </ScrollArea>
        )}
      </SheetContent>
    </Sheet>
  )
}
