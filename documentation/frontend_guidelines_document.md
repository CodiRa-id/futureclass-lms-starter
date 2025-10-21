# Frontend Guideline Document

## 1. Frontend Architecture

**Overview**
- **Next.js 14 (App Router)**: Our foundation for building both server-rendered pages and dynamic client experiences. It gives us file-based routing, nested layouts, and Server Actions for seamless data mutations.
- **React 18 & TypeScript**: Ensures type safety, early error detection, and a modern component model (hooks, concurrent features).
- **Tailwind CSS & shadcn/ui**: Utility-first styling combined with a curated component library (cards, tables, modals) speeds up UI development and enforces design consistency.
- **TanStack React Query**: Manages server state—fetching, caching, and synchronizing data across components with minimal boilerplate.

**Scalability & Maintainability**
- **Modular Folder Structure**: Separate directories for UI (`components/`), pages/routes (`app/`), utilities (`utils/`), and data hooks (`hooks/`). Teams can work in parallel without conflicts.
- **TypeScript Everywhere**: Shared types for API responses and components reduce guesswork and refactoring pain.
- **Service Abstractions**: External integrations (Supabase, Stripe, OpenAI) live in their own modules (`utils/`). Adding or swapping a service is straightforward.

**Performance**
- **Server-Side Rendering (SSR)** for marketing or SEO-critical pages.
- **Server Actions** for secure, on-server data writes without a REST or GraphQL endpoint.
- **Dynamic Imports & Code Splitting**: Components loaded only when needed.
- **React Query Caching**: Prevents unnecessary network trips and shows instant placeholder data.

## 2. Design Principles

1. **Usability**: Clean, intuitive interfaces. Clear calls to action, consistent layouts, and straightforward flows—teachers find their class lists, students see assignments without confusion.
2. **Accessibility**: All components meet WCAG AA standards. Semantic HTML, ARIA attributes, focus states, and keyboard navigation are built-in via `shadcn/ui`.
3. **Responsiveness**: Mobile-first design. Flexbox and CSS Grid utilities in Tailwind ensure layouts adapt from phones to wide desktop monitors.
4. **Feedback & Affordance**: Loading spinners, disabled states, toast notifications, and form validation messages give users confidence in their actions.
5. **Consistency**: A shared color palette, typography scale, and component variants mean every view feels like part of one cohesive system.

## 3. Styling and Theming

**Approach**
- **Tailwind CSS** with utility classes for rapid, consistent styling.
- **BEM-like component conventions** in `shadcn/ui` for predictable class names.
- Occasional **SASS** for advanced theming needs (if we need nested rules or loops).

**Theming**
- A single configuration file (`tailwind.config.js`) defines colors, spacing, and font sizes.
- Dark mode toggling via the `class` strategy in Tailwind.

**Visual Style**
- **Modern Flat Design** with subtle glassmorphism touches on modals and cards (semi-transparent backgrounds, light blur).

**Color Palette**
| Name        | Hex       | Usage                         |
|-------------|-----------|-------------------------------|
| Primary     | #4F46E5   | Buttons, links, active states |
| Secondary   | #10B981   | Success messages, accents     |
| Accent      | #F59E0B   | Warnings, highlight text      |
| Neutral 100 | #F3F4F6   | Page backgrounds              |
| Neutral 700 | #374151   | Primary text                  |
| Neutral 900 | #111827   | Headings                      |
| Error       | #EF4444   | Errors, destructive actions   |

**Typography**
- **Font Family**: “Inter”, sans-serif. Chosen for readability across devices.
- **Headings**: Scale from 2rem (H1) down to 1rem (H4) with consistent line heights.
- **Body Text**: 1rem with 1.5 line height for comfortable reading.

## 4. Component Structure

