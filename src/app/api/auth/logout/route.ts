// POST /api/auth/logout - End user session
import { NextResponse } from 'next/server'
import { removeAuthCookie } from '@/lib/auth'

export async function POST() {
  await removeAuthCookie()

  return NextResponse.json({ message: 'Logged out successfully' })
}
