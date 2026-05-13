# PRD – redwork.ch (Swiss Webdesign Agency + Hosting/Domain SaaS)

## Original problem statement (this conversation)
1. Extract uploaded zip and run; complete missing/buggy parts.
2. Enterprise-grade overhaul: 13 sections (Hero/Mobile UI, Domain Auktionen marketplace, TWINT, billing gate, admin errors, SaaS dashboard, WHM, support tickets, ticket null crash, admin routing, announcements, UI/UX polish, security).

## Architecture
- Frontend: React 19 + CRA + Tailwind + shadcn/ui + framer-motion + sonner + @radix-ui + @stripe/react-stripe-js + @hello-pangea/dnd
- Backend: FastAPI + Motor + APScheduler + reportlab/qrbill (Swiss QR-Bill PDFs)
- DB: MongoDB
- Auth: JWT (admin separate from customer)

## Iterations
### Iteration 1 (zip extraction & deploy)
- Extracted `redworkch-fixed-ui-admin-hosting.zip` into /app
- Bug fixes: dead code in `/auth/logout`, `User(**user_data)` reference (User class undefined) → raw dict insert with datetime normalization, `user["id"]` → `user["_id"]` in 4 places (verify-email, ticket reply customer lookup, admin orders/tickets user_dict)
- Installed cairo dev libs for qrbill, all backend & frontend deps via pip/yarn
- Backend on supervisor port 8001, frontend on 3000 with hot reload
- Seeded: 6 projects, 8 blogs, 6 testimonials, 6 services, 987 FAQs, 22 email templates, 8 response templates, 1 company, 3 test users
- Tested: 44/44 backend pytest pass, all admin & customer auth + invoice/PDF/HTML preview flows

### Iteration 4 (this iteration) – 2026-01
1. **Hero mobile fix**: badge moved to top-3 right-3, w-16 h-16 on mobile, no longer overlaps title
2. **Admin Orders bug**: PATCH `/admin/orders/{id}` now accepts JSON body `{status}` via `StatusIn`, error toast with proper German messages, dropdown statuses extended (pending/in_progress/paid/active/cancelled/declined/expired), View button opens detail Dialog with status buttons
3. **TicketDetail null crash**: defensive `user?.firstName?.[0]` with "Kunde" fallback
4. **Admin sidebar routing**: "Domain Auktionen" → new `/admin/domain-auctions` with `DomainAuctionsAdmin.jsx` (cards + table from `/api/domain-auctions`)
5. **TWINT URL**: iOS vs Android encoding (`&body` vs `?body`), anchor click instead of window.open, toast feedback
6. **Billing profile gate**: New `_is_profile_complete()` helper + `GET /auth/profile-status` + 400 on `POST /orders` if incomplete. Frontend `HostingPackages` checks profile before opening payment/bid modals — shows `profile-gate-modal` that navigates to `/profile`
7. **Profile page**: Added Strasse/PLZ/Stadt/Land fields with testids
8. **Sonner Toaster** added globally in App.js

## Test Status (iteration 4)
- Backend: 19/19 new pytest assertions PASS + 44/44 regression PASS
- Frontend Playwright: 6/6 fixes verified
- Test credentials updated in `/app/memory/test_credentials.md`

## Iteration 4.1 – Code quality / security hotfixes (2026-01)
- **Backend tests**: hardcoded test password moved to `TEST_USER_PASSWORD` / `TEST_ADMIN_USER` / `TEST_ADMIN_PASSWORD` env vars (defaults preserved)
- **XSS hardening**: `document.write()` removed from `InvoiceList.jsx` and `InvoiceEditor.jsx` preview flows — replaced with Blob URL (`text/html`) opened in a `noopener,noreferrer` window
- **Linter false-positives fixed**: defensive init for `pdf_bytes` in `/admin/invoices/{id}/pdf` + `username` in `require_admin` + renamed loop var collision in customer dashboard payload
- Verified: 19/19 iter4 pytest still PASS, admin login + PDF generation still 200/`%PDF-1.4`

## What's implemented & working
- Admin login + dashboard + sidebar (Übersicht, Kundenverwaltung, Anfragen, Inhalte, Buchhaltung groups)
- Customer auth: register/login/profile (with billing fields)/password-reset/verify-email
- Public site: Hero + Stats + HowWeWork + Projects + WhyUs + Blogs + Services + HostingPackages + QuoteWizard + ContactSection + Footer
- HostingPackages: Webhosting/VPS plans, dynamic configurator with live price, Stripe + TWINT modal, Domain Auctions cards (Gebot/Kaufen)
- Admin CRUD: Projects, Blogs, Testimonials, Services, FAQs (~987), Email Templates, Response Templates, Companies, Products+Categories, Hosting Packages, Customers, Orders, Tickets, Domain Auctions, SaaS Platform overview, Quotes, Contacts
- Invoices/Offers: auto-numbered Swiss QR-Bill PDF + HTML preview + send email + duplicate + offer→invoice convert + invoice templates + recurring (cron 9am daily) + dunning reminders (3 stages with fees)
- Customer dashboard: orders, tickets, invoices, recent activities
- Public offer signing flow via token
- Stats endpoint

## Known limitations (mocked / not configured)
- **MOCKED**: Stripe `/checkout/create-checkout-session` returns mock_session_xxx
- **NOT CONFIGURED**: SMTP creds empty in `.env` — emails return "SMTP not configured" gracefully
- **STUB**: WHM/cPanel `/admin/whm/{action}` logs to activity_logs collection only, no real WHM call

## Backlog (deferred from user's 13-point list)
**P0 next**
- [ ] Real WHM/cPanel API integration (needs WHM URL + API token from user)
- [ ] SMTP integration (Mailgun/SendGrid/Resend — needs creds)
- [ ] Domain Auktionen public marketplace UI redesign (Sedo/Dan.com level)

**P1**
- [ ] Real-time SaaS hosting dashboard with charts (CPU/RAM/Disk via WebSocket/SSE — needs WHM data)
- [ ] Support Ticket: file upload, drag&drop, live updates
- [ ] Global announcement / slider system (admin → site banner)
- [ ] Stripe live keys + webhook handler for real payments
- [ ] TWINT QR-Bill alternative (no SMS deep link)

**P2**
- [ ] Code splitting `HostingPackages.jsx` (760 lines) into sub-components
- [ ] Rename sessionStorage key `redwork_admin_token` → `redwork_token`
- [ ] OpenGraph + Twitter meta tags
- [ ] PWA install prompt

## User personas
- **Admin / Owner**: manages everything from `/admin` (no tech skills needed)
- **Customer**: browses, registers, manages orders + tickets at `/dashboard`
- **Public visitor**: contact, quote request, FAQ lookup

## Stack versions (key)
- FastAPI 0.110.1, Motor 3.3.1, PyMongo 4.5.0, qrbill 1.2.0, ReportLab 4.5.0, APScheduler 3.10.4
- React 19, react-router-dom 7, framer-motion 12, sonner 2
