import { create } from 'zustand'
import type { IUser, Role } from '../types'

interface AuthState {
  user: IUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: IUser) => void
  setToken: (token: string) => void
  login: (user: IUser, token: string) => void
  logout: () => void
  updateUser: (updates: Partial<IUser>) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  setUser: (user) => set({ user }),
  setToken: (token) => {
    localStorage.setItem('token', token)
    set({ token, isAuthenticated: true })
  },
  login: (user, token) => {
    localStorage.setItem('token', token)
    set({ user, token, isAuthenticated: true })
  },
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
  setLoading: (isLoading) => set({ isLoading }),
}))

export const useRole = (): Role | null => {
  const user = useAuthStore((s) => s.user)
  return user?.role ?? null
}

export const useIsAuthenticated = (): boolean => {
  return useAuthStore((s) => s.isAuthenticated)
}
