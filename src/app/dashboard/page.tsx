// Protected dashboard page
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Card } from '@/components'
import { useAuth } from '@/lib/useAuth'

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login')
    }
  }, [user, isLoading, router])

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Don't render if not logged in (will redirect)
  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <Button variant="secondary" onClick={logout}>
            Sign Out
          </Button>
        </div>

        {/* Welcome Card */}
        <Card className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Welcome{user.name ? `, ${user.name}` : ''}!
          </h2>
          <p className="text-gray-600">
            You are logged in as <span className="font-medium">{user.email}</span>
          </p>
        </Card>

        {/* User Info Card */}
        <Card title="Your Profile">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">User ID</label>
              <p className="text-gray-900 font-mono text-sm">{user.id}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <p className="text-gray-900">{user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Name</label>
              <p className="text-gray-900">{user.name || 'Not set'}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
