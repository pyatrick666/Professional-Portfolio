# Supabase setup — Portfolio

This directory contains version-controlled database migrations and Edge Function source for the portfolio's dedicated Supabase project.

## Important

Use a **separate Supabase project** for the portfolio. Do not reuse the Hotel Grand Triveni, hotel booking demo or SajiloBillss databases.

## Initial migration

`migrations/202612130001_portfolio_foundation.sql` creates the initial portfolio schema, RLS policies and `portfolio-media` storage bucket.

Apply it only after confirming the target Supabase project and organization. Review the SQL and security findings after applying it.

## Provision the first administrator

1. Sign up your own account through Supabase Auth after the project is configured.
2. Locate that exact user in the Supabase Auth users list.
3. Copy its UUID.
4. As the project owner, run this statement in the Supabase SQL editor, replacing the placeholder with the verified UUID:

```sql
insert into public.admin_members (user_id)
values ('REPLACE-WITH-VERIFIED-AUTH-USER-UUID')
on conflict (user_id) do nothing;
```

Never expose a public admin-registration endpoint. The migration intentionally provides no client-side insert policy for `admin_members`.

## Environment variables

The static public app may use only:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

These are public client configuration values. RLS is the security boundary.

Keep service-role/secret keys, AI keys and email provider credentials in Edge Function secrets. Never prefix them with `NEXT_PUBLIC_`.

## Contact form

The migration intentionally does not allow anonymous direct inserts into `contact_messages`. Implement a public Edge Function that validates input, applies rate limits/spam checks, and writes using server-side credentials. Do not weaken table RLS to make the form work.
