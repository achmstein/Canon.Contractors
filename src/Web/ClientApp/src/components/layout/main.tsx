import { cn } from '@/lib/utils'

type MainProps = React.HTMLAttributes<HTMLElement>

/** A page's content: centred, with room under it for the phone's tab bar. */
export function Main({ className, ...props }: MainProps) {
  return (
    <main
      id='content'
      className={cn(
        'mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:gap-6 md:pt-6 md:pb-10',
        className
      )}
      {...props}
    />
  )
}
