'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SignInButton, SignUpButton, useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { BookOpen, GraduationCap, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function RoleSelectionPage() {
  const [selectedRole, setSelectedRole] = useState<'teacher' | 'student'>('student')
  const router = useRouter()
  const { isSignedIn } = useUser()

  // If already signed in, redirect to onboarding
  if (isSignedIn) {
    router.push('/onboarding')
    return null
  }

  const handleRoleSelect = (value: string) => {
    setSelectedRole(value as 'teacher' | 'student')
  }

  const getSignUpUrl = () => {
    const baseUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up'
    return `${baseUrl}?role=${selectedRole}`
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <BookOpen className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to FutureClass
          </h1>
          <p className="text-gray-600">
            Choose your role to get started with AI-powered learning
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>I am a...</CardTitle>
            <CardDescription>
              Select your role to personalize your experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <RadioGroup
              value={selectedRole}
              onValueChange={handleRoleSelect}
              className="space-y-4"
            >
              <div
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-colors",
                  selectedRole === 'student'
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
                onClick={() => handleRoleSelect('student')}
              >
                <RadioGroupItem value="student" id="student" className="sr-only" />
                <GraduationCap className="h-6 w-6 text-blue-600" />
                <div className="flex-1">
                  <Label htmlFor="student" className="text-base font-medium cursor-pointer">
                    Student
                  </Label>
                  <p className="text-sm text-gray-600">
                    Join classes, take quizzes, and track your progress
                  </p>
                </div>
              </div>

              <div
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-colors",
                  selectedRole === 'teacher'
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
                onClick={() => handleRoleSelect('teacher')}
              >
                <RadioGroupItem value="teacher" id="teacher" className="sr-only" />
                <Users className="h-6 w-6 text-green-600" />
                <div className="flex-1">
                  <Label htmlFor="teacher" className="text-base font-medium cursor-pointer">
                    Teacher
                  </Label>
                  <p className="text-sm text-gray-600">
                    Create classes, generate quizzes, and monitor student progress
                  </p>
                </div>
              </div>
            </RadioGroup>

            <div className="space-y-3">
              <SignUpButton mode="modal" forceRedirectUrl={getSignUpUrl()}>
                <Button className="w-full" size="lg">
                  Continue as {selectedRole === 'teacher' ? 'Teacher' : 'Student'}
                </Button>
              </SignUpButton>

              <div className="text-center">
                <span className="text-sm text-gray-600">
                  Already have an account?{' '}
                </span>
                <SignInButton mode="modal">
                  <Button variant="link" className="p-0 h-auto text-sm">
                    Sign in
                  </Button>
                </SignInButton>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}