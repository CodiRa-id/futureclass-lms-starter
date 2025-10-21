# Backend Structure Document

This document outlines the backend setup for FutureClass, an AI-driven Learning Management System. It explains how all pieces fit together, from the core architecture to hosting, infrastructure, and security, using straightforward language.

## 1. Backend Architecture

Overview:
- We use **Next.js 14** with the App Router for both server-side and client-side code in one project. This lets us define routes, server-render pages, and run backend logic (Server Actions) alongside React components.
- Core services are outsourced to specialized platforms:
  - **Clerk** handles user authentication, profiles, and role management (Teacher, Student, Admin).
  - **Supabase** (PostgreSQL) stores all relational data and provides real-time updates through subscriptions.
  - **Stripe** manages payments, subscriptions, and invoices.
  - **OpenAI** powers the Smart Assessment Engine for quiz generation.

Key design patterns:
- **Modular utilities**: External services (Clerk, Supabase, Stripe, OpenAI) each get their own helper files, keeping the code clean and easy to extend.
- **Server Actions** (Next.js): Functions that run on the server when triggered by the frontend, perfect for secure operations like quiz generation or database updates.
- **Context providers**: Global state (authentication and data fetching) is available throughout the app via React context, ensuring consistent access to user info and cached data.

Benefits:
- **Scalability**: Serverless functions on Vercel and a managed PostgreSQL database automatically scale as traffic grows.
- **Maintainability**: Clear separation between UI components, API routes, and business logic makes it easy to add features or fix bugs.
- **Performance**: Server-side rendering for critical pages improves load times and SEO. Real-time subscriptions keep dashboards updated instantly.

## 2. Database Management

Technology:
- **PostgreSQL** (via Supabase) for relational data.
- Built-in **Row Level Security (RLS)** to restrict who can read or write each row.
- Real-time subscriptions for live updates.

Data structure:
- **Users**: Teachers, students, and admins. Roles are stored both in Clerk metadata and in the users table for RLS.
- **Classes**: Each class has a name, teacher, schedule, and related materials.
- **Enrollments**: Links students to classes.
- **Assessments**: Quizzes/generated tests tied to a class.
- **Questions** and **StudentAnswers**: Detailed records of each quiz question and student responses.
- **LearningModules**: Course content units (videos, readings, assignments).
- **StudentProgress**: Tracks completion status, scores, and time spent.

Data management practices:
- Migrations stored as SQL files to version the schema.
- Use of Supabase client libraries for secure, typed access.
- Policies enforce that teachers only see their classes, students only see their own progress.

## 3. Database Schema

Human-readable summary:
- Table `users`: id, email, name, role (teacher, student), metadata
- Table `classes`: id, name, teacher_id, description, created_at
- Table `enrollments`: id, class_id, student_id, enrolled_at
- Table `assessments`: id, class_id, title, created_by, created_at
- Table `questions`: id, assessment_id, prompt, options, correct_answer
- Table `student_answers`: id, question_id, student_id, answer, is_correct
- Table `learning_modules`: id, class_id, title, content_url, module_type
- Table `student_progress`: id, student_id, module_id, status, score, updated_at

PostgreSQL schema example:
```sql
CREATE TABLE users (
  id uuid PRIMARY KEY,
  email text UNIQUE NOT NULL,
  name text,
  role text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE classes (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  teacher_id uuid REFERENCES users(id),
  description text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE enrollments (
  id uuid PRIMARY KEY,
  class_id uuid REFERENCES classes(id),
  student_id uuid REFERENCES users(id),
  enrolled_at timestamp with time zone DEFAULT now()
);

CREATE TABLE assessments (
  id uuid PRIMARY KEY,
  class_id uuid REFERENCES classes(id),
  title text NOT NULL,
  created_by uuid REFERENCES users(id),
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE questions (
  id uuid PRIMARY KEY,
  assessment_id uuid REFERENCES assessments(id),
  prompt text NOT NULL,
  options jsonb NOT NULL,
  correct_answer text NOT NULL
);

CREATE TABLE student_answers (
  id uuid PRIMARY KEY,
  question_id uuid REFERENCES questions(id),
  student_id uuid REFERENCES users(id),
  answer text,
  is_correct boolean,
  answered_at timestamp with time zone DEFAULT now()
);

CREATE TABLE learning_modules (
  id uuid PRIMARY KEY,
  class_id uuid REFERENCES classes(id),
  title text NOT NULL,
  content_url text,
  module_type text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE student_progress (
  id uuid PRIMARY KEY,
  student_id uuid REFERENCES users(id),
  module_id uuid REFERENCES learning_modules(id),
  status text,
  score numeric,
  updated_at timestamp with time zone DEFAULT now()
);
```

