# Security Policy

**İvme Akademi – Adımplan EdTech SaaS** is committed to upholding the highest standards of student data privacy, KVKK (Turkish Personal Data Protection Law) compliance, and multi-tenant data isolation.

## 1. Vulnerability Reporting

If you discover a security vulnerability or data privacy breach, please contact our security team directly before opening a public GitHub Issue:

- **Email:** `kvkk@ivmeakademi.com`
- **Response Time:** Reports are reviewed and responded to within **48 hours** at the latest.
- **Scope:** Authentication, authorization (RLS), data leaks, XSS/CSRF, API rate limit bypasses, and infrastructure configurations.

## 2. Architectural Security Layers

### Multi-Tenant Isolation (PostgreSQL RLS)
- **PostgreSQL Row-Level Security (RLS)** is actively enforced across all tenant (institution/coach/student) tables.
- Every request is filtered at the database level according to the session context's (`auth.uid()` / `tenant_id`) identity and tenant policies; no institution or user can access another tenant's data.

### Rate Limiting
- Authentication, invitation/link generation, notification (`/api/notify/*`), and billing (`/api/billing/*`) endpoints are protected by **rate limiting** policies against abuse and brute-force attacks.

### Session Management and 30-Minute Session Lock
- For user security, a **30-minute automatic session lock** is enforced during periods of inactivity.
- When the timeout expires, the active session is locked/terminated and re-authentication is required before resuming sensitive operations.

### HTTP Security Headers
- Strict `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, and `Content-Security-Policy` headers are served at the edge layer (`vercel.json`).

## 3. KVKK and Data Protection Commitments

- **Right to Erasure and Data Portability:** Users can submit data export (JSON) and account deletion requests through the KVKK center.
- **Explicit Consent Records:** Underage student registrations and parent-student linking processes are protected by mandatory explicit consent records and verification steps.
- **Zero-Trust Access:** All administrative operations require a verified role and audit log tracking.
