import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { arSA } from 'date-fns/locale/ar-SA'
import { enUS } from 'date-fns/locale/en-US'
import { Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

const localeMap = { ar: arSA, en: enUS }

type DatePickerProps = {
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
  placeholder?: string
  disabled?: (date: Date) => boolean
  className?: string
}

export function DatePicker({
  selected,
  onSelect,
  placeholder,
  disabled,
  className,
}: DatePickerProps) {
  const { t, i18n } = useTranslation()
  const locale = localeMap[i18n.language as keyof typeof localeMap] ?? enUS

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          data-empty={!selected}
          className={`w-full justify-start text-start font-normal data-[empty=true]:text-muted-foreground ${className ?? ''}`}
        >
          {selected ? (
            format(selected, 'PPP', { locale })
          ) : (
            <span>{placeholder ?? t('common.pickDate')}</span>
          )}
          <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0'>
        <Calendar
          mode='single'
          captionLayout='dropdown'
          selected={selected}
          onSelect={onSelect}
          disabled={disabled}
          locale={locale}
          dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
        />
      </PopoverContent>
    </Popover>
  )
}
