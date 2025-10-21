# FutureClass LMS Database Setup Guide

This guide covers the complete database setup for the FutureClass Learning Management System.

## Overview

The FutureClass LMS uses **Supabase** as the database backend, providing:
- PostgreSQL database with Row Level Security (RLS)
- Real-time subscriptions
- File storage for learning materials
- Authentication integration with Clerk

## Database Schema

### Core Tables

#### `profiles`
Extends Clerk user data with application-specific information.
- **clerk_id**: Reference to Clerk user ID
- **role**: 'teacher' or 'student'
- **subject**: Subject specialization for teachers
- **email**, **full_name**, **avatar_url**: User profile data

#### `subjects`
Available subjects in the system.
- **name**: Subject name (Mathematics, Science, etc.)
- **code**: Subject code (MATH, SCI, etc.)
- **description**: Subject description

#### `classes`
Class/course information.
- **teacher_id**: Reference to teaching profile
- **subject_id**: Reference to subject
- **title**: Class title
- **class_code**: Unique code for student enrollment
- **is_active**: Whether class is currently active

#### `enrollments`
Student-class relationships.
- **class_id**: Reference to class
- **student_id**: Reference to student profile
- **enrolled_at**: Enrollment timestamp

### Assessment System

#### `assessments`
Quiz/test information.
- **class_id**: Reference to class
- **title**: Assessment title
- **topic**: Topic for AI generation
- **difficulty_level**: 'easy', 'medium', 'hard'
- **is_published**: Whether assessment is available to students

#### `questions`
Individual questions within assessments.
- **assessment_id**: Reference to assessment
- **question_text**: The question content
- **question_type**: 'multiple_choice', 'true_false', 'short_answer'
- **points**: Point value for the question

#### `answer_choices`
Multiple choice options.
- **question_id**: Reference to question
- **choice_text**: Option text
- **is_correct**: Whether this is the correct answer
- **order_index**: Display order

#### `student_responses`
Student answers to questions.
- **question_id**: Reference to question
- **student_id**: Reference to student
- **selected_answer_id**: Chosen answer (for multiple choice)
- **is_correct**: Whether answer was correct
- **points_earned**: Points awarded

#### `assessment_attempts`
Overall assessment attempts.
- **assessment_id**: Reference to assessment
- **student_id**: Reference to student
- **attempt_number**: Which attempt this is
- **total_points**: Score achieved
- **percentage_score**: Percentage score

### Learning Materials

#### `learning_materials`
Course content and resources.
- **class_id**: Reference to class
- **title**: Material title
- **material_type**: 'pdf', 'video', 'link', 'text'
- **file_url**: URL to file (for PDF/video)
- **content**: Text content (for text materials)
- **is_published**: Whether material is available

#### `checkpoint_quizzes`
Embedded quizzes within materials.
- **material_id**: Reference to learning material
- **title**: Quiz title
- **checkpoint_at**: When in material to show quiz

## Security Features

### Row Level Security (RLS)

All tables have RLS policies that enforce:

1. **Profile Access**: Users can only view/edit their own profile
2. **Class Access**:
   - Teachers can only access their own classes
   - Students can only access enrolled classes
3. **Assessment Access**:
   - Teachers can manage assessments for their classes
   - Students can only view published assessments for enrolled classes
4. **Response Privacy**: Students can only see their own responses

### Data Isolation

- Teachers cannot see other teachers' classes or students
- Students cannot see other students' responses or grades
- All queries are automatically filtered by user context

## Setup Instructions

### 1. Environment Configuration

Create a `.env.local` file with your Supabase credentials:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 2. Database Initialization

Run the setup script to create the database schema:

```bash
# Check database connection
npm run db:check

# Create database schema and seed data
npm run db:setup
```

The setup script will:
- Create all necessary tables
- Set up relationships and indexes
- Configure Row Level Security policies
- Seed initial subjects data
- Verify setup completion

### 3. Manual Schema Application

