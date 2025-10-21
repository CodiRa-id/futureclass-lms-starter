'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { GraduationCap, Users, BookOpen, ArrowRight, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const SUBJECTS = [
  { value: 'mathematics', label: 'Mathematics' },
  { value: 'science', label: 'Science' },
  { value: 'english', label: 'English' },
  { value: 'history', label: 'History' },
  { value: 'computer-science', label: 'Computer Science' },
  { value: 'art', label: 'Art' },
  { value: 'physical-education', label: 'Physical Education' },
  { value: 'music', label: 'Music' },
  { value: 'foreign-language', label: 'Foreign Language' },
  { value: 'business', label: 'Business' },
]

export default function OnboardingPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  // Form state
  const [role, setRole] = useState<'teacher' | 'student'>('student')
  const [subject, setSubject] = useState('')
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    if (!isLoaded) return

    if (!user) {
      router.push('/sign-in')
      return
    }

    // Check if user has already completed onboarding
    const metadata = user.publicMetadata as any
    if (metadata?.has_completed_onboarding) {
      router.push('/dashboard')
      return
    }

    // Pre-fill role from URL params or metadata
    const urlParams = new URLSearchParams(window.location.search)
    const urlRole = urlParams.get('role') as 'teacher' | 'student'
    if (urlRole && (urlRole === 'teacher' || urlRole === 'student')) {
      setRole(urlRole)
    } else if (metadata?.role) {
      setRole(metadata.role)
    }

    // Pre-fill name
    if (user.firstName && user.lastName) {
      setFullName(`${user.firstName} ${user.lastName}`)
    } else if (user.firstName) {
      setFullName(user.firstName)
    }
  }, [user, isLoaded, router])

  const handleSubmit = async () => {
    if (!user) return

    setIsLoading(true)

    try {
      // Update Clerk metadata
      await user.update({
        publicMetadata: {
          ...user.publicMetadata,
          role,
          subject: role === 'teacher' ? subject : null,
          has_completed_onboarding: true,
          full_name: fullName,
        }
      })

      // Also update Supabase profile via API
      const response = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role,
          subject: role === 'teacher' ? subject : null,
          full_name: fullName,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update profile')
      }

      // Redirect to appropriate dashboard
      router.push(`/dashboard/${role}`)
    } catch (error) {
      console.error('Onboarding error:', error)
      // Show error message to user
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1)
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  if (!isLoaded || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        {/* Progress indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((stepNum) => (
              <div
                key={stepNum}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors",
                  step >= stepNum
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 bg-white text-gray-400"
                )}
              >
                {step > stepNum ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="text-sm font-medium">{stepNum}</span>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>Welcome</span>
            <span>Role</span>
            <span>Complete</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && <GraduationCap className="h-5 w-5" />}
              {step === 2 && role === 'teacher' && <Users className="h-5 w-5" />}
              {step === 2 && role === 'student' && <BookOpen className="h-5 w-5" />}
              {step === 3 && <Check className="h-5 w-5" />}
              Complete Your Profile
            </CardTitle>
            <CardDescription>
              {step === 1 && "Let's get started with your basic information"}
              {step === 2 && role === 'teacher' && "Tell us about your teaching specialization"}
              {step === 2 && role === 'student' && "Almost there! Let's set up your student profile"}
              {step === 3 && "Review your information and get started"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>I am a...</Label>
                  <RadioGroup
                    value={role}
                    onValueChange={(value) => setRole(value as 'teacher' | 'student')}
                    className="mt-2 space-y-3"
                  >
                    <div className="flex items-center space-x-3 p-3 rounded-lg border">
                      <RadioGroupItem value="student" id="student" />
                      <Label htmlFor="student" className="flex-1 cursor-pointer">
                        <div className="font-medium">Student</div>
                        <div className="text-sm text-gray-600">
                          Join classes and track my learning progress
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-lg border">
                      <RadioGroupItem value="teacher" id="teacher" />
                      <Label htmlFor="teacher" className="flex-1 cursor-pointer">
                        <div className="font-medium">Teacher</div>
                        <div className="text-sm text-gray-600">
                          Create classes and manage student learning
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            )}

            {step === 2 && role === 'teacher' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="subject">Primary Subject</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your primary subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map((subj) => (
                        <SelectItem key={subj.value} value={subj.value}>
                          {subj.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-600 mt-1">
                    This helps us personalize your experience and generate relevant content
                  </p>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Teacher Benefits</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• AI-powered quiz generation</li>
                    <li>• Student performance analytics</li>
                    <li>• Automated grading and feedback</li>
                    <li>• Interactive learning materials</li>
                  </ul>
                </div>
              </div>
            )}

            {step === 2 && role === 'student' && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">Student Features</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Personalized learning paths</li>
                    <li>• Interactive quizzes and assessments</li>
                    <li>• Progress tracking and analytics</li>
                    <li>• AI-powered recommendations</li>
                  </ul>
                </div>

                <div className="p-4 bg-amber-50 rounded-lg">
                  <h4 className="font-medium text-amber-900 mb-2">Getting Started</h4>
                  <p className="text-sm text-amber-800">
                    After completing setup, you can join classes using a class code provided by your teacher.
                  </p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                  <h4 className="font-medium">Review Your Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{fullName || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Role:</span>
                      <span className="font-medium capitalize">{role}</span>
                    </div>
                    {role === 'teacher' && subject && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subject:</span>
                        <span className="font-medium">
                          {SUBJECTS.find(s => s.value === subject)?.label || subject}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">
                    🎉 You're all set!
                  </h4>
                  <p className="text-sm text-green-800">
                    Click "Get Started" to access your personalized dashboard and begin your FutureClass journey.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={prevStep}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Back
                </Button>
              )}

              {step < 3 ? (
                <Button
                  onClick={nextStep}
                  disabled={
                    (step === 1 && !fullName.trim()) ||
                    (step === 2 && role === 'teacher' && !subject)
                  }
                  className="flex-1"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1"
                >
                  {isLoading ? 'Setting up...' : 'Get Started'}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}