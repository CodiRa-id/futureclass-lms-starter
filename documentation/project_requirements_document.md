# FutureClass Product Requirements Document (PRD)

## 1. Project Overview

FutureClass is an AI-driven Learning Management System (LMS) designed to make lesson creation, assessment, and student analytics smarter and faster. At its core, it leverages a modern full-stack starter kit to handle user authentication, data management, payment processing, and UI components. On top of that, it layers AI-powered features like a Smart Assessment Engine that auto-generates quizzes and an Intelligent Dashboard that highlights at-risk students and common misconceptions.

We are building FutureClass to solve two primary problems: reduce the heavy manual work teachers face in creating and grading assessments, and provide actionable, real-time insights into student performance. Success will be measured by how quickly teachers can generate quizzes, how accurately the AI engine produces questions, student adoption of the live progress dashboard, and the stability and security of the subscription and data layers.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (MVP)
- Role-based user authentication (Teacher & Student) via Clerk.
- Database schema in Supabase for users, classes, enrollments, assessments, questions, and student progress.
- AI quiz generator accessible from the Teacher Dashboard; creates questions and stores them in the database.
- Teacher and Student Dashboards built with Next.js and shadcn/ui components:
  - Teachers see class lists, at-risk alerts, analytics charts.
  - Students see their enrolled classes, pending quizzes, and progress bars.
- Stripe integration for subscription plans with webhooks to manage entitlements.
- Real-time data updates using Supabase subscriptions (e.g., live progress on dashboards).
- Basic referral system placeholder for later expansion.
- Server-side security via Supabase Row Level Security (RLS) and Next.js middleware.

### Out-of-Scope (Phase 2+)
- Parent and School Admin roles and dashboards.
- Video processing or live class streaming.
- Single sign-on (SSO) enterprise integrations beyond Stripe and Clerk Organizations.
- Internationalization (i18n) and multi-language support.
- Deep third-party LMS integrations (e.g., Google Classroom sync).
- Mobile app (React Native or SwiftUI).

## 3. User Flow

A new user visits the FutureClass marketing site and clicks "Sign Up." They choose to register as a Teacher or a Student, complete the form (including Teacher Subject if applicable), and verify their email. Clerk handles identity management and stores role metadata, which is synced to Supabase. After login, middleware routes Teachers to `/dashboard/teacher` and Students to `/dashboard/student`.

On their respective dashboards, Teachers see a left sidebar for navigation (Classes, Generate Quiz, Analytics) and a main area displaying their class list. From there, a teacher can click "Generate Quiz," enter a topic, and trigger the AI engine. The system creates questions, shows a preview, and saves them. Students land on their assignment list, select a quiz, answer questions in a modal interface, and submit. Real-time updates push scores and progress bars back to both dashboards.

## 4. Core Features

- **Authentication & Role Management**: Sign-up, login, and role assignment with Clerk; sync roles to Supabase.
- **Database & Real-Time Sync**: Supabase tables for users, classes, enrollments, assessments, questions, and responses; real-time subscriptions for live updates.
- **Smart Assessment Engine**: Server Action calling OpenAI to generate quizzes from teacher-provided topics; stores structured questions and answers.
- **Teacher Dashboard**: Components for class list, generate quiz form, at-risk student alerts, analytics charts (progress over time, common errors).
- **Student Dashboard**: To-do list of pending quizzes, progress tracker, detailed quiz interface.
- **Subscription & Billing**: Stripe plans (Free, Pro Teacher); webhooks to update user entitlements in Supabase.
- **Referral System Stub**: Basic link generation and tracking in user metadata for later expansion.
- **Security & Permissions**: Next.js middleware for route guards; Supabase RLS policies to enforce data isolation.

## 5. Tech Stack & Tools

- **Frontend**: Next.js 14 (App Router), React 18 with TypeScript, Tailwind CSS, shadcn/ui component library.
- **Backend & Database**: Supabase (PostgreSQL) with RLS, Supabase Edge Functions for complex logic.
- **Authentication**: Clerk for user management, metadata, and session middleware.
- **AI Integration**: OpenAI API (via `utils/ai/openai.ts`) to power the Smart Assessment Engine.
- **Payment Processing**: Stripe integration (`utils/stripe/`) with webhook handling in `app/api/webhooks/stripe/route.ts`.
- **Data Fetching & Caching**: TanStack React Query for server state management.
- **Testing & CI/CD**: Jest/Vitest for unit tests, React Testing Library for component tests, Playwright/Cypress for end-to-end; GitHub Actions for lint, test, and deploy.
- **IDE & Plugins**: VS Code with recommended extensions (ESLint, Prettier, Tailwind CSS IntelliSense).

## 6. Non-Functional Requirements

- **Performance**: Page load under 1.5s for authenticated screens; quiz generation response within 3s (depending on OpenAI latency).
- **Security**: TLS encryption in transit; Supabase RLS so each user sees only their data; XSS and CSRF protection via Next.js defaults.
- **Scalability**: Support up to 10,000 active users in the first year; horizontal scaling on Vercel and Supabase.
- **Usability**: Dashboard completion of primary tasks (generate quiz, view progress) in under 3 clicks.
- **Compliance**: GDPR-ready (users can delete accounts and data), Stripe PCI compliance for payments.

## 7. Constraints & Assumptions

- Clerk and OpenAI API keys are available and have sufficient usage limits.
- Supabase real-time and Edge Functions are enabled on our plan.
- Stripe account is configured for testing and production webhooks.
- Teachers have basic comfort using a web dashboard; no mobile app for MVP.
- Budget allows for moderate OpenAI usage costs.

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits**: OpenAI and Supabase have request caps. Mitigation: batch requests, cache AI responses, and implement retry logic with exponential backoff.
- **Supabase RLS Complexity**: Writing detailed RLS policies can be error-prone. Mitigation: start with broad tests, then tighten policies incrementally; use automated policy validation scripts.
- **Middleware Redirect Loops**: Role detection errors can cause users to bounce between routes. Mitigation: write unit tests for middleware logic and fallback routes.
- **Data Consistency**: Race conditions when multiple teachers generate quizzes for the same class. Mitigation: wrap quiz creation in database transactions.
- **Subscription State Sync**: Stripe webhooks might fail or arrive late. Mitigation: store webhook events and reconcile periodically; notify admins on repeated failures.

With this PRD, the AI model has a clear, unambiguous reference for FutureClass’s MVP scope, flow, features, and environment. Subsequent documents (Tech Stack, Frontend Guidelines, Backend Structure) can be generated directly from this foundation.