# Teen-organized camp: safe launch plan

**Status:** planning draft. No venue booking, camp registration, payments, legal entity, or tax status is confirmed by this document. Have a responsible adult review all operational, legal, and safety decisions.

## Guiding rule

Do not collect participant medical details, identity documents, payment information, or other sensitive information until an adult-approved process, secure storage, access list, privacy notice, and retention/deletion plan are in place. Do not accept money until the venue, schedule, capacity, price, refund terms, and responsible payment-account owner are confirmed.

## Phase 0 — Adult sponsorship and operating responsibility (blocking)

- [ ] Identify a parent/guardian or other suitable adult sponsor who agrees to oversee safety, finances, contracts, and participant information.
- [ ] Confirm who legally operates the camp and who is authorized to sign facility and vendor agreements. Teen organizers should not assume they can bind an adult, school, or organization.
- [ ] Confirm whether the activity is school-sponsored, independently organized, or run by another organization. Do not claim nonprofit or tax-exempt status unless formally verified.
- [ ] With the adult, ask a California tax professional/CDTFA about income reporting, sales-tax treatment of fees/food/merchandise, and required records.
- [ ] Confirm Square account eligibility and the adult/business responsible for account verification, payouts, disputes, refunds, and taxes.
- [ ] Decide an emergency decision-maker and a monitored adult contact channel.

**Exit evidence:** adult sponsor and operator recorded; written approval for the roles and account responsibility; tax questions referred to qualified help.

## Phase 1 — Venue, program, and safety (blocking)

- [ ] Obtain written facility permission; confirm track/equipment access, dates, hours, supervision, fees, insurance conditions, capacity, accessibility, and prohibited activities.
- [ ] Set the actual program, age range, schedule, staff/coach qualifications, supervision and check-in/out process.
- [ ] Create a safety plan: emergency services, weather/heat, hydration, injury response, first-aid lead, incident reporting, and participant pickup.
- [ ] Ask the facility/adult sponsor what insurance, background checks, mandated reporting, or youth-protection requirements apply. Do not represent requirements as satisfied until verified.
- [ ] Decide whether food, merchandise, photos/video, transportation, or off-site activities are included. Keep these out unless approved and covered by policies.
- [ ] Finalize capacity, price, scholarships (if any), cancellation/refund rules, and what happens if the camp is canceled.

**Exit evidence:** written venue approval, adult-approved safety plan, schedule, capacity, price and refund terms.

## Phase 2 — Privacy and documents

- [ ] Adult reviews the guardian/registration template and obtains appropriate legal/insurance advice on consent, releases, and emergency procedures. Templates in this folder are drafts, not legal forms.
- [ ] Define exactly what information is necessary. Prefer guardian contact and minimal emergency details; do not request Social Security numbers, card data, or unnecessary medical records.
- [ ] Make a privacy notice that identifies the operator, purpose, access, service providers, retention/deletion, and contact for questions.
- [ ] Decide secure storage and named authorized adult users. Do not store medical or guardian information in public GitHub, ordinary group chat, public spreadsheets, or unprotected email.
- [ ] Define who can access a minimal emergency plan, how it is secured on-site, and how it is destroyed/returned after the event.
- [ ] Set retention/deletion dates and a process to answer guardian requests.

**Exit evidence:** approved privacy notice and storage/access/deletion process; adult-reviewed forms.

## Phase 3 — Registration and payment build (only after phases 0–2)

- [ ] Confirm GoDaddy product supports maintained Node.js, HTTPS, secrets, database, backups, logs, and required operational controls. Confirm Cloudflare is in the actual request path and what it protects.
- [ ] Use server-side validation, secure sessions, email verification, CSRF protections, authorization, rate limits, audit logs, and parameterized database access before accounts/admin tools.
- [ ] Prefer Square-hosted checkout (if account and product support it). Never collect/store card numbers or CVVs in the camp app.
- [ ] Create checkout server-side using a fixed/configured price; do not trust browser-submitted amounts.
- [ ] Verify signed payment webhooks server-side, deduplicate events, and keep registration/payment state auditable. A browser success redirect is not proof of payment.
- [ ] Keep test and production accounts/credentials separate. Put production secrets in the host’s protected secret configuration, not source control, frontend code, or chat.
- [ ] Run security tests, test refunds and duplicate webhook events, test backup restore, and test rollback before live collection.

## Phase 4 — Launch approval (all must be verified)

- [ ] Written venue approval and adult operating responsibility confirmed.
- [ ] Program, capacity, price and refund terms approved and published accurately.
- [ ] Guardian consent/safety and privacy material reviewed by the adult and qualified adviser as needed.
- [ ] Payments, tax records, refunds and dispute owner confirmed.
- [ ] Production infrastructure/security gates in `security-requirements.md` passed with evidence.
- [ ] All tests and security scans pass; no unresolved critical/high findings.
- [ ] Backups restored successfully in a test and rollback path exercised.
- [ ] Adult sponsor signs the launch approval below.

## Launch approval record

- Camp/operator: __________________________________________
- Adult sponsor/reviewer: __________________________________
- Venue approval reference/date: ___________________________
- Security gate evidence location (no secrets): ______________
- Approved launch scope/date: ______________________________
- Outstanding limitations: __________________________________
- Adult sponsor approval/signature and date: _________________

A signature on this checklist does not replace facility contracts, insurance, legal advice, or required parent/guardian consent.
