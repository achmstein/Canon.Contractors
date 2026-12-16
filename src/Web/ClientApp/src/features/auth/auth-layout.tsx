import { useTranslation } from 'react-i18next'

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className='grid min-h-svh place-items-center bg-muted/40 p-4'>
      <div className='flex w-full max-w-sm flex-col gap-6'>
        <div className='flex flex-col items-center gap-2'>
          <img src='/logo.png' alt='Canon' className='h-10 w-auto' />
          <span className='text-sm text-muted-foreground'>{t('app.name')}</span>
        </div>
        {children}
      </div>
    </div>
  )
}
