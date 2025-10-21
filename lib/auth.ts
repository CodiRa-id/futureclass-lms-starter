import { currentUser } from '@clerk/nextjs/server'
import { syncUserWithSupabase, getCurrentUserProfile } from './supabase'
import { redirect } from 'next/navigation'

export interface UserMetadata {
  role: 'teacher' | 'student'
  subject?: string
  has_completed_onboarding: boolean
}

/**
 * Get current user with Clerk and sync with Supabase
 */
export async function getCurrentUser() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    return null
  }

  // Sync user with Supabase
  const metadata = clerkUser.publicMetadata as UserMetadata
  await syncUserWithSupabase(
    clerkUser.id,
    clerkUser.emailAddresses[0]?.emailAddress || '',
    clerkUser.firstName && clerkUser.lastName
      ? `${clerkUser.firstName} ${clerkUser.lastName}`
      : clerkUser.firstName || '',
    metadata.role || 'student',
    metadata.subject
  )

  return {
    clerkUser,
    profile: await getCurrentUserProfile(clerkUser.id),
    metadata: {
      role: metadata.role || 'student',
      subject: metadata.subject,
      has_completed_onboarding: metadata.has_completed_onboarding || false
    }
  }
}

/**
 * Require authentication - redirect to sign-in if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return user
}

/**
 * Require specific role - redirect if user doesn't have required role
 */
export async function requireRole(role: 'teacher' | 'student') {
  const user = await requireAuth()

  if (user.metadata.role !== role) {
    redirect(`/dashboard/${role}`)
  }

  return user
}

/**
 * Require teacher role
 */
export async function requireTeacher() {
  return requireRole('teacher')
}

/**
 * Require student role
 */
export async function requireStudent() {
  return requireRole('student')
}

/**
 * Check if current user is a teacher
 */
export async function isCurrentUserTeacher(): Promise<boolean> {
  const user = await getCurrentUser()
  return user?.metadata.role === 'teacher'
}

/**
 * Check if current user is a student
 */
export async function isCurrentUserStudent(): Promise<boolean> {
  const user = await getCurrentUser()
  return user?.metadata.role === 'student'
}

/**
 * Update user metadata in Clerk
 */
export async function updateUserMetadata(metadata: Partial<UserMetadata>) {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    throw new Error('User not authenticated')
  }

  try {
    // Update Clerk metadata
    await clerkUser.update({
      publicMetadata: {
        ...clerkUser.publicMetadata,
        ...metadata
      }
    })

    // Update Supabase profile if needed
    if (metadata.role || metadata.subject) {
      await syncUserWithSupabase(
        clerkUser.id,
        clerkUser.emailAddresses[0]?.emailAddress || '',
        clerkUser.firstName && clerkUser.lastName
          ? `${clerkUser.firstName} ${clerkUser.lastName}`
          : clerkUser.firstName || '',
        metadata.role || (clerkUser.publicMetadata as UserMetadata).role,
        metadata.subject
      )
    }

    return true
  } catch (error) {
    console.error('Error updating user metadata:', error)
    throw error
  }
}

/**
 * Complete user onboarding
 */
export async function completeOnboarding(role: 'teacher' | 'student', subject?: string) {
  const metadata: Partial<UserMetadata> = {
    role,
    has_completed_onboarding: true
  }

  if (role === 'teacher' && subject) {
    metadata.subject = subject
  }

  return updateUserMetadata(metadata)
}

/**
 * Get user's display name
 */
export async function getUserDisplayName(): Promise<string> {
  const user = await getCurrentUser()

  if (!user) {
    return 'Guest'
  }

  if (user.profile?.full_name) {
    return user.profile.full_name
  }

  if (user.clerkUser.firstName && user.clerkUser.lastName) {
    return `${user.clerkUser.firstName} ${user.clerkUser.lastName}`
  }

  if (user.clerkUser.firstName) {
    return user.clerkUser.firstName
  }

  return user.clerkUser.emailAddresses[0]?.emailAddress || 'User'
}

/**
 * Get user's avatar URL
 */
export async function getUserAvatarUrl(): Promise<string | null> {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  return user.profile?.avatar_url || user.clerkUser.imageUrl || null
}