import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { Pencil, Plus } from 'lucide-react'
import { toast } from '@/lib/toast'
import { CreateEngineerCommand, type EngineerDto, UpdateEngineerCommand } from '@/web-api-client'
import { engineersApi } from '@/lib/api'
import { problemOf } from '@/lib/handle-server-error'
import { useEngineers, useRefresh } from '@/lib/queries'
import { useCanEdit, useIsAdmin } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { ToggleSwitch } from '@/components/ui/toggle-switch'
import { StatusBadge } from '@/components/status-badge'

export function Engineers() {
  const { t } = useTranslation()
  const canEdit = useCanEdit()
  const engineers = useEngineers()
  const [editing, setEditing] = useState<EngineerDto | 'new'>()

  return (
    <div className='space-y-3'>
      {canEdit && (
        <Button onClick={() => setEditing('new')}>
          <Plus />
          {t('engineers.new')}
        </Button>
      )}
      <ul className='divide-y divide-border/70 overflow-hidden rounded-2xl border bg-card'>
        {(engineers.data ?? []).map((e) => (
          <li key={e.id} className='flex items-center gap-3 px-4 py-3'>
            <div className='min-w-0 flex-1'>
              <div className='flex items-center gap-2'>
                <span className='truncate font-medium'>{e.name}</span>
                {!e.isActive && <StatusBadge tone='neutral'>{t('common.inactive')}</StatusBadge>}
              </div>
              <div className='text-xs text-muted-foreground'>{t('sites.count', { count: e.sites })}</div>
            </div>
            {canEdit && (
              <Button variant='ghost' size='icon' aria-label={t('common.edit')} onClick={() => setEditing(e)}>
                <Pencil />
              </Button>
            )}
          </li>
        ))}
      </ul>
      {editing && (
        <EngineerForm engineer={editing === 'new' ? undefined : editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  )
}

function EngineerForm({ engineer, onClose }: { engineer?: EngineerDto; onClose: () => void }) {
  const { t } = useTranslation()
  const refresh = useRefresh()
  const isAdmin = useIsAdmin()
  const [name, setName] = useState(engineer?.name ?? '')
  const [isActive, setIsActive] = useState(engineer?.isActive ?? true)
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  const save = useMutation({
    mutationFn: async () => {
      if (engineer) await engineersApi.updateEngineer(engineer.id, new UpdateEngineerCommand({ id: engineer.id, name, isActive }))
      else await engineersApi.createEngineer(new CreateEngineerCommand({ name, isActive }))
    },
    onSuccess: () => {
      refresh()
      toast.success(t('common.saved'))
      onClose()
    },
    onError: (err) => setErrors(problemOf(err)?.errors ?? {}),
  })

  const remove = useMutation({
    mutationFn: () => engineersApi.deleteEngineer(engineer!.id),
    onSuccess: () => {
      refresh()
      onClose()
    },
  })

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>{engineer ? t('engineers.edit') : t('engineers.new')}</DialogTitle>
        </DialogHeader>
        <form
          id='engineer-form'
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate()
          }}
        >
          <FieldGroup className='gap-4'>
            <Field>
              <FieldLabel htmlFor='e-name'>{t('engineers.name')}</FieldLabel>
              <Input id='e-name' required autoFocus value={name} onChange={(e) => setName(e.target.value)} />
              {errors.name && <FieldError>{errors.name.join(' ')}</FieldError>}
            </Field>
            <Label className='flex items-center justify-between gap-3'>
              {t('common.active')}
              <ToggleSwitch checked={isActive} onCheckedChange={setIsActive} />
            </Label>
          </FieldGroup>
        </form>
        <DialogFooter className='gap-2'>
          {engineer && isAdmin && engineer.sites === 0 && (
            <Button variant='destructive' className='sm:me-auto' disabled={remove.isPending} onClick={() => remove.mutate()}>
              {t('common.delete')}
            </Button>
          )}
          <Button variant='outline' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' form='engineer-form' disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
