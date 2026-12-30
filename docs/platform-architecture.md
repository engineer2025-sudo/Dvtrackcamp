# Registration platform plan

## Current foundation

The existing pages and assets still work as ordinary static files. A small Node.js HTTP server now serves them and exposes only `GET /api/health`; it does not collect, store, or send personal or payment data. This lets us validate the GoDaddy Node.js runtime shape without pretending that payment or enrollment is ready.

## Recommended GoDaddy deployment target

Use GoDaddy Web Hosting with Node.js Hosting (or the equivalent Node.js app product shown in the user's account), connected to this GitHub repository and the active `arena/d157bce0-dvtrackcamp` branch. The app must start with `npm start`, honor `PORT`, and bind to `0.0.0.0`. Confirm the account's actual plan, database and environment-variable features in GoDaddy before production use. Do not use the old Cloudflare Worker deploy command for this Node app.

GoDaddy official overview: https://www.godaddy.com/resources/news/godaddy-nodejs-hosting-launch

## API choices to validate

### Payments — Stripe Checkout, hosted by Stripe

Proposed flow (not implemented): server validates an application-side registration record and configured price, creates a one-time Checkout Session, then redirects the adult payer to Stripe. Never accept card numbers in this app. A verified Stripe webhook—not the browser success redirect—updates payment state and triggers receipts. Verify Stripe signatures, make webhook processing idempotent, and handle successful, failed, and delayed-payment events. Do not enable payments until venue approval, final dates, price, refund/cancellation terms, operating entity, and bank account are confirmed.

Official references:
- https://docs.stripe.com/payments/accept-a-payment
- https://docs.stripe.com/checkout/fulfillment

Keep Stripe secret and webhook keys in the host's encrypted environment variables only. No keys in HTML, source control, logs, or chat.

### Transactional email

Use a purpose-built transactional email provider (for example, Resend, Postmark, or SendGrid) after choosing a provider and verifying the camp's sender domain. Trigger family receipts and organizer notifications from server-side registration/payment events. Use restrained templates, deliverability records (SPF/DKIM/DMARC), and a clear reply-to address. Gmail API is not the default choice for automated application mail: it needs user OAuth and mailbox scopes. No email provider is wired up yet.

### Data storage

For the GoDaddy route, confirm the product's managed MySQL availability and credentials first. Proposed minimal tables: `registrations`, `payments`, `email_events`, and `admin_users` (or use a managed identity provider instead of storing passwords). Store only the information needed to run camp. Collect athlete data through a parent/guardian-led flow, never expose records in public URLs, and define retention/deletion before launch. Do not store card data. Encrypt transport, limit admin access, use parameterized SQL, and create backups with a tested restore process.

### Organizer dashboard

Build behind authenticated adult accounts and role-based access. Start with registration status, payment status, capacity, export, and message status. Require CSRF protections, secure session cookies, rate limits, audit logs for sensitive actions, and no public admin signup.

## Suggested rollout

1. Confirm GoDaddy product/plan and get a private preview deployment of this foundation.
2. Get school/facility authorization and final program logistics/policies.
3. Select the payment account owner, email provider, and adult account admins.
4. Define parent/guardian consent text and only the fields genuinely needed.
5. Implement registration persistence and authenticated admin in staging.
6. Add Stripe Checkout in test mode, signed/idempotent webhook processing, and email sandbox.
7. Test complete and abandoned signup, failed payment, duplicate webhooks, email failure, refunds/cancellations, capacity, accessibility, backups, and restore.
8. Obtain organizer approval and switch to production keys; open enrollment only when the logistics are real and confirmed.

## Current API surface

- `GET /api/health` — process health only; returns no user or account data.
- No registration, database, email, payment, or admin endpoints are implemented.
