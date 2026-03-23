'use client'

import { GoogleOAuthProvider } from '@react-oauth/google'
import React from 'react'

export function GoogleAuthProvider({ children }: { children: React.ReactNode }) {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

    if (!clientId) {
        console.warn('Google Client ID is not set. Google Sign-in will not work.')
    }

    return (
        <GoogleOAuthProvider clientId={clientId || 'missing-client-id'}>
            {children}
        </GoogleOAuthProvider>
    )
}
