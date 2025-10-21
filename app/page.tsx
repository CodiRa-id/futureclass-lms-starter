import { redirect } from 'next/navigation'
import { currentUser } from '@clerk/nextjs/server'
import { SignInButton, SignUpButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, GraduationCap, Users, Brain, BarChart3, Zap } from 'lucide-react'
import Link from 'next/link'

export default async function Home() {
  const user = await currentUser()

  // If user is signed in, redirect to appropriate dashboard
  if (user) {
    const metadata = user.publicMetadata as any
    const role = metadata?.role || 'student'
    const hasCompletedOnboarding = metadata?.has_completed_onboarding || false

    if (!hasCompletedOnboarding) {
      redirect('/onboarding')
    } else {
      redirect(`/dashboard/${role}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-blue-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">FutureClass</h1>
            </div>
            <div className="flex items-center space-x-4">
              <SignInButton mode="modal">
                <Button variant="ghost" className="text-white hover:text-blue-300">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Get Started
                </Button>
              </SignUpButton>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              AI-Powered Learning
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                {' '}Reimagined
              </span>
            </h1>
            <p className="text-xl text-blue-200 mb-8 max-w-3xl mx-auto">
              Transform education with intelligent quiz generation, personalized learning paths,
              and real-time analytics for teachers and students.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/sign-up/role-selection">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-3">
                  Start Free Trial
                  <Zap className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <SignInButton mode="modal">
                <Button size="lg" variant="outline" className="border-blue-400 text-blue-300 hover:bg-blue-800 text-lg px-8 py-3">
                  Sign In
                </Button>
              </SignInButton>
            </div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Built for Modern Education
            </h2>
            <p className="text-xl text-blue-200">
              Powerful features designed for teachers and students
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Teacher Features */}
            <Card className="bg-slate-800 border-blue-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Users className="h-6 w-6 text-blue-400" />
                  For Teachers
                </CardTitle>
                <CardDescription className="text-blue-200">
                  Empower your teaching with AI-driven tools
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Brain className="h-5 w-5 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">AI Quiz Generation</h4>
                    <p className="text-sm text-blue-200">
                      Generate comprehensive quizzes from any topic in seconds
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BarChart3 className="h-5 w-5 text-purple-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">Advanced Analytics</h4>
                    <p className="text-sm text-blue-200">
                      Track student progress and identify learning gaps
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">Smart Grading</h4>
                    <p className="text-sm text-blue-200">
                      Automated grading with detailed feedback and insights
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Student Features */}
            <Card className="bg-slate-800 border-blue-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <GraduationCap className="h-6 w-6 text-cyan-400" />
                  For Students
                </CardTitle>
                <CardDescription className="text-blue-200">
                  Learn smarter with personalized experiences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Brain className="h-5 w-5 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">Personalized Learning</h4>
                    <p className="text-sm text-blue-200">
                      Adaptive content based on your performance and pace
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BarChart3 className="h-5 w-5 text-purple-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">Progress Tracking</h4>
                    <p className="text-sm text-blue-200">
                      Visual analytics to monitor your learning journey
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white">Instant Feedback</h4>
                    <p className="text-sm text-blue-200">
                      Get immediate insights and recommendations for improvement
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-gradient-to-r from-blue-600 to-cyan-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Learning Experience?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of educators and students already using FutureClass
          </p>
          <Link href="/sign-up/role-selection">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8 py-3">
              Get Started Free
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
