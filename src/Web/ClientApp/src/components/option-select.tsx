import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Option = { value: string; label: string }

const ALL = '__all__'

/**
 * A pick from a short list. With `allLabel` it is a filter: the first entry means "any", and
 * choosing it gives `undefined`.
 */
export function OptionSelect({
  id,
  value,
  onChange,
  options,
  allLabel,
  placeholder,
  label,
  className,
  disabled,
}: {
  id?: string
  value: string | undefined
  onChange: (value: string | undefined) => void
  options: Option[]
  allLabel?: string
  placeholder?: string
  /** The control's name, when no visible label points at it. */
  label?: string
  className?: string
  disabled?: boolean
}) {
  return (
    <Select
      value={value ?? (allLabel ? ALL : '')}
      onValueChange={(v) => onChange(v === ALL ? undefined : v)}
      disabled={disabled}
    >
      <SelectTrigger id={id} aria-label={label} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allLabel && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
