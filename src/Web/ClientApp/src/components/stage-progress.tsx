import { useTranslation } from 'react-i18next'
import { Meter, MeterIndicator, MeterTrack } from '@ui-sdk/react/meter'
import { cn } from '@/lib/utils'

/** How far a site has come: the last stage it reached (60, 80, 90 or 100%), as a short bar (ui-sdk Meter). */
export function StageProgress({ stage, className }: { stage: number | undefined; className?: string }) {
  const { t } = useTranslation()
  const value = stage ?? 0
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Meter value={value} min={0} max={100} aria-label={t('sites.progress')} className='w-16'>
        <MeterTrack className='h-1.5 overflow-hidden rounded-full bg-muted'>
          <MeterIndicator
            className={cn(
              'h-full w-(--meter-value) rounded-full',
              value >= 100 ? 'bg-success' : 'bg-primary'
            )}
          />
        </MeterTrack>
      </Meter>
      <span className='w-9 text-xs text-muted-foreground tabular-nums'>{stage ? `${stage}%` : '—'}</span>
    </div>
  )
}
