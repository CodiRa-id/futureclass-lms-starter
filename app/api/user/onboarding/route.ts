import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { syncUserWithSupabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { role, subject, full_name } = await request.json()

    // Validate required fields
    if (!role || !['teacher', 'student'].includes(role)) {
      return NextResponse.json(
        { error: 'Valid role is required' },
        { status: 400 }
      )
    }

    if (role === 'teacher' && !subject) {
      return NextResponse.json(
        { error: 'Subject is required for teachers' },
        { status: 400 }
      )
    }

    // Sync with Supabase
    await syncUserWithSupabase(
      clerkUser.id,
      clerkUser.emailAddresses[0]?.emailAddress || '',
      full_name || clerkUser.firstName || '',
      role as 'teacher' | 'student',
      subject || null
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Onboarding API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Return user's current onboarding status
    const metadata = clerkUser.publicMetadata || {}

    return NextResponse.json({
      has_completed_onboarding: metadata.has_completed_onboarding || false,
      role: metadata.role || null,
      subject: metadata.subject || null,
      full_name: metadata.full_name || null,
    })
  } catch (error) {
    console.error('Onboarding status API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}