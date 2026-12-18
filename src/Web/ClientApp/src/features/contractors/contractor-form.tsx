import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from '@/lib/toast'
import { type ContractorDto, CreateContractorCommand, UpdateContractorCommand } from '@/web-api-client'
import { contractorsApi } from '@/lib/api'
import { problemOf } from '@/lib/handle-server-error'
import { useRefresh } from '@/lib/queries'
import { useIsAdmin } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { ToggleSwitch } from '@/components/ui/toggle-switch'

export function ContractorForm({
  open,
  onOpenChange,
  contractor,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  contractor?: ContractorDto
}) {
  const { t } = useTranslation()
  const refresh = useRefresh()
  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const [name, setName] = useState(contractor?.name ?? '')
  const [alias, setAlias] = useState(contractor?.alias ?? '')
  const [phone, setPhone] = useState(contractor?.phone ?? '')
  const [isActive, setIsActive] = useState(contractor?.isActive ?? true)
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  const save = useMutation({
    mutationFn: async () => {
      const fields = { name, alias: alias || undefined, phone: phone || undefined, isActive }
      if (contractor) {
        await contractorsApi.updateContractor(contractor.id, new UpdateContractorCommand({ ...fields, id: contractor.id }))
        return contractor.id
      }
      return contractorsApi.createContractor(new CreateContractorCommand(fields))
    },
    onSuccess: () => {
      refresh()
      toast.success(t('common.saved'))
      onOpenChange(false)
    },
    onError: (err) => setErrors(problemOf(err)?.errors ?? {}),
  })

  const remove = useMutation({
    mutationFn: () => contractorsApi.deleteContractor(contractor!.id),
    onSuccess: () => {
      refresh()
      onOpenChange(false)
      navigate({ to: '/contractors' })
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>{contractor ? t('contractors.edit') : t('contractors.new')}</DialogTitle>
        </DialogHeader>
        <form
          id='contractor-form'
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate()
          }}
        >
          <FieldGroup className='gap-4'>
            <Field>
              <FieldLabel htmlFor='c-name'>{t('contractors.name')}</FieldLabel>
              <Input id='c-name' required value={name} onChange={(e) => setName(e.target.value)} />
              {errors.name && <FieldError>{errors.name.join(' ')}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor='c-alias'>{t('contractors.alias')}</FieldLabel>
              <Input id='c-alias' value={alias} onChange={(e) => setAlias(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor='c-phone'>{t('contractors.phone')}</FieldLabel>
              <Input id='c-phone' type='tel' dir='ltr' className='rtl:text-right' value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Label className='flex items-center justify-between gap-3'>
              {t('common.active')}
              <ToggleSwitch checked={isActive} onCheckedChange={setIsActive} />
            </Label>
          </FieldGroup>
        </form>
        <DialogFooter className='gap-2'>
          {contractor && isAdmin && contractor.sites === 0 && (
            <Button variant='destructive' className='sm:me-auto' disabled={remove.isPending} onClick={() => remove.mutate()}>
              {t('common.delete')}
            </Button>
          )}
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' form='contractor-form' disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
