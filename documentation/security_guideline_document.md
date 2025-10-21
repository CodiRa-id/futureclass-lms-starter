# Security Guidelines for FutureClass LMS Starter (futureclass-lms-starter)

This document provides a focused security analysis of the `futureclass-lms-starter` codebase in the context of building **FutureClass**—an AI-driven Learning Management System. It highlights key security domains, maps them to existing components, and offers actionable recommendations to ensure a robust, secure-by-design implementation.

---

## 1. Authentication & Access Control

### 1.1 Clerk Integration & Role-Based Access Control (RBAC)
- **Current State:** Clerk handles user sign-up, login, and metadata storage (roles, subjects).
- **Recommendations:**
  - Enforce **server-side** role checks on every protected route using middleware (`middleware.ts`).
  - Store roles in **both** Clerk metadata and Supabase `users` table for redundancy and RLS policies.
  - Implement **strict Supabase RLS** policies that reference user roles to prevent unauthorized reads/writes:
    - Students can only see their own records.
    - Teachers can only manage classes they own.
  - Introduce **Multi-Factor Authentication (MFA)** for teacher and admin accounts via Clerk’s MFA features.

### 1.2 Session Management & JWT Security
- **Recommendations:**
  - Configure Clerk sessions with **idle** and **absolute timeouts**. 
  - Ensure tokens have a short `exp` and are rotated on privilege changes.
  - Validate tokens on each API call; reject missing, expired, or tampered JWTs.
  - Set `Secure`, `HttpOnly`, and `SameSite=Strict` on any custom cookies.

---

## 2. Input Handling & Processing

### 2.1 API Inputs & Query Parameters
- **Recommendations:**
  - Use **parameterized queries** or Prisma (if introduced) for all database operations to prevent SQL injection (even within Supabase RPC).  
  - Validate and sanitize all path and query parameters in Next.js routes and API endpoints (e.g., class IDs, topic names).
  - Reject or normalize unexpected values early using schemas (e.g., Zod).

### 2.2 File Uploads & Webhooks
- **Recommendations:**
  - For future file uploads (e.g., student submissions), enforce whitelist of MIME types, max file size, and store outside webroot with randomized file names.
  - Secure Stripe webhook endpoint (`app/api/webhooks/stripe/route.ts`) by verifying signature (`stripe.webhooks.constructEvent`) and rejecting invalid requests.

---

## 3. Data Protection & Privacy

### 3.1 Encryption & Secrets Management
- **Recommendations:**
  - Enforce **TLS 1.2+** for all frontend and API traffic (Vercel default).  
  - Ensure Supabase connections use SSL and validate server certificates.
  - Remove any hardcoded secrets; store OpenAI, Stripe, Clerk, and Supabase credentials in a dedicated secrets manager or environment variables with restricted access.

### 3.2 Sensitive Data Handling
- **Recommendations:**
  - Hash any additional passwords (if introduced) with Argon2 or bcrypt and unique salts.
  - Mask or omit PII in logs and error responses. Do not leak student names, emails, or internal IDs in client-side errors.
  - Implement a data retention and deletion policy aligned with GDPR/CCPA for student records.

---

## 4. API & Service Security

### 4.1 Rate Limiting & Throttling
- **Recommendations:**
  - Add rate limiting on critical API routes (quiz generation, login) using middleware or an API gateway to mitigate brute-force and DoS attacks.

### 4.2 CORS & CSRF Protection
- **Recommendations:**
  - Restrict CORS to trusted origins (e.g., `https://futureclass.app`).
  - Add anti-CSRF tokens (NextAuth’s CSRF or a custom synchronizer) on state-altering requests.

---

## 5. Web Application Security Hygiene

### 5.1 Security Headers
- **Enforce:**
  - `Content-Security-Policy` (frame-ancestors, script-src with strict nonces).
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.
  - `X-Content-Type-Options: nosniff`.
  - `X-Frame-Options: DENY`.
  - `Referrer-Policy: no-referrer-when-downgrade`.

### 5.2 XSS & SRI
- **Recommendations:**
  - Use context-aware React escaping (default JSX) for dynamic content.
  - Sanitize any HTML entered by teachers in learning modules.
  - Add Subresource Integrity (`<script integrity=...>`) for external libraries.

---

## 6. Infrastructure & Configuration Management

### 6.1 Secure Defaults & Deployment
- **Recommendations:**
  - Disable Next.js debug mode in production.
  - Harden Vercel environment: only necessary environment variables, read-only file systems.
  - Ensure Supabase roles use least-privilege credentials: a **public** role for read-only queries, an **authenticated** role for user operations, and an **admin** role only in server-side contexts.

### 6.2 Dependency & Patch Management
- **Recommendations:**
  - Maintain lockfiles (`package-lock.json`) and run `npm audit` / SCA tools in CI.
  - Update dependencies (Next.js, Clerk, Supabase, OpenAI SDK, Stripe) regularly.
  - Remove unused libraries to minimize attack surface.

---

## 7. Logging, Monitoring & Incident Response

- **Recommendations:**
  - Integrate an error-tracking service (e.g., Sentry) to capture runtime exceptions in AI generation, payments, and RLS violations.
  - Centralize access logs and failed auth attempts; alert on spikes.
  - Define an incident response plan for credential leaks, data breaches, or service compromise.

---

## Summary & Roadmap

By embedding these security controls into **FutureClass** from the start, you ensure the platform is resilient, compliant, and trustworthy. Prioritize the following in your MVP timeline:

1. **RBAC & RLS Enforcement** (student/teacher data isolation).  
2. **Secrets Management & TLS Enforcement** (protect API keys and data-in-transit).  
3. **Rate Limiting, CORS & CSRF Protections** (secure APIs).  
4. **Security Headers & XSS Defenses** (secure the UI).  
5. **CI/CD & Automated Scanning** (vet dependencies and enforce policies).

Continuously review and iterate on these measures as you extend FutureClass’s AI capabilities, subscription plans, and integrations. Ensuring security by design is paramount for protecting student data and maintaining stakeholder trust.
