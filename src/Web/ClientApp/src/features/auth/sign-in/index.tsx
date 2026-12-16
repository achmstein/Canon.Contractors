import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { signIn } from '@/lib/auth'
import { errorMessage } from '@/lib/handle-server-error'
import { useAuthStore } from '@/stores/auth-store'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { AuthLayout } from '../auth-layout'

export function SignIn() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })
  const setUser = useAuthStore((s) => s.auth.setUser)
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      const user = await signIn(userName, password)
      setUser(user)
      if (user.mustChangePassword) navigate({ to: '/change-password', replace: true })
      else navigate({ to: redirect && redirect.startsWith('/') ? redirect : '/', replace: true })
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
          <CardTitle className='text-lg'>{t('auth.signIn')}</CardTitle>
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
                <FieldLabel htmlFor='userName'>{t('auth.userName')}</FieldLabel>
                <Input
                  id='userName'
                  dir='ltr' className='rtl:text-right'
                  autoComplete='username'
                  autoFocus
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='password'>{t('auth.password')}</FieldLabel>
                <Input
                  id='password'
                  type='password'
                  dir='ltr' className='rtl:text-right'
                  autoComplete='current-password'
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Button type='submit' disabled={busy} className='w-full'>
                {busy && <Spinner />}
                {t('auth.signIn')}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
