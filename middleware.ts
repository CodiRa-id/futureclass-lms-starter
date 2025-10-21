import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextRequest, NextResponse } from "next/server"

// Define public and protected routes
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
])

const isTeacherRoute = createRouteMatcher([
  '/dashboard/teacher(.*)',
])

const isStudentRoute = createRouteMatcher([
  '/dashboard/student(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims } = auth()

  // If user is not signed in and trying to access protected routes, redirect to sign-in
  if (!userId && !isPublicRoute(req)) {
    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', req.url)
    return NextResponse.redirect(signInUrl)
  }

  // If user is signed in, check role-based access
  if (userId) {
    const userRole = sessionClaims?.metadata?.role as string || 'student'
    const hasCompletedOnboarding = sessionClaims?.metadata?.has_completed_onboarding as boolean || false

    // Redirect to onboarding if not completed
    if (!hasCompletedOnboarding && !req.nextUrl.pathname.startsWith('/onboarding')) {
      const onboardingUrl = new URL('/onboarding', req.url)
      return NextResponse.redirect(onboardingUrl)
    }

    // Role-based route protection
    if (isTeacherRoute(req) && userRole !== 'teacher') {
      // Students trying to access teacher routes
      const studentDashboard = new URL('/dashboard/student', req.url)
      return NextResponse.redirect(studentDashboard)
    }

    if (isStudentRoute(req) && userRole !== 'student') {
      // Teachers trying to access student routes
      const teacherDashboard = new URL('/dashboard/teacher', req.url)
      return NextResponse.redirect(teacherDashboard)
    }

    // Default dashboard redirection
    if (req.nextUrl.pathname === '/dashboard' || req.nextUrl.pathname === '/dashboard/') {
      if (userRole === 'teacher') {
        const teacherDashboard = new URL('/dashboard/teacher', req.url)
        return NextResponse.redirect(teacherDashboard)
      } else {
        const studentDashboard = new URL('/dashboard/student', req.url)
        return NextResponse.redirect(studentDashboard)
      }
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)|api/webhooks).*)",
  ],
}
