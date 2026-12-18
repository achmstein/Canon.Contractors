import { type IMeDto, SignInRequest } from '@/web-api-client'
import { accountApi } from '@/lib/api'
import { type AuthUser, type Role } from '@/stores/auth-store'

export const toAuthUser = (me: IMeDto): AuthUser => ({
  id: me.id,
  userName: me.userName,
  displayName: me.displayName,
  role: me.role as Role,
  mustChangePassword: me.mustChangePassword,
  engineerId: me.engineerId ?? undefined,
})

export async function signIn(userName: string, password: string) {
  return toAuthUser(await accountApi.signIn(new SignInRequest({ userName, password })))
}

export async function signOut() {
  await accountApi.signOut()
}

/** The session's user, or null when there is no session (the call answers 401). */
export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const me = await accountApi.getMe()
    return me.userName ? toAuthUser(me) : null
  } catch {
    return null
  }
}
