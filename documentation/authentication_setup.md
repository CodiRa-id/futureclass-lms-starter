# FutureClass LMS Authentication Setup Guide

This guide covers the complete authentication setup for the FutureClass Learning Management System using Clerk.

## Overview

FutureClass LMS uses **Clerk** for authentication, providing:
- Role-based access control (Teacher/Student)
- Custom sign-up flow with role selection
- Subject selection for teachers
- Seamless integration with Supabase for profile management
- Middleware-based route protection

## Authentication Flow

### 1. Role Selection
Users first select their role (Teacher or Student) on the sign-up page.

### 2. Clerk Authentication
Standard Clerk authentication handles email/password, social logins, etc.

### 3. Onboarding Process
After sign-in, users complete onboarding with:
- Full name
- Role confirmation
- Subject selection (for teachers)

### 4. Profile Synchronization
User data is synchronized between Clerk and Supabase for application-specific data.

### 5. Dashboard Access
Users are redirected to role-appropriate dashboards.

## Key Components

### Middleware (`middleware.ts`)

Handles route protection and redirection based on:
- Authentication status
- User role
- Onboarding completion

```typescript
// Route protection logic
if (isTeacherRoute(req) && userRole !== 'teacher') {
  const studentDashboard = new URL('/dashboard/student', req.url)
  return NextResponse.redirect(studentDashboard)
}
```

### Authentication Utilities (`lib/auth.ts`)

Server-side helpers for:
- User authentication checks
- Role verification
- Profile synchronization
- Metadata updates

```typescript
export async function requireTeacher() {
  return requireRole('teacher')
}
```

### React Hooks (`hooks/use-auth.ts`)

Client-side authentication state:
- User role detection
- Authentication status
- Profile information

```typescript
const auth = useAuth()
const { isTeacher, isStudent } = useTeacher()
```

### Custom Sign-up Flow

#### Role Selection (`app/sign-up/role-selection/page.tsx`)
- Visual role selection with benefits
- Seamless Clerk integration
- Role parameter passing

#### Onboarding (`app/onboarding/page.tsx`)
- Multi-step onboarding process
- Subject selection for teachers
- Profile completion
- Metadata updates

### API Endpoints

#### User Onboarding (`app/api/user/onboarding/route.ts`)
- Handles profile completion
- Synchronizes Clerk and Supabase
- Updates user metadata

## Configuration

### Environment Variables

Required environment variables in `.env.local`:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Clerk Provider Setup

In `app/layout.tsx`:

```typescript
<ClerkProvider
  appearance={{
    baseTheme: dark,
    variables: {
      colorPrimary: '#3b82f6',
      colorBackground: '#0f172a',
    },
  }}
  signInUrl={env.NEXT_PUBLIC_CLERK_SIGN_IN_URL}
  signUpUrl={env.NEXT_PUBLIC_CLERK_SIGN_UP_URL}
>
```

## User Metadata Structure

Clerk `publicMetadata` stores:

```typescript
{
  role: 'teacher' | 'student',
  subject?: string,           // Only for teachers
  has_completed_onboarding: boolean,
  full_name?: string
}
```

## Route Protection

### Protected Routes

- `/dashboard/*` - Requires authentication
- `/dashboard/teacher/*` - Requires teacher role
- `/dashboard/student/*` - Requires student role
- `/onboarding` - Requires authentication but no role needed

### Public Routes

- `/` - Landing page
- `/sign-in` - Clerk sign-in
- `/sign-up/*` - Clerk sign-up flows
- `/api/webhooks/*` - Clerk webhooks

## Database Integration

### Profile Synchronization

The `syncUserWithSupabase()` function:

1. Checks if profile exists in Supabase
2. Creates new profile if needed
3. Updates existing profile with latest data
4. Handles role and subject information

### User Profile Table

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  subject TEXT,  -- Only for teachers
  avatar_url TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## Role-Based Features

### Teacher Features
- Class creation and management
- AI quiz generation
- Student analytics
- Assessment management
- Gradebook access

### Student Features
- Class enrollment
- Quiz taking
- Progress tracking
- Grade viewing
- Assignment access

## Security Considerations

### Row Level Security (RLS)
All database tables have RLS policies that:
- Restrict access based on user role
- Ensure teachers only see their classes
- Prevent students from seeing other students' data

### Middleware Protection
- Route-based access control
- Automatic redirection
- Authentication verification

### Metadata Validation
- Server-side role verification
- Input sanitization
- Proper error handling

## Implementation Steps

### 1. Set up Clerk
1. Create Clerk account
2. Configure application
3. Get API keys
4. Configure allowed origins

### 2. Configure Environment
1. Copy `.env.example` to `.env.local`
2. Fill in Clerk credentials
3. Add Supabase credentials

### 3. Test Authentication Flow
1. Navigate to `/`
2. Click "Get Started"
3. Select role
4. Complete sign-up
5. Finish onboarding
6. Verify dashboard access

### 4. Verify Route Protection
1. Test unauthenticated access redirects
2. Test role-based route protection
3. Verify onboarding redirects

## Troubleshooting

### Common Issues

1. **Middleware Not Working**
   - Ensure environment variables are set
   - Check Clerk configuration
   - Verify route patterns

2. **Role Selection Not Persisting**
   - Check Clerk metadata updates
   - Verify onboarding completion
   - Check user synchronization

3. **Dashboard Redirect Issues**
   - Verify middleware logic
   - Check role detection
   - Ensure onboarding flag is set

### Debug Authentication

```typescript
// Debug current user state
const user = await currentUser()
console.log('Clerk User:', user)
console.log('Metadata:', user?.publicMetadata)
```

## Customization

### Adding New Roles

1. Update TypeScript types
2. Modify middleware logic
3. Add role-specific components
4. Update database schema

### Custom Onboarding Steps

1. Modify onboarding component
2. Add new form fields
3. Update API endpoint
4. Extend metadata schema

## Best Practices

1. **Always verify roles on the server** - Don't trust client-side role data
2. **Use proper error handling** - Graceful failures for authentication issues
3. **Implement proper logging** - Track authentication events
4. **Test all user flows** - Ensure complete authentication coverage
5. **Keep metadata simple** - Avoid storing sensitive data in Clerk metadata

## Next Steps

After authentication setup:

1. Implement teacher dashboard with class management
2. Build student dashboard with enrollment features
3. Create AI quiz generation system
4. Add real-time features
5. Implement analytics and reporting

For detailed implementation guides, see the other documentation files in the `documentation/` directory.