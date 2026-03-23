import { NextRequest, NextResponse } from 'next/server'
import { OAuth2Client } from 'google-auth-library'
import { db } from '@/lib/db'
import { createToken, setAuthCookie } from '@/lib/auth'

const client = new OAuth2Client(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)

export async function POST(request: NextRequest) {
  try {
    const { credential } = await request.json()

    if (!credential) {
      return NextResponse.json(
        { error: 'No credential provided' },
        { status: 400 }
      )
    }

    // Verify the Google ID token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()

    if (!payload || !payload.email) {
      return NextResponse.json(
        { error: 'Invalid Google token payload' },
        { status: 400 }
      )
    }

    const { email, name, sub: googleId } = payload

    // Check if user exists
    let user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!user) {
      // Create new user for google auth
      user = await db.user.create({
        data: {
          email: email.toLowerCase(),
          name: name || '',
          googleId,
          authProvider: 'google',
        },
      })
    } else {
      // If user exists but lacks googleId, optionally link them
      if (!user.googleId) {
        user = await db.user.update({
          where: { email: email.toLowerCase() },
          data: { googleId, authProvider: 'google' },
        })
      }
    }

    // Create JWT token and set cookie (like login route does)
    const token = await createToken({
      id: user.id,
      email: user.email,
      name: user.name,
    })

    await setAuthCookie(token)

    return NextResponse.json({
      message: 'Google login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    console.error('Google Auth Error:', error)
    return NextResponse.json(
      { error: 'Something went wrong during Google Auth' },
      { status: 500 }
    )
  }
}
