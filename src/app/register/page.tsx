// Register page
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button, Input, Card, Alert } from '@/components'
import { useAuth } from '@/lib/useAuth'
import { GoogleLogin } from '@react-oauth/google'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const { register, googleLogin, isLoading, error, clearError } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError('')

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }

    await register(email, password, name)
  }

  const displayError = localError || error

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card title="Create Account" className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          {displayError && <Alert type="error" message={displayError} />}

          <Input
            label="Name (optional)"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            autoComplete="name"
          />

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              clearError()
              setLocalError('')
            }}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              clearError()
              setLocalError('')
            }}
            placeholder="At least 6 characters"
            required
            autoComplete="new-password"
          />

          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              setLocalError('')
            }}
            placeholder="Confirm your password"
            required
            autoComplete="new-password"
          />

          <Button type="submit" isLoading={isLoading} className="w-full">
            Create Account
          </Button>
        </form>

        <div className="my-6 flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-gray-300 after:mt-0.5 after:flex-1 after:border-t after:border-gray-300">
          <p className="mx-4 mb-0 text-center text-sm font-semibold text-gray-500">
            OR
          </p>
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            text="signup_with"
            onSuccess={(credentialResponse) => {
              if (credentialResponse.credential) {
                googleLogin(credentialResponse.credential)
              }
            }}
            onError={() => {
              console.error('Sign Up Failed')
            }}
          />
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  )
}