## 4. API Design and Endpoints

We follow a **RESTful** style under `app/api` in Next.js:

- `GET /api/users/me` — fetch current user profile and role.
- `POST /api/auth/signup` — custom signup with role and metadata (via Clerk).
- `GET /api/classes` — list classes visible to the current user.
- `POST /api/classes` — create a new class (teacher-only).
- `GET /api/classes/[id]` — fetch class details, modules, and enrolled students.
- `POST /api/classes/[id]/enroll` — enroll a student in a class.
- `GET /api/assessments/[id]` — retrieve assessment with questions.
- `POST /api/assessments` — create or import an assessment (teacher-only).
- `POST /api/assessments/[id]/generate-quiz` — Server Action triggering OpenAI to generate questions.
- `POST /api/answers` — submit student answers; calculates `is_correct`.
- `GET /api/progress` — get real-time progress data for dashboards.
- `POST /api/webhooks/stripe` — process Stripe subscription events.

Each endpoint checks user roles and runs under secure server-side code to protect API keys and business logic.

## 5. Hosting Solutions

- **Vercel** for the Next.js app. Benefits:
  - Automatic scaling of serverless functions.
  - Global CDN for assets and pages.
  - Simple CI/CD integration with GitHub.
- **Supabase** hosting for the PostgreSQL database and authentication. Benefits:
  - Managed database with automated backups.
  - Built-in RLS and real-time.
  - Fast, low-latency connections to Vercel.
- **Stripe** for payment processing (no hosting needed beyond webhooks).

This combination keeps costs predictable while offering high reliability and performance.

## 6. Infrastructure Components

- **Load balancing & autoscaling**: Handled by Vercel’s serverless platform—no manual setup required.
- **Caching & CDN**: Vercel’s global edge network caches static assets and SSR responses.
- **Real-time subscriptions**: Supabase’s built-in WebSocket layer keeps dashboards live.
- **Background tasks**: Server Actions run on demand; no separate worker pool needed initially.

All components work together to deliver fast page loads, real-time updates, and seamless scaling as user demand grows.

## 7. Security Measures

- **Authentication & Authorization**:
  - Clerk handles sign-up, login, sessions, and role assignments.
  - JWT tokens secured by Clerk are validated in middleware before every request.
- **Row Level Security**:
  - Supabase policies ensure users can only access their own records (students see only their progress, teachers see only their classes).
- **Data encryption**:
  - TLS (HTTPS) everywhere—between client and Vercel, and between Vercel and Supabase.
  - Data at rest is encrypted by Supabase.
- **Stripe webhook verification**:
  - We verify the signature of each event before processing.
- **API key management**:
  - Secrets (Clerk, Stripe, OpenAI) stored in Vercel environment variables, never committed to code.

## 8. Monitoring and Maintenance

- **Error tracking**: Integrate Sentry to capture runtime errors from serverless functions (AI failures, payment issues).
- **Logging**: Use Supabase logs for database queries and Vercel logs for function invocations.
- **Performance monitoring**: Vercel Analytics and Supabase monitoring dashboards track usage patterns, query performance, and latencies.
- **Maintenance strategies**:
  - Automated database backups via Supabase.
  - Regular dependency updates and security patches via Dependabot.
  - CI/CD pipeline (GitHub Actions) runs linting, testing, and staging deployments on every pull request.

## 9. Conclusion and Overall Backend Summary

FutureClass’s backend is built on a modern, serverless-first stack that emphasizes speed of development, reliability, and scalability. By combining Next.js 14, Clerk, Supabase, Stripe, and OpenAI:

- We ensure secure, role-based access for all users—students, teachers, and admins.
- We support live analytics and AI-powered quiz generation out of the box.
- We rely on managed services for hosting, real-time updates, and payments, keeping operational overhead low.

This architecture aligns directly with FutureClass’s goals: to deliver an intelligent, responsive learning platform that can grow seamlessly from MVP to full enterprise deployment.