**Organization**
- **Atomic Components** in `components/ui/`: Buttons, inputs, modals, cards. Pure presentation, no business logic.
- **Feature Components** in `components/dashboard/`, `components/assessments/`: Combine atomic parts with logic for a specific UI (TeacherClassList, QuizBuilder).
- **Layout Components** in `app/layout.tsx` and nested layouts: Header, Sidebar, Footer, with slots for child content.

**Reusability & Maintainability**
- Single-purpose, well-documented props on each component.
- Consistent naming conventions: `<Feature><Type>`, e.g., `TeacherDashboardHeader`, `StudentProgressChart`.
- Shared UI behavior (loading states, error boundaries) via higher-order components or wrapper hooks.

## 5. State Management

**Server State**
- **TanStack React Query** handles data fetching, caching, background revalidation, and pagination for lists (classes, assignments).

**Client State**
- **Clerk Context** for authentication and user metadata (role, name, email).
- **React Context or Zustand** for ephemeral UI state (e.g., quiz builder draft) when it grows too complex for local state.

**Best Practices**
- Keep forms and local UI state close to the component unless shared globally.
- Derive computed states (e.g., filtered lists) via `useMemo` or React Query selectors.

## 6. Routing and Navigation

**Routing**
- **Next.js App Router**: File-based. Public pages in `app/`, authenticated areas under `app/(dashboard)/`, and auth flows in `app/(auth)/`.
- **Nested Layouts**: Each route segment can define its own layout, keeping header/sidebar separation clear.

**Protection & Redirects**
- **Clerk Middleware** in `middleware.ts` guards protected routes.
- Post-login redirects based on role: teachers to `/dashboard/teacher`, students to `/dashboard/student`.

**Navigation Structure**
- **Sidebar** on dashboard with links: Classes, Assessments, Reports, Settings.
- **Breadcrumbs** for deep-linked pages (e.g., `/class/[id]/progress`).

## 7. Performance Optimization

- **Lazy Loading**: Dynamic `import()` for large components (charts, rich text editors).
- **Image Optimization**: Next.js `next/image` for automatic resizing and webp conversion.
- **Code Splitting**: Default in Next.js, plus manual splits for rarely used modules (video player, analytics).
- **Prefetching**: Next.js prefetches linked routes on hover for instant navigation.
- **Caching & Stale-While-Revalidate**: React Query keeps data fresh without blocking the UI.
- **Minification & Compression**: Handled by Next.js build (Terser, Brotli/Gzip).

## 8. Testing and Quality Assurance

**Unit Tests**
- **Vitest or Jest** for pure functions: grading logic, analytics calculations, utility helpers.

**Component Tests**
- **React Testing Library** to render components in isolation and assert behavior (forms, modals).

**Integration Tests**
- Mocking React Query & Clerk to verify data fetching and auth flows within components.

**End-to-End Tests**
- **Playwright or Cypress** for critical user journeys: sign-up, login, class creation, quiz generation, and result viewing.

**Linting & Formatting**
- **ESLint** with TypeScript rules.
- **Prettier** for consistent code style.

**Continuous Integration**
- GitHub Actions pipeline running lint checks, unit tests, and e2e tests on every pull request.

## 9. Conclusion and Overall Frontend Summary

This guideline outlines a robust, scalable, and maintainable frontend for FutureClass. By leveraging Next.js 14, React 18, TypeScript, Tailwind CSS, and a suite of best-in-class tools (Supabase, Clerk, Stripe, OpenAI), we provide:
- A **modular architecture** that supports parallel development and future feature expansion.
- **Clear design principles** ensuring usability, accessibility, and consistency.
- A **component-driven approach** for reusable UI and predictable styling.
- **Performance optimizations** that deliver fast load times and smooth interactions.
- A **comprehensive testing strategy** safeguarding feature quality from unit to end-to-end.

Together, these guidelines empower the team to build and extend FutureClass’s AI-driven LMS features—smart quizzes, real-time analytics, and role-based dashboards—while maintaining a clean codebase and exceptional user experience.