# redwork.ch — PRD

## Original Problem Statement (TR)
Kendi VPS'lerimde kuracağım şekilde, adım adım anlat bana 14 yaşındayım ona göre anlat — Debian, AlmaLinux ve Ubuntu için. Web sitenin her tarafını, header'den footer'e kadar admin panelinde düzeltip silip eklemek istiyorum. Mümkünse Swiss QR Bill Rechnung hazırlama sistemini de admin paneline entegre et. Kontakt bölümünü ultra profesyonelce yap. Sıkça sorulan sorular (~1000) ve sıkça kullanılan cevaplar (~20) ekle.

## Architecture
- Frontend: React 18 + Tailwind + Lucide + Shadcn UI · React Router
- Backend: FastAPI + Motor (Mongo async) · JWT auth · qrbill + reportlab for Swiss QR-Bill PDFs
- DB: MongoDB (async)
- Auth: JWT email/password (ADMIN_USERNAME/ADMIN_PASSWORD via env)

## Implementation completed (Feb 2026)

### Backend
- Site-Settings model expanded: navItems, footerLinks, footerSocial, workSteps, features, reasons, promoVideo, footerAbout/Address/Phone/Email
- FAQ system: 905 entries seeded across 21 categories (Webdesign, E-Commerce, SEO, Hosting & Domain, Mobile, Software, Datenschutz, Performance, Zahlung, KI & Automatisierung, Branding, Ads, Sicherheit, Support, Preise, Rechnung, Allgemein, WordPress, Email & Domain, Marketing, Barrierefreiheit)
- FAQ admin CRUD + force-reseed endpoint
- Email templates: 20 default reply templates (admin CRUD)
- Swiss QR-Bill: complete invoice settings + invoices CRUD + PDF generation (ISO 20022 compliant)
- Contact reply endpoint (with SMTP fallback gracefully when not configured)

### Frontend
- Public site refactored to read from /api/site-settings via SiteSettingsProvider context
- Components wired: Header (nav from settings), Footer (links/social from settings), HowWeWork, Features, WhyUs all dynamic
- New: Ultra-professional KontaktSection.jsx (trust bar, multi-channel cards, sectioned form, datenschutz consent, honeypot anti-bot)
- New: /faq public page with search + category filter + accordion + 905 entries
- Admin sidebar reorganized into 4 sections (Allgemein, Anfragen, Inhalte, Rechnungen)
- New admin pages: FaqsAdmin, InvoicesAdmin, InvoiceSettingsAdmin
- SiteSettings.jsx expanded to **11 tabs**: Hero, Header/Nav, Badge, Buttons, Partners, Stats, HowWeWork, Features, WhyUs, Promo-Video, Footer

### Install Guide
- INSTALL.md (Turkish, 14yo-friendly) for Debian/Ubuntu/AlmaLinux
- install-debian.sh and install-rhel.sh shell scripts

## Test results (iteration_1)
- Backend: 21/21 pass · 905 FAQs · QR-Bill PDF generation verified · all CRUD + auth working
- Frontend: 100% of tested flows · all admin pages render · Kontakt form submits

## Backlog (P1)
- Admin SMTP configuration UI (currently in .env)
- AI-FAQ generator (GPT) inside admin panel
- Email-template dropdown integrated into Contact-Reply form
- Invoice e-mail send (attach PDF)
- Multi-admin user management with bcrypt-hashed accounts
- Split server.py into routers for maintainability (auth, faqs, invoices, contacts, site)
