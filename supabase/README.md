# Supabase setup — Portfolio

This directory contains version-controlled database migrations and Edge Function source for the portfolio's dedicated Supabase project.

## Project boundary

The portfolio uses its own Supabase project, separate from Hotel Grand Triveni and SajiloBillss.

- Project name: `pratik-developer-ecosystem`
- Project ref: `drsetjcseofzsrjfjlut`
- Region: Mumbai (`ap-south-1`)
- API URL: `https://drsetjcseofzsrjfjlut.supabase.co`

## Applied migrations

1. `migrations/202612130001_portfolio_foundation.sql` — portfolio tables, RLS, indexes, timestamp triggers and `portfolio-media` storage bucket.
2. `migrations/202612130002_contact_rate_limit.sql` — private hashed-IP rate-limit table and service-role-only rate-limit RPC.
3. `migrations/202612130003_tighten_function_permissions.sql` — changes the admin-check helper to invoker rights, removes anonymous execute access and adds an explicit deny policy for rate-limit rows.
4. `migrations/20261213171946_least_privilege_api_grants.sql` — revokes broad default table grants and explicitly grants public read-only access and authenticated admin operations, with RLS still enforced.

All four migrations have been applied to the dedicated project.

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

The GitHub Pages build currently receives the project URL and publishable key from its workflow. For local development, copy `.env.example` to `.env.local` and use the project's publishable key.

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

## Security notes

- Anonymous visitors can read published portfolio content only.
- Drafts and private contact messages are not publicly readable.
- Only allowlisted administrators can manage portfolio content.
- Contact messages are private; the browser cannot insert them directly.
- Storage uploads and deletes require administrator membership.
- AI provider keys and other privileged credentials must stay in Edge Function secrets.