If the automated setup doesn't work, you can manually apply the schema:

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and execute the contents of `supabase/migrations/001_initial_schema.sql`

## Database Types

The project includes comprehensive TypeScript types in `types/database.ts`:

- **Table Types**: Direct mappings to database tables
- **Insert/Update Types**: Type-safe data manipulation
- **Joined Types**: Common query result types
- **Utility Types**: Form inputs and API responses

Example usage:

```typescript
import { supabase } from '@/lib/supabase'
import { ClassWithDetails, CreateAssessmentInput } from '@/types/database'

// Get teacher's classes with details
const { data: classes } = await supabase
  .from('classes')
  .select(`
    *,
    subject:subjects(*),
    enrollments(count)
  `)
  .eq('teacher_id', teacherId)

// Type-safe assessment creation
const assessmentData: CreateAssessmentInput = {
  title: 'Introduction to Algebra',
  topic: 'Basic algebraic equations',
  difficulty_level: 'medium'
}
```

## Helper Functions

The `lib/supabase.ts` file provides useful helper functions:

### User Management
- `syncUserWithSupabase()`: Sync Clerk user with database profile
- `getCurrentUserProfile()`: Get user's profile data
- `isTeacher()` / `isStudent()`: Role checking helpers

### Data Access
- `getUserClasses()`: Get classes for current user (teacher or student)

## Real-time Features

Supabase provides real-time subscriptions for:

- **Live Assessment Progress**: Track student completion in real-time
- **Class Updates**: Instant notifications for new assignments
- **Response Tracking**: Live answer submission monitoring

Example subscription:

```typescript
// Subscribe to assessment attempts
const subscription = supabase
  .channel('assessment_attempts')
  .on('postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'assessment_attempts',
      filter: `assessment_id=eq.${assessmentId}`
    },
    (payload) => {
      console.log('New attempt:', payload.new)
    }
  )
  .subscribe()
```

## Performance Optimizations

### Indexes
The schema includes optimized indexes for:
- User lookups by clerk_id
- Class enrollments
- Assessment queries
- Response tracking

### Query Patterns
Efficient query patterns are used throughout:
- Limited column selection with `select()`
- Proper joins for related data
- Paginated results for large datasets

## Backup and Recovery

### Automated Backups
Supabase provides:
- Daily automated backups
- Point-in-time recovery (7 days)
- Physical backup replication

### Manual Backups
```bash
# Export schema
pg_dump your-db-url > schema.sql

# Export data
pg_dump your-db-url --data-only > data.sql
```

## Troubleshooting

### Common Issues

1. **RLS Policy Violations**
   - Ensure user is authenticated with Clerk
   - Check profile exists in profiles table
   - Verify RLS policies match expected access patterns

2. **Connection Issues**
   - Verify environment variables are correct
   - Check Supabase project settings
   - Ensure network connectivity

3. **Type Errors**
   - Run `npm run db:check` to verify schema
   - Update types if schema has changed
   - Check TypeScript configuration

### Debug Queries

Enable query logging for debugging:

```typescript
// Add to supabase client config
const supabase = createClient(url, key, {
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-my-custom-header': 'my-app-name'
    }
  }
})
```

## Migration Strategy

When updating the schema:

1. Create new migration files in `supabase/migrations/`
2. Test on staging environment
3. Update TypeScript types in `types/database.ts`
4. Deploy with zero-downtime considerations

## Security Best Practices

1. **Environment Variables**: Never commit secrets to git
2. **Service Role Key**: Only use on server-side, never in client code
3. **RLS Policies**: Test thoroughly before production
4. **Input Validation**: Always validate user inputs
5. **Error Handling**: Don't expose internal errors to users

## Next Steps

After database setup:

1. Configure Clerk authentication
2. Set up role-based middleware
3. Implement AI quiz generation
4. Build teacher and student dashboards
5. Add real-time features

For detailed implementation guides, see the other documentation files in the `documentation/` directory.