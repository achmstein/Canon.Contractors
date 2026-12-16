import { type ComponentProps } from 'react'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { cn } from '@/lib/utils'

/** An on/off setting that takes effect at once (ui-sdk Switch). Name it with `aria-label` or a wrapping label. */
export function ToggleSwitch({ className, ...props }: ComponentProps<typeof Switch>) {
  return (
    <Switch
      className={cn(
        'inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-input p-0.5 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-checked:bg-success data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
        className
      )}
      {...props}
    >
      <SwitchThumb className='size-4 rounded-full bg-background shadow-sm transition-transform data-checked:translate-x-4 motion-reduce:transition-none rtl:data-checked:-translate-x-4' />
    </Switch>
  )
}
