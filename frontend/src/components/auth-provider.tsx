'use client'

import { useAuthStore } from '@/lib/auth-store'
import { useEffect } from 'react'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isLoading, setLoading } = useAuthStore()

  useEffect(() => {
    // Initialize auth state
    setLoading(false)
  }, [setLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return <>{children}</>
}
