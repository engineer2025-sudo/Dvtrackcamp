# Security requirements for the camp platform

These requirements are the security baseline for every future implementation and review. Do not claim a feature is secure merely because a checklist exists: verify the behavior with tests and configuration review.

## Exact instructions to include in future build/review prompts

- **Authentication & Access Control:** "Implement server-side session management using HTTP-only, Secure, SameSite cookies. Never store API keys, secrets, or tokens in frontend code or public repositories—use environment variables (`.env`) instead."
- **Database & Injection Protection:** "Use parameterized queries or a modern ORM (like Prisma or SQLAlchemy) for all database interactions to prevent SQL injection. Never concatenate user input directly into database queries."
- **Input Validation & XSS Prevention:** "Validate and sanitize all user inputs on the server side using a schema validator (like Zod or Joi) before processing. Escape all dynamic content rendered in the UI to prevent Cross-Site Scripting (XSS)."
- **CSRF & CORS Configuration:** "Configure strict Cross-Origin Resource Sharing (CORS) policies allowing only my specific frontend domain. Implement Cross-Site Request Forgery (CSRF) tokens on all state-changing API routes (POST, PUT, DELETE)."
- **Rate Limiting & DDoS Mitigation:** "Add rate limiting to all authentication, password reset, and public API endpoints to prevent brute-force attacks and credential stuffing."
- **HTTP Security Headers:** "Configure standard security headers (such as Helmet.js for Express or Next.js security headers), including a strict Content-Security-Policy (CSP), `Strict-Transport-Security` (HSTS), and `X-Frame-Options: DENY`."
- **Safe Error Handling:** "Ensure production error responses return generic error messages to the client without exposing stack traces, database schemas, or internal server paths."

## Current implementation status

- **Implemented now:** basic CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, and restrictive `Permissions-Policy`. HSTS is emitted only in production because browsers cache it and localhost is not HTTPS. Static file errors return generic 404s. Source/config files are not served. The health endpoint is limited to 120 requests per minute per socket peer, returning 429 and `Retry-After`; verify GoDaddy's reverse-proxy behavior before relying on the peer address for production limits. Tests cover these headers, safe paths, and methods.
- **Not applicable yet:** sessions, authentication, CSRF, database queries, user-input schemas, and payment webhooks. There are no state-changing routes and the health API returns only a fixed status object. Do not add permissive CORS; same-origin requests need no CORS configuration.
- **Required before registration/admin APIs:** use a validated schema on every input; server-side sessions in `HttpOnly; Secure; SameSite` cookies; CSRF protection for every state-changing route; exact-origin CORS only if a separate frontend is introduced; per-IP/account rate limits with production proxy/IP handling reviewed; parameterized database operations; escaped text output; generic error responses; and audit/security tests.
- **Secrets:** production credentials belong in the GoDaddy application's encrypted environment-variable settings. Never commit a real `.env`. `.gitignore` excludes local `.env*` files. Node.js does not automatically load `.env` files without extra support; locally use shell environment variables or add a vetted loader only if needed. `.env.example` may document variable names with blank/example values only.
- **CI and dependencies:** GitHub Actions now runs `npm ci`, tests, syntax/build checks, and `npm audit` on pushes and pull requests. Dependabot checks npm and GitHub Actions dependencies weekly. These workflows are committed but their first hosted GitHub run has not yet been observed. Enable GitHub secret scanning/push protection in repository Security settings if available; repository settings cannot be verified from source files alone.
- **Payments:** use hosted Stripe Checkout, keep secret keys server-only, verify webhook signatures, and make event processing idempotent. No payment keys or endpoints are present yet.
- **Email:** use a transactional email API from the server only, with a verified domain and secrets kept server-side. No provider is configured yet.

## Production Security Gates

The application must not introduce customer accounts, registration, administrative access, or payment processing until the corresponding security requirements have been implemented and tested.

### Gate 1 — Production infrastructure

- Verify GoDaddy and Cloudflare configuration for the actual production host.
- Verify HTTPS/TLS and HTTP-to-HTTPS redirects.
- Verify WAF and DDoS protection are enabled at the provider.
- Verify rate limiting uses trustworthy client-IP information behind the deployed proxy.
- Verify automated backups and complete a restore test.

### Gate 2 — Authentication

- Implement secure password hashing (prefer Argon2id or appropriately configured bcrypt).
- Implement email verification and single-use, expiring password recovery.
- Implement server-side sessions with `HttpOnly`, `Secure`, and `SameSite` cookies.
- Implement authentication rate limiting and administrator MFA.

### Gate 3 — Authorization

- Implement server-side role-based access control and resource ownership checks.
- Verify every administrative operation server-side.
- Prevent unauthorized destructive or financial operations.
- Implement security audit logs.

### Gate 4 — Payments

- Integrate an established payment provider using hosted checkout.
- Verify webhook signatures and make event handling idempotent.
- Prevent duplicate transactions and verify price/currency on the server.
- Restrict and audit refunds and other payment operations.

### Gate 5 — Launch approval

- All automated tests pass and production build succeeds.
- Automated security checks pass.
- No unresolved critical or high-risk vulnerabilities.
- Backup restoration is tested.
- Security configuration is reviewed.
- Deployment rollback is tested.

No gate is complete without documented verification. Passing unit tests alone does not prove production infrastructure or policy settings.

## Current payment handling

There is **no payment collection in the current site or app**. The existing Google Form is only an interest inquiry; it is not an enrollment or payment flow. The app has no payment API, Stripe account connection, database, or payment credentials. Do not accept camp fees through this app yet.

The proposed later approach is Stripe-hosted Checkout, created by a server endpoint from a server-validated configured price. A signed Stripe webhook will be the source of truth for payment status; the success-page redirect alone will not mark a registration paid. We will not store card numbers or CVVs. Before enabling this, the organizers must confirm facility permission, dates, capacity, price, refund/cancellation policy, legal/account owner, and the adult responsible for the payment processor and bank account. Test-mode payment and webhook cases must pass before any live key is configured.

## Review references

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP Top 10 for LLM Applications (relevant only if an AI feature is added): https://genai.owasp.org/llm-top-10/
