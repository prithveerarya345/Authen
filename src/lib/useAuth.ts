// Client-side auth hook
// Usage: const { user, isLoading, login, logout, register } = useAuth()

'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  email: string
  name: string | null
}

interface AuthState {
  user: User | null
  isLoading: boolean
  error: string | null
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  })
  const router = useRouter()

  // Check if user is logged in on mount
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setState({ user: data.user, isLoading: false, error: null })
      } else {
        setState({ user: null, isLoading: false, error: null })
      }
    } catch {
      setState({ user: null, isLoading: false, error: null })
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // Login function
  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setState(prev => ({ ...prev, isLoading: false, error: data.error }))
        return false
      }

      setState({ user: data.user, isLoading: false, error: null })
      router.push('/dashboard')
      return true
    } catch {
      setState(prev => ({ ...prev, isLoading: false, error: 'Network error' }))
      return false
    }
  }

  // Register function
  const register = async (email: string, password: string, name?: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })

      const data = await res.json()

      if (!res.ok) {
        setState(prev => ({ ...prev, isLoading: false, error: data.error }))
        return false
      }

      setState({ user: data.user, isLoading: false, error: null })
      router.push('/dashboard')
      return true
    } catch {
      setState(prev => ({ ...prev, isLoading: false, error: 'Network error' }))
      return false
    }
  }

  // Google Login function
  const googleLogin = async (credential: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      })

      const data = await res.json()

      if (!res.ok) {
        setState(prev => ({ ...prev, isLoading: false, error: data.error }))
        return false
      }

      setState({ user: data.user, isLoading: false, error: null })
      router.push('/dashboard')
      return true
    } catch {
      setState(prev => ({ ...prev, isLoading: false, error: 'Network error during Google Auth' }))
      return false
    }
  }

  // Logout function
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setState({ user: null, isLoading: false, error: null })
    router.push('/login')
  }

  // Clear error
  const clearError = () => {
    setState(prev => ({ ...prev, error: null }))
  }

  return {
    ...state,
    login,
    googleLogin,
    register,
    logout,
    clearError,
    refetch: checkAuth,
  }
}
