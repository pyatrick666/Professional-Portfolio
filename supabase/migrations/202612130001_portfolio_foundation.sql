-- Portfolio developer ecosystem: foundational schema
-- Apply only to the dedicated portfolio Supabase project.
-- This migration is additive and does not modify existing application data.

create extension if not exists pgcrypto;

create table if not exists public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_members
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  repository_url text,
  demo_url text,
  started_at date,
  completed_at date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_slug_format check (slug ~ '^[a-z0-9]+([-][a-z0-9]+)*$')
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null,
  status text not null default 'developing'
    check (status in ('demonstrated', 'developing', 'planned')),
  description text not null default '',
  evidence_url text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_skills (
  project_id uuid not null references public.projects(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  primary key (project_id, skill_id)
);

create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null unique,
  media_type text not null default 'image'
    check (media_type in ('image', 'video', 'diagram')),
  alt_text text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  title text not null,
  body text not null,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null,
  occurred_at date not null,
  evidence_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  organization text,
  opportunity text,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'replied', 'archived')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists skills_set_updated_at on public.skills;
create trigger skills_set_updated_at before update on public.skills
for each row execute function public.set_updated_at();

drop trigger if exists project_updates_set_updated_at on public.project_updates;
create trigger project_updates_set_updated_at before update on public.project_updates
for each row execute function public.set_updated_at();

drop trigger if exists milestones_set_updated_at on public.milestones;
create trigger milestones_set_updated_at before update on public.milestones
for each row execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.admin_members enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.project_skills enable row level security;
alter table public.project_media enable row level security;
alter table public.project_updates enable row level security;
alter table public.milestones enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

-- Admin membership is provisioned manually by a trusted project owner.
-- No client-side policy allows users to add themselves as administrators.
create policy "Admins can read their own membership"
on public.admin_members for select to authenticated
using (user_id = (select auth.uid()));

create policy "Public can read published projects"
on public.projects for select to anon, authenticated
using (status = 'published');

create policy "Admins can manage projects"
on public.projects for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read published skills"
on public.skills for select to anon, authenticated
using (published = true);

create policy "Admins can manage skills"
on public.skills for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read skills for published projects"
on public.project_skills for select to anon, authenticated
using (
  exists (
    select 1 from public.projects p
    where p.id = project_id and p.status = 'published'
  )
);

create policy "Admins can manage project skills"
on public.project_skills for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read media for published projects"
on public.project_media for select to anon, authenticated
using (
  exists (
    select 1 from public.projects p
    where p.id = project_id and p.status = 'published'
  )
);

create policy "Admins can manage project media"
on public.project_media for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read published updates for published projects"
on public.project_updates for select to anon, authenticated
using (
  published = true
  and exists (
    select 1 from public.projects p
    where p.id = project_id and p.status = 'published'
  )
);

create policy "Admins can manage project updates"
on public.project_updates for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read published milestones"
on public.milestones for select to anon, authenticated
using (published = true);

create policy "Admins can manage milestones"
on public.milestones for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

-- Contact submissions are intentionally not insertable directly from the browser.
-- A validated Edge Function will accept submissions and write with server credentials.
create policy "Admins can read contact messages"
on public.contact_messages for select to authenticated
using ((select public.is_portfolio_admin()));

create policy "Admins can update contact messages"
on public.contact_messages for update to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create policy "Public can read public site settings"
on public.site_settings for select to anon, authenticated
using (is_public = true);

create policy "Admins can manage site settings"
on public.site_settings for all to authenticated
using ((select public.is_portfolio_admin()))
with check ((select public.is_portfolio_admin()));

create index if not exists projects_status_sort_idx
  on public.projects (status, featured desc, sort_order);
create index if not exists skills_category_sort_idx
  on public.skills (category, sort_order);
create index if not exists project_media_project_sort_idx
  on public.project_media (project_id, sort_order);
create index if not exists project_updates_project_published_idx
  on public.project_updates (project_id, published, published_at desc);
create index if not exists milestones_published_date_idx
  on public.milestones (published, occurred_at desc);
create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

-- Public read access is enabled for portfolio media; writes remain admin-only.
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = excluded.public;

create policy "Admins can upload portfolio media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio-media'
  and (select public.is_portfolio_admin())
);

create policy "Admins can update portfolio media"
on storage.objects for update to authenticated
using (
  bucket_id = 'portfolio-media'
  and (select public.is_portfolio_admin())
)
with check (
  bucket_id = 'portfolio-media'
  and (select public.is_portfolio_admin())
);

create policy "Admins can delete portfolio media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'portfolio-media'
  and (select public.is_portfolio_admin())
);
