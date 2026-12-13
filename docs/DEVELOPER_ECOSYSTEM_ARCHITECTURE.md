# Developer Ecosystem — Architecture & Delivery Plan

**Project:** Pratik Poudel portfolio expansion  
**Repository:** `pyatrick666/Professional-Portfolio`  
**Production domain:** https://pratikpoudel.info.np  
**Architecture:** Hybrid public portfolio + private command center

## Product direction

Keep the existing VS Code-inspired portfolio as the public-facing identity. Add richer project case studies, technical labs and a recruiter-friendly experience. Add a separately protected Studio experience for content management and operational visibility.

The public site must remain usable without JavaScript-dependent admin features or an AI provider key.

## Current hosting constraint

The existing site uses Next.js static export and GitHub Pages. Static export does not run Next.js API routes or server-side rendering. Supabase client-side Auth and RLS-protected data access can work with static hosting, while privileged operations must run in Supabase Edge Functions. Do not put service-role keys or provider secrets in browser bundles.

If future features require server-side rendering, private server routes or long-running Python services, move that application to a server-capable host as a deliberate later migration. Do not silently break the existing Pages deployment.

## Target components

- **Public web:** Next.js, React, TypeScript, existing CSS Modules and visual identity.
- **Data platform:** dedicated Supabase project with PostgreSQL, Auth, Storage and Edge Functions.
- **GitHub integration:** GitHub Actions scheduled snapshot + public GitHub API data; cached data should be resilient to rate limits.
- **AI assistant:** optional Edge Function or Python service, using curated public portfolio content. AI provider credentials stay server-side.
- **Labs:** browser-only HTML/CSS/JavaScript playground in a sandboxed iframe; networking/security experiences are educational simulations.
- **CI/CD:** GitHub Actions build, lint, type-check, tests and Pages deployment.

## Public routes

- `/` — VS Code-inspired public homepage
- `/ecosystem` — developer command center overview
- `/about` — profile and education
- `/projects` — project directory
- `/projects/[slug]` — case study (static paths must be exported)
- `/skills` — skills with evidence and learning status
- `/github` — cached GitHub activity
- `/labs` — technical labs
- `/journey` — published milestones
- `/docs` — engineering documentation
- `/contact` — opportunity submission

## Studio routes

- `/studio/login` — Supabase Auth
- `/studio` — overview
- `/studio/projects` — project CRUD
- `/studio/skills` — skills management
- `/studio/media` — media library
- `/studio/milestones` — timeline management
- `/studio/messages` — inquiry review
- `/studio/settings` — public settings

Studio is a client-authenticated static route initially. Every data operation is still enforced by PostgreSQL RLS. Hiding a route is not an authorization boundary.

## Database

The initial migration creates:
- `admin_members`
- `projects`
- `skills`
- `project_skills`
- `project_media`
- `project_updates`
- `milestones`
- `contact_messages`
- `site_settings`

The media bucket is created in migration `20261213172343_portfolio_media_storage.sql`; update timestamps, indexes and RLS policies are version-controlled across the six migrations. Contact messages have no anonymous direct-insert policy. A second migration adds hashed-IP rate limiting, and the deployed `contact-submit` Edge Function validates public submissions before writing with server-side credentials.

## Security model

1. Enable RLS on every exposed table.
2. Anonymous visitors read published content only.
3. Authenticated administrators are explicitly allowlisted in `admin_members`.
4. Users cannot self-register as administrators.
5. Supabase service-role keys and AI/email provider secrets never enter public code.
6. Contact submissions are validated and rate-limited server-side.
7. Public media is read-only; uploads and deletion require administrator membership.
8. Avoid collecting unnecessary visitor data.

## Delivery phases

### Phase 1 — Foundation
- Preserve the current production website and custom domain.
- Add this architecture document and the initial database migration.
- Create a dedicated Supabase project after selecting the correct organization.
- Apply the migration and inspect Supabase security findings.

### Phase 2 — Data integration
- Add Supabase client configuration using public URL and publishable key environment variables.
- Add typed data access for published projects and skills.
- Migrate existing project metadata carefully; retain the existing static fallback until data is verified.

### Phase 3 — Studio
- Implement login, membership check and logout.
- Add project, skill, milestone and media management.
- Test every operation against RLS as anonymous, ordinary authenticated and administrator users.

### Phase 4 — Contact and operations
- Implement a validated contact Edge Function with rate limiting and spam controls.
- Add private inquiry review.
- Add CI checks and deployment status visibility.

### Phase 5 — Intelligence and labs
- Add GitHub snapshot improvements.
- Add AI assistant only after a provider and budget are selected.
- Add sandboxed coding playground and networking simulations.
- Add documentation and release notes.

## Implemented in the current feature branch

- Supabase-backed `/ecosystem` project and skill content with static fallback.
- `/studio/login` and `/studio` with allowlist checks.
- Project draft creation, full project editing, publish/feature/archive controls.
- Skill creation, status and visibility controls.
- Admin-only project media upload and deletion, with MIME and 25 MB size validation.
- Milestone creation, publish/unpublish and deletion; published milestones render publicly.
- Private contact inbox review and status updates.
- Contact-submit Edge Function with validation, honeypot, origin checks and hashed-IP rate limiting.

## Definition of done

- Existing public site and custom domain continue to work.
- No secrets are committed or exposed in browser bundles.
- Published content is readable anonymously; drafts are not.
- Only the allowlisted administrator can mutate portfolio content.
- Contact submissions persist without exposing database write credentials.
- Mobile, accessibility, lint, type-check and browser tests pass.
- Deployment is verified through GitHub Actions before announcing release.

## Decisions deliberately deferred

- Dedicated API subdomain or separate server-side app.
- Paid AI provider and model.
- Email delivery vendor.
- Analytics/event retention policy.
- Public comments, accounts or user-generated code storage.
