import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from '@tanstack/react-router'
import { toast } from '@/lib/toast'
import { ChangePasswordRequest } from '@/web-api-client'
import { accountApi } from '@/lib/api'
import { toAuthUser } from '@/lib/auth'
import { errorMessage } from '@/lib/handle-server-error'
import { useAuthStore } from '@/stores/auth-store'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { AuthLayout } from '../auth-layout'

export function ChangePassword() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.auth.user)
  const setUser = useAuthStore((s) => s.auth.setUser)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const forced = !!user?.mustChangePassword

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (next !== confirm) {
      setError(t('auth.passwordsDiffer'))
      return
    }
    setBusy(true)
    setError(undefined)
    try {
      const me = await accountApi.changePassword(
        new ChangePasswordRequest({ currentPassword: current, newPassword: next })
      )
      setUser(toAuthUser(me))
      toast.success(t('auth.passwordChanged'))
      navigate({ to: '/', replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <Card>
        <CardHeader>
          <CardTitle className='text-lg'>{t('auth.changePassword')}</CardTitle>
          {forced && <CardDescription>{t('auth.mustChangePassword')}</CardDescription>}
        </CardHeader>
        <CardContent>
          <form onSubmit={submit}>
            <FieldGroup>
              {error && (
                <Alert variant='destructive'>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Field>
                <FieldLabel htmlFor='current'>{t('auth.currentPassword')}</FieldLabel>
                <Input id='current' type='password' dir='ltr' className='rtl:text-right' autoComplete='current-password' required value={current} onChange={(e) => setCurrent(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor='next'>{t('auth.newPassword')}</FieldLabel>
                <Input id='next' type='password' dir='ltr' className='rtl:text-right' autoComplete='new-password' required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} />
                <FieldDescription>{t('auth.passwordRule')}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor='confirm'>{t('auth.confirmPassword')}</FieldLabel>
                <Input id='confirm' type='password' dir='ltr' className='rtl:text-right' autoComplete='new-password' required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </Field>
              <div className='flex gap-2'>
                <Button type='submit' disabled={busy} className='flex-1'>
                  {busy && <Spinner />}
                  {t('common.save')}
                </Button>
                {!forced && (
                  <Button type='button' variant='outline' onClick={() => history.back()}>
                    {t('common.cancel')}
                  </Button>
                )}
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
