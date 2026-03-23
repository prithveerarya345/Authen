// Root layout - wraps all pages
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Login System',
  description: 'A reusable login system built with Next.js',
}

import { GoogleAuthProvider } from '@/components/GoogleAuthProvider'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100">
        <GoogleAuthProvider>
          {children}
        </GoogleAuthProvider>
      </body>
    </html>
  )
}
