'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Users, Plus, CheckCircle, AlertCircle, BookOpen, Calendar, User } from 'lucide-react'
import { useUser } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { ClassWithDetails } from '@/types/database'
import { cn } from '@/lib/utils'

interface ClassEnrollmentProps {
  onEnrollmentSuccess?: (classData: ClassWithDetails) => void
}

export function ClassEnrollment({ onEnrollmentSuccess }: ClassEnrollmentProps) {
  const { isLoaded, isSignedIn, isStudent } = useUser()
  const [classCode, setClassCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [enrolledClass, setEnrolledClass] = useState<ClassWithDetails | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isLoaded || !isSignedIn || !isStudent) {
      setError('Only students can join classes')
      return
    }

    if (!classCode.trim()) {
      setError('Please enter a class code')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Find class by code
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select(`
          *,
          subject:subjects(*),
          teacher:profiles(id, full_name, email)
        `)
        .eq('class_code', classCode.trim().toUpperCase())
        .eq('is_active', true)
        .single()

      if (classError || !classData) {
        setError('Invalid class code or class is not active')
        setIsLoading(false)
        return
      }

      // Check if already enrolled
      const { data: existingEnrollment } = await supabase
        .from('enrollments')
        .select('*')
        .eq('class_id', classData.id)
        .eq('student_id', (await supabase
          .from('profiles')
          .select('id')
          .eq('clerk_id', useUser().user?.id)
          .single()
        ).data?.id || '')
        .single()

      if (existingEnrollment) {
        setError('You are already enrolled in this class')
        setIsLoading(false)
        return
      }

      // Check if class is full
      const { data: enrollmentCount } = await supabase
        .from('enrollments')
        .select('count', { count: 'exact' })
        .eq('class_id', classData.id)

      if (enrollmentCount && enrollmentCount.length >= classData.max_students) {
        setError('This class is already full')
        setIsLoading(false)
        return
      }

      // Get student profile
      const { data: studentProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('clerk_id', useUser().user?.id)
        .single()

      if (!studentProfile) {
        setError('Student profile not found')
        setIsLoading(false)
        return
      }

      // Enroll in class
      const { error: enrollmentError } = await supabase
        .from('enrollments')
        .insert({
          class_id: classData.id,
          student_id: studentProfile.id,
          enrolled_at: new Date().toISOString()
        })

      if (enrollmentError) {
        setError('Failed to enroll in class. Please try again.')
        setIsLoading(false)
        return
      }

      // Get enrollment count for the class
      const { data: updatedEnrollmentCount } = await supabase
        .from('enrollments')
        .select('count', { count: 'exact' })
        .eq('class_id', classData.id)

      const classWithCount = {
        ...classData,
        _count: {
          enrollments: updatedEnrollmentCount?.length || 0
        }
      } as ClassWithDetails

      setEnrolledClass(classWithCount)
      setClassCode('')
      onEnrollmentSuccess?.(classWithCount)

    } catch (error) {
      console.error('Enrollment error:', error)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setClassCode('')
    setError(null)
    setEnrolledClass(null)
    setIsOpen(false)
  }

  if (!isLoaded || !isSignedIn || !isStudent) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-6 text-center">
          <Users className="h-12 w-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Sign In Required</h3>
          <p className="text-slate-400">
            Please sign in as a student to join classes
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Join Class
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Join a Class
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Enter the class code provided by your teacher
          </DialogDescription>
        </DialogHeader>

        {!enrolledClass ? (
          <form onSubmit={handleJoinClass} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="classCode">Class Code</Label>
              <Input
                id="classCode"
                type="text"
                value={classCode}
                onChange={(e) => {
                  setClassCode(e.target.value.toUpperCase())
                  if (error) setError(null)
                }}
                placeholder="e.g., MATH101"
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                maxLength={10}
              />
              <p className="text-xs text-slate-400">
                Class codes are typically 6-10 characters long
              </p>
            </div>

            {error && (
              <Alert className="bg-red-500/10 border-red-500/30">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-red-400">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={isLoading || !classCode.trim()}
              >
                {isLoading ? 'Joining...' : 'Join Class'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Successfully Joined!
              </h3>
              <p className="text-slate-400">
                You've been enrolled in {enrolledClass.title}
              </p>
            </div>

            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-white">{enrolledClass.title}</h4>
                    <p className="text-sm text-slate-400">{enrolledClass.subject?.name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-300">
                        {enrolledClass.teacher?.full_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-300">
                        {enrolledClass._count?.enrollments || 0} students
                      </span>
                    </div>
                  </div>

                  {enrolledClass.description && (
                    <p className="text-sm text-slate-400">
                      {enrolledClass.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <Badge variant="default" className="bg-green-600">
                      Active
                    </Badge>
                    <span className="text-xs text-slate-400 font-mono">
                      {enrolledClass.class_code}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={resetForm}
                className="flex-1"
              >
                Join Another Class
              </Button>
              <Button
                onClick={() => {
                  resetForm()
                  // Navigate to class details or dashboard
                  window.location.href = '/dashboard/student'
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// Class Discovery Component
export function ClassDiscovery() {
  const [discoverableClasses, setDiscoverableClasses] = useState<ClassWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const loadDiscoverableClasses = async () => {
    setIsLoading(true)
    try {
      // This would typically fetch public or discoverable classes
      // For now, return empty array as classes are private by code
      setDiscoverableClasses([])
    } catch (error) {
      console.error('Error loading classes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Discover Classes
        </CardTitle>
        <CardDescription className="text-slate-400">
          Browse available classes to join
        </CardDescription>
      </CardHeader>
      <CardContent>
        {discoverableClasses.length > 0 ? (
          <div className="space-y-4">
            {discoverableClasses.map((cls) => (
              <div
                key={cls.id}
                className="p-4 bg-slate-700 rounded-lg border border-slate-600"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-white">{cls.title}</h4>
                    <p className="text-sm text-slate-400">{cls.subject?.name}</p>
                  </div>
                  <Badge variant="outline" className="text-blue-400 border-blue-400">
                    {cls._count?.enrollments || 0} students
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-400 mb-3">
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    <span>{cls.teacher?.full_name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(cls.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                {cls.description && (
                  <p className="text-sm text-slate-300 mb-3">
                    {cls.description}
                  </p>
                )}
                <ClassEnrollment />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">
              Classes are private and require a class code to join
            </p>
            <p className="text-sm text-slate-500">
              Ask your teacher for the class code to join their class
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}