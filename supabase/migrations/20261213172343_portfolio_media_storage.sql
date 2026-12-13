-- Public delivery bucket; all management operations remain admin-only through Storage RLS.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  26214400,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio admins can list media objects" on storage.objects;
create policy "Portfolio admins can list media objects"
on storage.objects for select to authenticated
using (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can upload media objects" on storage.objects;
create policy "Portfolio admins can upload media objects"
on storage.objects for insert to authenticated
with check (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can update media objects" on storage.objects;
create policy "Portfolio admins can update media objects"
on storage.objects for update to authenticated
using (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()))
with check (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can delete media objects" on storage.objects;
create policy "Portfolio admins can delete media objects"
on storage.objects for delete to authenticated
using (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));
