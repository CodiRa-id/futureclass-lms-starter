'use client'

import { useUser } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { UserMetadata } from '@/lib/auth'

export interface AuthUser {
  isLoaded: boolean
  isSignedIn: boolean
  role: 'teacher' | 'student' | null
  subject: string | null
  hasCompletedOnboarding: boolean
  profile: any | null
  displayName: string
  avatarUrl: string | null
}

export function useAuth() {
  const { user, isLoaded, isSignedIn } = useUser()
  const [authUser, setAuthUser] = useState<AuthUser>({
    isLoaded: false,
    isSignedIn: false,
    role: null,
    subject: null,
    hasCompletedOnboarding: false,
    profile: null,
    displayName: '',
    avatarUrl: null
  })

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn || !user) {
      setAuthUser({
        isLoaded: true,
        isSignedIn: false,
        role: null,
        subject: null,
        hasCompletedOnboarding: false,
        profile: null,
        displayName: '',
        avatarUrl: null
      })
      return
    }

    const metadata = user.publicMetadata as UserMetadata
    const displayName = user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.firstName || user.emailAddresses[0]?.emailAddress || 'User'

    setAuthUser({
      isLoaded: true,
      isSignedIn: true,
      role: metadata.role || 'student',
      subject: metadata.subject || null,
      hasCompletedOnboarding: metadata.has_completed_onboarding || false,
      profile: null, // Would need separate API call to get Supabase profile
      displayName,
      avatarUrl: user.imageUrl || null
    })
  }, [user, isLoaded, isSignedIn])

  return authUser
}

export function useTeacher() {
  const auth = useAuth()

  return {
    ...auth,
    isTeacher: auth.role === 'teacher',
    isStudent: auth.role === 'student'
  }
}

export function useStudent() {
  const auth = useAuth()

  return {
    ...auth,
    isStudent: auth.role === 'student',
    isTeacher: auth.role === 'teacher'
  }
}