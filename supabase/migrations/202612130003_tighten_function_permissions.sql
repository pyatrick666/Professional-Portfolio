-- Tighten helper-function execution and make the private rate-limit boundary explicit.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_members
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

create policy "No client access to contact rate limits"
on public.contact_rate_limits
for all
to anon, authenticated
using (false)
with check (false);
