/**
 * A dialog on a phone is a bottom sheet: it rises from the bottom edge with a rounded top and a
 * grab handle, and scrolls when tall. From the `sm` width up it is the centred dialog again.
 */
export const sheetOnMobile = [
  'fixed z-50 grid w-full gap-4 bg-background shadow-lg',
  // Phone: bottom sheet.
  'inset-x-0 bottom-0 max-h-[92svh] overflow-y-auto rounded-t-2xl border-t p-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]',
  'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300',
  'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=closed]:duration-200',
  // Tablet and up: centred dialog.
  'sm:inset-x-auto sm:bottom-auto sm:top-[50%] sm:left-[50%] sm:max-w-lg sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-xl sm:border sm:p-6',
  'sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:fade-in-0 sm:data-[state=open]:zoom-in-95',
  'sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:zoom-out-95',
].join(' ')

export const grabHandle = 'mx-auto h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25 sm:hidden'
