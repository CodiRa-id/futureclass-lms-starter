import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// Helper function to create a Supabase client for server-side operations
export const createSupabaseServerClient = () => {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  )
}

// Helper function to get current user from Clerk and sync with Supabase
export const syncUserWithSupabase = async (
  clerkId: string,
  email: string,
  fullName?: string,
  role?: 'teacher' | 'student',
  subject?: string
) => {
  try {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('clerk_id', clerkId)
      .single()

    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from('profiles')
        .update({
          email,
          full_name: fullName,
          role: role || existingProfile.role,
          subject: subject || existingProfile.subject,
          updated_at: new Date().toISOString(),
        })
        .eq('clerk_id', clerkId)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Create new profile
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          clerk_id: clerkId,
          email,
          full_name: fullName,
          role: role || 'student',
          subject,
        })
        .select()
        .single()

      if (error) throw error
      return data
    }
  } catch (error) {
    console.error('Error syncing user with Supabase:', error)
    throw error
  }
}

// Helper function to get current user profile
export const getCurrentUserProfile = async (clerkId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('clerk_id', clerkId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error getting user profile:', error)
    return null
  }
}

// Helper function to check if user is a teacher
export const isTeacher = async (clerkId: string): Promise<boolean> => {
  try {
    const profile = await getCurrentUserProfile(clerkId)
    return profile?.role === 'teacher'
  } catch {
    return false
  }
}

// Helper function to check if user is a student
export const isStudent = async (clerkId: string): Promise<boolean> => {
  try {
    const profile = await getCurrentUserProfile(clerkId)
    return profile?.role === 'student'
  } catch {
    return false
  }
}

// Helper function to get user's classes (teacher or student)
export const getUserClasses = async (clerkId: string) => {
  try {
    const profile = await getCurrentUserProfile(clerkId)
    if (!profile) return []

    if (profile.role === 'teacher') {
      // Get classes taught by this teacher
      const { data, error } = await supabase
        .from('classes')
        .select(`
          *,
          subject:subjects(*),
          enrollments(count),
          _count: enrollments(count)
        `)
        .eq('teacher_id', profile.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    } else {
      // Get classes enrolled by this student
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          class:classes(
            *,
            subject:subjects(*),
            teacher:profiles(id, full_name, email)
          )
        `)
        .eq('student_id', profile.id)
        .order('enrolled_at', { ascending: false })

      if (error) throw error
      return data.map(enrollment => enrollment.class)
    }
  } catch (error) {
    console.error('Error getting user classes:', error)
    return []
  }
}