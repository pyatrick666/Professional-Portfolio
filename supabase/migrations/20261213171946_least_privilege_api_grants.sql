-- Enforce least-privilege SQL grants in addition to row-level security.
revoke all on table
  public.admin_members,
  public.projects,
  public.skills,
  public.project_skills,
  public.project_media,
  public.project_updates,
  public.milestones,
  public.contact_messages,
  public.site_settings,
  public.contact_rate_limits
from anon, authenticated;

-- Public read-only portfolio data.
grant select on table
  public.projects,
  public.skills,
  public.project_skills,
  public.project_media,
  public.project_updates,
  public.milestones,
  public.site_settings
to anon;

-- Signed-in administrators receive SQL privileges, still constrained by RLS.
grant select on table public.admin_members to authenticated;
grant select, insert, update, delete on table
  public.projects,
  public.skills,
  public.project_skills,
  public.project_media,
  public.project_updates,
  public.milestones,
  public.site_settings
to authenticated;
grant select, update on table public.contact_messages to authenticated;

-- The Edge Function uses service_role; keep its required access explicit.
grant select, insert, update, delete on table
  public.contact_messages,
  public.contact_rate_limits
to service_role;
