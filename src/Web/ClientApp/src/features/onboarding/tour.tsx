import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Gift, House, ListChecks, type LucideIcon, Route, Settings2, Sparkles } from 'lucide-react'
import { TaskUrgency } from '@/web-api-client'
import { money } from '@/lib/format'
import { useSettings, useToday } from '@/lib/queries'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { groupTasks, totalOf, urgencyOf } from '@/features/today/group'
import { taskCopy } from '@/features/today/task-copy'
import { type Release, releases } from './releases'
import { useTour } from './tour-store'


const latest = releases[0].id
const seenKey = (userId: string) => `canon.seen.${userId}`

/**
 * The first time someone signs in, a short tour of how the app works, ending on their own day.
 * After that, once per release, a sheet of what is new. Both are remembered per user, on the device.
 */
export function Onboarding() {
  const user = useAuthStore((s) => s.auth.user)
  const { show, open } = useTour()

  useEffect(() => {
    if (!user || user.mustChangePassword) return
    const seen = localStorage.getItem(seenKey(user.id))
    if (seen === null) open('tour')
    else if (seen !== latest) open('news')
  }, [user, open])

  const close = () => {
    if (user) localStorage.setItem(seenKey(user.id), latest)
    open(undefined)
  }

  return (
    <Dialog open={!!show} onOpenChange={(o) => !o && close()}>
      <DialogContent className='sm:max-w-md' onOpenAutoFocus={(e) => e.preventDefault()}>
        {show === 'tour' && <Tour onDone={close} />}
        {show === 'news' && <News onDone={close} />}
      </DialogContent>
    </Dialog>
  )
}

type Page = { icon: LucideIcon; title: string; body: string }

function Tour({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.auth.user)
  const today = useToday()
  const settings = useSettings()
  const [at, setAt] = useState(0)

  // The last page is the user's own day: how many jobs, and the first one to do.
  const now = groupTasks(today.data?.tasks ?? []).filter((i) => urgencyOf(i) === TaskUrgency.Now)
  const first = now[0]
  const firstLine = (() => {
    if (!first) return undefined
    if (first.kind === 'group') return t(`task.group.${first.taskKind}`, { count: first.tasks.length })
    if (first.kind === 'dues') return t('task.DuesCatchUp.title', { count: first.tasks.length })
    const copy = taskCopy(first.task, settings.data?.chequeOverdueDays ?? 30)
    return t(copy.title.key, { ...copy.title.values, amount: money(first.task.amount) })
  })()
  const total = first ? totalOf(first) : undefined
  const name = user?.displayName?.split(' ')[0] ?? ''

  const pages: Page[] = [
    { icon: House, title: t('tour.today.title', { name }), body: t('tour.today.body') },
    { icon: ListChecks, title: t('tour.steps.title'), body: t('tour.steps.body') },
    { icon: Route, title: t('tour.journey.title'), body: t('tour.journey.body') },
    { icon: Settings2, title: t('tour.rules.title'), body: t('tour.rules.body') },
    {
      icon: Sparkles,
      title: now.length ? t('tour.yours.title', { count: now.length }) : t('tour.yours.clear'),
      body: firstLine ? t('tour.yours.body', { first: firstLine + (total != null ? ` (${money(total)})` : '') }) : t('tour.yours.bodyClear'),
    },
  ]
  const page = pages[at]
  const last = at === pages.length - 1

  return (
    <Slide page={page} at={at} of={pages.length}>
      <div className='grid grid-cols-2 gap-2'>
        {at === 0 ? (
          <Button variant='ghost' size='lg' className='rounded-xl' onClick={onDone}>
            {t('tour.skip')}
          </Button>
        ) : (
          <Button variant='outline' size='lg' className='rounded-xl' onClick={() => setAt(at - 1)}>
            {t('flow.back')}
          </Button>
        )}
        <Button size='lg' className='rounded-xl' onClick={() => (last ? onDone() : setAt(at + 1))}>
          {last ? t('tour.start') : t('flow.next')}
        </Button>
      </div>
    </Slide>
  )
}

function News({ onDone }: { onDone: () => void }) {
  const { t, i18n } = useTranslation()
  const release: Release = releases[0]
  const lang = i18n.language.startsWith('ar') ? 'ar' : 'en'
  return (
    <Slide page={{ icon: Gift, title: t('tour.news.title'), body: t('tour.news.body') }}>
      <ul className='grid grid-cols-1 gap-2.5 text-start'>
        {release.items.map((item, i) => (
          <li key={i} className='flex gap-3 rounded-xl bg-muted/50 p-3'>
            <Sparkles className='mt-0.5 size-4 shrink-0 text-primary' />
            <span className='text-sm'>
              <span className='font-medium'>{item.title[lang]}</span>
              <span className='block text-muted-foreground'>{item.body[lang]}</span>
            </span>
          </li>
        ))}
      </ul>
      <Button size='lg' className='w-full rounded-xl' onClick={onDone}>
        {t('tour.gotIt')}
      </Button>
    </Slide>
  )
}

/** One page: a big icon, a title, a sentence or two, progress dots, then the buttons. */
function Slide({ page, at, of, children }: { page: Page; at?: number; of?: number; children: React.ReactNode }) {
  const Icon = page.icon
  return (
    <div key={page.title} className='flex flex-col items-center gap-5 pt-2 text-center animate-in fade-in-0 slide-in-from-bottom-2'>
      <span className='flex size-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg'>
        <Icon className='size-8' />
      </span>
      <div className='space-y-2'>
        <DialogTitle className='text-xl leading-snug font-semibold'>{page.title}</DialogTitle>
        <DialogDescription className='text-sm leading-relaxed text-muted-foreground'>{page.body}</DialogDescription>
      </div>
      {of != null && of > 1 && (
        <div className='flex gap-1.5'>
          {Array.from({ length: of }).map((_, i) => (
            <span key={i} className={cn('h-1.5 rounded-full transition-all', i === at ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/25')} />
          ))}
        </div>
      )}
      <div className='grid w-full grid-cols-1 gap-3'>{children}</div>
    </div>
  )
}
