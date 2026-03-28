# TempMail - Temporary Email Service

## Project Overview
A full-stack temporary email service with admin panel, blog, landing pages, custom domains, and newsletter functionality.

## Architecture

### Backend
- **Runtime**: Node.js with TypeScript (tsx)
- **Framework**: Express.js
- **Database**: MongoDB via Mongoose (models in `server/models/`)
- **Auth**: JWT tokens (`server/middleware/auth.ts`)
- **File uploads**: Multer to `uploads/` directory

### Frontend
- **Framework**: React + Vite
- **Routing**: wouter
- **UI**: shadcn/ui + Tailwind CSS
- **Data fetching**: TanStack Query v5
- **Forms**: react-hook-form + zodResolver

## Backend Structure

```
server/
├── routes.ts              # Main aggregator (no IMAP test route)
├── routes/
│   ├── admin.routes.ts    # All /api/admin/* routes (auth+admin middleware)
│   ├── auth.routes.ts     # /api/auth/*
│   ├── contact.routes.ts  # /api/contact POST
│   ├── domain.routes.ts   # /api/domains, /api/domain/*, /api/user/*
│   ├── mailbox.routes.ts  # /api/mailbox/*
│   ├── newsletter.routes.ts # /api/newsletter/*
│   └── public.routes.ts   # /api/page-content, /api/homepage-content, etc.
├── controllers/
│   ├── auth.controller.ts
│   ├── domain.controller.ts
│   ├── mailbox.controller.ts
│   ├── newsletter.controller.ts
│   ├── public.controller.ts
│   └── admin/
│       ├── contacts.controller.ts
│       ├── content.controller.ts  # blog, pages, ads, site-settings, homepage, landing, faq
│       ├── domains.controller.ts
│       ├── emailTemplates.controller.ts
│       ├── logs.controller.ts
│       ├── settings.controller.ts # app-settings, imap, smtp, domain-limits, instructions
│       ├── storage.controller.ts
│       └── users.controller.ts
└── middleware/
    ├── auth.ts            # authMiddleware, adminMiddleware, optionalAuthMiddleware
    └── domain-auth.ts
```

## Frontend Admin Structure

```
client/src/pages/
├── admin.tsx              # Re-export → ./admin/index
└── admin/
    ├── index.tsx          # Main shell with sidebar navigation
    └── sections/
        ├── SettingsSection.tsx        # App settings, IMAP (save only, NO test btn), SMTP
        ├── UsersSection.tsx
        ├── DomainsSection.tsx
        ├── BlogSection.tsx
        ├── PagesSection.tsx
        ├── AdsSection.tsx
        ├── SiteSection.tsx
        ├── ContactsSection.tsx
        ├── HomepageSection.tsx
        ├── LandingPagesSection.tsx
        ├── FaqPageSection.tsx
        ├── EmailTemplatesSection.tsx
        ├── LogsSection.tsx
        ├── StorageSection.tsx
        ├── DomainLimitsSection.tsx
        └── DomainInstructionsSection.tsx
```

## IMAP Design Decision
- IMAP logic is handled by a **separate standalone IMAP module** (not this backend)
- The main backend stores IMAP settings in MongoDB via `/api/admin/settings/imap` (save only)
- There is NO IMAP test endpoint in this backend — the test button has been removed from UI
- The standalone module reads credentials from MongoDB directly

## Key Files
- `client/src/lib/admin-api.ts` — All authenticated admin API call functions
- `shared/schema.ts` — Mongoose models, Zod schemas, TypeScript types
- `server/models/index.ts` — Mongoose model exports
- `server/db.ts` — MongoDB connection + `isDBConnected()` export
- `server/services/cron.ts` — Background jobs
- `server/services/imap.ts` — IMAP service (standalone; not imported in routes)

## Running
- Workflow: `Start application` → `npm run dev`
- Backend: Express on port 5000
- Frontend: Vite dev server (proxied through Express)
