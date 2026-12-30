# Dougherty Valley Track/XC Camp

Responsive multi-page camp website with a minimal Node.js server foundation for future registration features. The current app serves the site and a privacy-safe health endpoint only. **It does not accept registrations, collect personal data, send email, or take payments.**

## Pages

- `index.html` — camp overview, workout examples, team preview, and interest form
- `articles.html` — running articles index
- `running-benefits.html` — evidence-aware youth activity article (CDC source linked in-page)
- `college-running.html` — varsity/club college running overview (NCAA and NIRCA linked in-page)
- `track-vs-cross-country.html` — plain-language guide to the two sports
- `team.html` — organizer-provided profiles and photos
- `assets/DV-Track-XC-Camp-Poster.pdf` — organizer-provided camp poster, downloadable from the homepage

## Run locally

Requires Node.js 20 or newer; there are no third-party packages to install.

```bash
npm test
npm start
```

Open `http://localhost:3000`. The server uses `PORT` when the host provides it and binds to `0.0.0.0` for hosting. To stop it, press `Ctrl+C`.

## Runtime and endpoints

`server.js` safely serves the current HTML/CSS/JS/image/PDF files with basic security headers. `GET /api/health` returns a simple health check. `server.test.js` covers the homepage, health route, assets, forbidden paths, and unsupported methods. `npm run build` performs syntax checks.

This is only a foundation. There is no database, registration API, admin account, payment integration, or transactional email yet. Do not collect card or sensitive youth information with this version. See [`docs/platform-architecture.md`](docs/platform-architecture.md) for recommended GoDaddy, Stripe Checkout, transactional email, database, and staged launch planning. See [`docs/security-requirements.md`](docs/security-requirements.md) for the supplied security instructions, current implementation status, and requirements before accepting user data. The teen-organized camp planning and draft forms are in [`docs/launch-plan.md`](docs/launch-plan.md). Printable planning PDFs and research links are in [`docs/forms/README.md`](docs/forms/README.md); these are project drafts, not official government documents, and are not approved for use with families until reviewed by the responsible adult and qualified advisers. The additional youth-camp safety and compliance questions are in [`docs/youth-camp-due-diligence.md`](docs/youth-camp-due-diligence.md). A small scan of nearby youth running programs and a transparent outreach draft are in [`docs/local-running-programs-research.md`](docs/local-running-programs-research.md); no outreach to these programs has been sent. GitHub Actions runs tests, build checks, and npm audit; Dependabot checks npm and Actions updates weekly.

## Camp details and publishing notes

Edit `index.html` to update the interest form, contact information, Instagram posts, and program details. Dates/times, pricing, exact venue address, facility permission, and final enrollment steps are still unconfirmed. The current interest form is an inquiry only, not confirmed enrollment.

The running photos in `assets/` are supporting editorial imagery, not photographs of the camp or its athletes. Organizer-provided Team photos and poster are identified in their page context. Article content is general information; check linked official sources for current health, eligibility, and financial-aid guidance.

## Deployment direction

The intended long-term target is GoDaddy Node.js Hosting (subject to confirming the exact plan and included database/environment-variable features). Connect GitHub to the Node.js app, use the active branch, `npm start`, and the host-provided `PORT`. Do not use the earlier Cloudflare Worker `npx wrangler deploy` setup for this Node.js app. Configure actual production secrets in the host dashboard only; never commit them.
