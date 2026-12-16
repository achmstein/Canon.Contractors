import { create } from 'zustand'

export type Role = 'Admin' | 'Editor' | 'Viewer'

export interface AuthUser {
  id: string
  userName: string
  displayName: string
  role: Role
  mustChangePassword: boolean
}

interface AuthState {
  auth: {
    user: AuthUser | null
    isAuthenticated: boolean
    setUser: (user: AuthUser | null) => void
    reset: () => void
  }
}

export const useAuthStore = create<AuthState>()((set) => ({
  auth: {
    user: null,
    isAuthenticated: false,
    setUser: (user) => set((s) => ({ auth: { ...s.auth, user, isAuthenticated: !!user } })),
    reset: () => set((s) => ({ auth: { ...s.auth, user: null, isAuthenticated: false } })),
  },
}))

/** Whether the signed-in person may change data (Admin, Editor) or only read it (Viewer). */
export function useCanEdit() {
  const role = useAuthStore((s) => s.auth.user?.role)
  return role === 'Admin' || role === 'Editor'
}

export function useIsAdmin() {
  return useAuthStore((s) => s.auth.user?.role) === 'Admin'
}
