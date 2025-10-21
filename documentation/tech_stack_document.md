# Tech Stack Document for FutureClass-LMS-Starter

This document explains, in everyday language, the key technologies behind the FutureClass Learning Management System starter. It covers how each tool or service fits into the project and why it was chosen.

---

## 1. Frontend Technologies

Our user-facing code (what runs in the browser) is built with tools that make interfaces fast to load, easy to maintain, and visually consistent:

- **Next.js 14 (App Router)**
  - Provides a file-based routing system and server-side rendering (SSR) out of the box.
  - Lets us split pages into public and protected areas (e.g., marketing vs. teacher/student dashboards).
  - Server Actions simplify secure data updates (for example, quiz creation) without writing a separate API route.

- **React 18 & TypeScript**
  - React’s component model makes it easy to build and reuse UI pieces (buttons, tables, cards).
  - TypeScript adds type checking, catching many errors before the app even runs, and makes the code easier to navigate.

- **Tailwind CSS & shadcn/ui**
  - Tailwind gives us a utility-first approach to styling, so we write minimal custom CSS.
  - shadcn/ui sits on top of Tailwind with ready-made, accessible components (modals, forms, charts) that maintain a consistent look and feel.

- **TanStack React Query**
  - Handles data fetching, caching, and synchronization with the server.
  - Ensures lists of classes, real-time progress updates, and quiz results stay fresh in the UI without manual reloads.

Together, these libraries allow us to rapidly assemble a professional interface that feels snappy and accurate.

---

## 2. Backend Technologies

Behind the scenes, these technologies store data, enforce rules, and power our AI features:

- **Supabase (PostgreSQL)**
  - Acts as our primary database for everything—users, classes, assessments, progress logs.
  - Offers real-time subscriptions so dashboards update live when data changes.
  - Row-Level Security (RLS) policies keep data safe: students only see their own records, and teachers only see their classes.

- **Clerk**
  - Manages user sign-up, login, password resets, and session handling.
  - Supports custom metadata, which we use for roles (Teacher, Student, Parent, Admin) and extra profile fields.

- **Stripe**
  - Handles subscription billing, invoicing, and webhooks.
  - Lets us define free and premium plans (advanced analytics, AI-powered quiz creation, enterprise features).

- **OpenAI**
  - Provides the AI engine for smart quiz generation.
  - We start with a helper function that sends prompts and parses questions into our database.

- **Next.js API Routes & Server Actions**
  - Host lightweight backend endpoints for Stripe webhooks, custom logic, and AI integrations.
  - Keep sensitive API keys on the server side, away from the browser.

- **Database Migrations (`supabase/migrations/*.sql`)**
  - Define and evolve the schema: tables for classes, enrollments, questions, answers, and more.
  - Ensure every project environment (development, staging, production) shares the same structure.

These components work together to manage your data securely, enable subscription features, and run AI processes without you having to wire everything from scratch.

---

## 3. Infrastructure and Deployment

We rely on modern hosting and automation to make sure FutureClass is reliable, easy to update, and scalable:

- **Vercel**
  - Hosts the Next.js application with zero-configuration deployments.
  - Provides automatic previews on every pull request and global edge caching for speedy page loads.

- **Supabase Hosting**
  - Runs our PostgreSQL database and real-time servers in a managed environment.

- **GitHub & GitHub Actions**
  - Houses our source code and team collaboration.
  - Automates workflows:
    - Linting, type checks, and tests on every pull request.
    - Builds and deploys to Vercel on merges to the main branch.

- **Sentry (planned)**
  - Captures runtime errors from both client and server.
  - Sends alerts when critical failures occur (AI generation errors, payment webhook issues).

This setup keeps us moving fast while maintaining high reliability and easy rollbacks.

---

## 4. Third-Party Integrations

To accelerate development, we plug into proven services:

- **Clerk**: Authentication, user profiles, role management.
- **Supabase**: Database, real-time, and authentication backups.
- **Stripe**: Payment, subscription plans, billing management.
- **OpenAI**: AI-driven quiz and assessment generation.
- **Sentry (optional)**: Centralized error tracking.

Future enhancements could include:
- Video processing pipelines (e.g., Mux, Cloudflare Stream)
- Google Classroom or Microsoft Teams syncing
- Advanced analytics platforms (e.g., Mixpanel, Amplitude)

By relying on these integrations, we focus our efforts on unique FutureClass features rather than rebuilding common infrastructure.

---

## 5. Security and Performance Considerations

We take both protection and speed seriously:

Security:
- **Role-Based Access Control (RBAC)** via Clerk metadata and Supabase RLS.
- **Middleware** in Next.js routes to enforce redirects and gate access based on user roles.
- **Encrypted connections (HTTPS)** and secure storage of secrets (API keys) in environment variables.

Performance:
- **Server-Side Rendering (SSR)** for critical pages to improve load times and SEO.
- **Caching & Stale-While-Revalidate** with React Query and Vercel edge.
- **Minimal CSS footprint** using Tailwind’s purging.
- **Real-time updates** via Supabase subscriptions, reducing manual polling.

Error Handling:
- Graceful UI feedback (loading spinners, error messages).
- Centralized logging (Sentry) for tracking and diagnosing issues.

These measures ensure a smooth, secure experience for teachers and students.

---

## 6. Conclusion and Overall Tech Stack Summary

FutureClass’s starter kit brings together a modern, proven set of tools:

- Frontend: Next.js 14, React 18, TypeScript, Tailwind CSS, shadcn/ui, React Query
- Backend: Supabase (PostgreSQL + real-time + RLS), Clerk, Stripe, OpenAI, Next.js API Routes
- Infrastructure: Vercel, Supabase Hosting, GitHub + GitHub Actions, (Sentry)
- Integrations: Authentication, payments, AI, database, error tracking
- Security & Performance: RBAC, RLS, SSR, caching, real-time updates

This combination aligns perfectly with our MVP goals: rapid development of core LMS features, a scalable subscription model, and a foundation for smart AI-powered assessments. By starting with these tried-and-true technologies, we reduce risk, speed up delivery, and set the stage for FutureClass’s growth over time.