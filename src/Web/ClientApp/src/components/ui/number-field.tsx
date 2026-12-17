import { type ComponentProps } from 'react'
import { NumberInput, NumberInputControl, NumberInputGroup } from '@ui-sdk/react/number-input'
import { locale } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * A number typed in the app's own digits (ui-sdk NumberInput), drawn as the text inputs are.
 * The value is a number or null. `id` goes to the input, so a FieldLabel names it.
 */
export function NumberField({
  id,
  className,
  placeholder,
  autoFocus,
  ...props
}: ComponentProps<typeof NumberInput> & { id?: string; className?: string; placeholder?: string; autoFocus?: boolean }) {
  return (
    <NumberInput locale={locale()} {...props}>
      <NumberInputGroup className={cn('flex w-full', className)}>
        <NumberInputControl
          id={id}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={cn(
            'flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base tabular-nums shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30',
            'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
            'data-disabled:pointer-events-none data-disabled:opacity-50 read-only:bg-muted/50'
          )}
        />
      </NumberInputGroup>
    </NumberInput>
  )
}
