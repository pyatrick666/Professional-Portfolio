# Supabase setup — Portfolio

This directory contains version-controlled database migrations and Edge Function source for the portfolio's dedicated Supabase project.

## Project boundary

The portfolio uses its own Supabase project, separate from Hotel Grand Triveni and SajiloBillss. Do not reuse the other projects' credentials or database objects.

- Project name: `pratik-developer-ecosystem`
- Project ref: `drsetjcseofzsrjfjlut`
- Region: Mumbai (`ap-south-1`)
- API URL: `https://drsetjcseofzsrjfjlut.supabase.co`

## Applied migrations

1. `migrations/202612130001_portfolio_foundation.sql` — core portfolio tables, RLS, indexes and timestamp triggers.
2. `migrations/202612130002_contact_rate_limit.sql` — private hashed-IP rate-limit table and service-role-only rate-limit RPC.
3. `migrations/202612130003_tighten_function_permissions.sql` — invoker-rights admin helper and restricted function permissions.
4. `migrations/20261213171946_least_privilege_api_grants.sql` — explicit least-privilege Data API grants.
5. `migrations/20261213172343_portfolio_media_storage.sql` — public-delivery media bucket with admin-only object management policies.
6. `migrations/20261213172620_consolidate_public_read_policies.sql` — role-specific public/authenticated read policies and admin write policies.

All six migrations have been applied to the dedicated project and verified in migration history.

## Contact submission function

`functions/contact-submit/index.ts` is deployed as the `contact-submit` Edge Function (version 2).

It validates fields and lengths, checks the allowed origin, uses a honeypot, rate-limits to five submissions per hashed IP per ten-minute window, and inserts messages with the server-side service role. The raw IP is not stored. Anonymous users cannot insert directly into `contact_messages`.

The function's public endpoint is:

`https://drsetjcseofzsrjfjlut.supabase.co/functions/v1/contact-submit`

The function is intentionally deployed with JWT verification disabled because it accepts public contact form submissions; it implements its own input, origin and rate-limit checks. The service-role key remains inside Supabase's function environment and is never included in the website.

## Browser environment

The static app may use only these public values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The GitHub Pages build currently receives the project URL and publishable key from its workflow. The publishable key is intentionally public; it is not a service-role secret. For local development, copy `.env.example` to `.env.local` and use the project's publishable key.

A publishable key is designed for browser use. RLS remains the authorization boundary. Never expose service-role or secret keys, and never prefix them with `NEXT_PUBLIC_`.

## Provision the first administrator

1. In Supabase Dashboard → Authentication → Users, create or invite your own administrator account. The website intentionally has no public sign-up route.
2. Locate that exact user in the Auth users list.
3. Copy its UUID.
4. As the project owner, run this statement in the Supabase SQL editor, replacing the placeholder with the verified UUID:

```sql
insert into public.admin_members (user_id)
values ('REPLACE-WITH-VERIFIED-AUTH-USER-UUID')
on conflict (user_id) do nothing;
```

No client-side policy permits self-registration as an administrator. Do not create a public admin-registration endpoint.

## Current administrator account

The allowlisted administrator account has already been provisioned in Supabase Auth and added to `admin_members`. Sign in with the matching Supabase Auth email and password at `/studio/login`. If you do not know the password, use the Supabase Auth password-reset flow; never create a second public sign-up path.

## Security notes

- Anonymous visitors can read published portfolio content only.
- Drafts and private contact messages are not publicly readable.
- Only allowlisted administrators can manage portfolio content.
- Contact messages are private; the browser cannot insert them directly.
- Storage uploads, object listing, and deletion require administrator membership. Public media downloads work because the bucket is public; never upload private or sensitive files there.
- The Supabase security advisor currently reports leaked-password protection disabled. Supabase documents this feature as available on the Pro plan and above. If this project remains on Free, this warning cannot be cleared without a plan upgrade; do not upgrade or incur billing without an explicit decision. Use a strong unique administrator password and MFA where available.
- AI provider keys and other privileged credentials must stay in Edge Function secrets.


## Public portfolio AI assistant

The public homepage includes a grounded portfolio Q&A assistant. Its `portfolio-assistant` Edge Function reads only published projects and published skills through the public Data API, adds approved public profile/coursework details, and calls the configured language model. It is rate-limited using the existing hashed-IP rate-limit RPC; the assistant uses a separate IP-hash namespace from contact submissions.

The function is deployed to the portfolio project at:

`https://drsetjcseofzsrjfjlut.supabase.co/functions/v1/portfolio-assistant`

Required production secret:

- `OPENAI_API_KEY` — create this in Supabase Dashboard → Edge Functions → Secrets. Do not place it in GitHub, browser environment variables, or the public repository.

Optional secret:

- `OPENAI_MODEL` — defaults to `gpt-4o-mini`.

The function also uses Supabase's injected `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` values only inside the Edge Function runtime. The service-role key is used only to call the rate-limit RPC and is never returned to the browser.

The private Studio → Public AI assistant panel controls the public visibility and welcome message using the public `site_settings` key `portfolio_assistant`. The assistant UI is visible by default until an administrator saves a disabled setting. Model replies remain unavailable until `OPENAI_API_KEY` is configured.
