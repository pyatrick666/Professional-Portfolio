-- Contact form abuse protection. The hash is derived from the caller IP;
-- raw IP addresses are never stored.
create table if not exists public.contact_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count between 1 and 6)
);
alter table public.contact_rate_limits enable row level security;
revoke all on public.contact_rate_limits from public, anon, authenticated;
grant all on public.contact_rate_limits to service_role;

create or replace function public.consume_contact_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into public.contact_rate_limits (ip_hash, window_started_at, request_count)
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
  set
    request_count = case
      when public.contact_rate_limits.window_started_at < now() - interval '10 minutes' then 1
      else least(public.contact_rate_limits.request_count + 1, 6)
    end,
    window_started_at = case
      when public.contact_rate_limits.window_started_at < now() - interval '10 minutes' then now()
      else public.contact_rate_limits.window_started_at
    end
  returning request_count into v_count;

  return v_count <= 5;
end;
$$;
revoke all on function public.consume_contact_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_contact_rate_limit(text) to service_role;
