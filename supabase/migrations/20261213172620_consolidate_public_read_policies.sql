-- Consolidate public reads by role to avoid overlapping permissive policies.
-- Anonymous visitors read only public rows. Authenticated admins can also read drafts.

-- Projects
drop policy if exists "Admins can manage projects" on public.projects;
drop policy if exists "Public can read published projects" on public.projects;
create policy "Anon can read published projects" on public.projects for select to anon using (status = 'published');
create policy "Authenticated can read published projects or admin records" on public.projects for select to authenticated using (status = 'published' or (select public.is_portfolio_admin()));
create policy "Admins can insert projects" on public.projects for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update projects" on public.projects for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete projects" on public.projects for delete to authenticated using ((select public.is_portfolio_admin()));

-- Skills
drop policy if exists "Admins can manage skills" on public.skills;
drop policy if exists "Public can read published skills" on public.skills;
create policy "Anon can read published skills" on public.skills for select to anon using (published = true);
create policy "Authenticated can read published skills or admin records" on public.skills for select to authenticated using (published = true or (select public.is_portfolio_admin()));
create policy "Admins can insert skills" on public.skills for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update skills" on public.skills for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete skills" on public.skills for delete to authenticated using ((select public.is_portfolio_admin()));

-- Project media
drop policy if exists "Admins can manage project media" on public.project_media;
drop policy if exists "Public can read media for published projects" on public.project_media;
create policy "Anon can read media for published projects" on public.project_media for select to anon using (exists (select 1 from public.projects p where p.id = project_media.project_id and p.status = 'published'));
create policy "Authenticated can read published media or admin records" on public.project_media for select to authenticated using (exists (select 1 from public.projects p where p.id = project_media.project_id and p.status = 'published') or (select public.is_portfolio_admin()));
create policy "Admins can insert project media" on public.project_media for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update project media" on public.project_media for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete project media" on public.project_media for delete to authenticated using ((select public.is_portfolio_admin()));

-- Project skills
drop policy if exists "Admins can manage project skills" on public.project_skills;
drop policy if exists "Public can read skills for published projects" on public.project_skills;
create policy "Anon can read skills for published projects" on public.project_skills for select to anon using (exists (select 1 from public.projects p where p.id = project_skills.project_id and p.status = 'published'));
create policy "Authenticated can read published project skills or admin records" on public.project_skills for select to authenticated using (exists (select 1 from public.projects p where p.id = project_skills.project_id and p.status = 'published') or (select public.is_portfolio_admin()));
create policy "Admins can insert project skills" on public.project_skills for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update project skills" on public.project_skills for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete project skills" on public.project_skills for delete to authenticated using ((select public.is_portfolio_admin()));

-- Project updates
drop policy if exists "Admins can manage project updates" on public.project_updates;
drop policy if exists "Public can read published updates for published projects" on public.project_updates;
create policy "Anon can read published project updates" on public.project_updates for select to anon using (published = true and exists (select 1 from public.projects p where p.id = project_updates.project_id and p.status = 'published'));
create policy "Authenticated can read published updates or admin records" on public.project_updates for select to authenticated using ((published = true and exists (select 1 from public.projects p where p.id = project_updates.project_id and p.status = 'published')) or (select public.is_portfolio_admin()));
create policy "Admins can insert project updates" on public.project_updates for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update project updates" on public.project_updates for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete project updates" on public.project_updates for delete to authenticated using ((select public.is_portfolio_admin()));

-- Milestones
drop policy if exists "Admins can manage milestones" on public.milestones;
drop policy if exists "Public can read published milestones" on public.milestones;
create policy "Anon can read published milestones" on public.milestones for select to anon using (published = true);
create policy "Authenticated can read published milestones or admin records" on public.milestones for select to authenticated using (published = true or (select public.is_portfolio_admin()));
create policy "Admins can insert milestones" on public.milestones for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update milestones" on public.milestones for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete milestones" on public.milestones for delete to authenticated using ((select public.is_portfolio_admin()));

-- Site settings
drop policy if exists "Admins can manage site settings" on public.site_settings;
drop policy if exists "Public can read public site settings" on public.site_settings;
create policy "Anon can read public site settings" on public.site_settings for select to anon using (is_public = true);
create policy "Authenticated can read public settings or admin records" on public.site_settings for select to authenticated using (is_public = true or (select public.is_portfolio_admin()));
create policy "Admins can insert site settings" on public.site_settings for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Admins can update site settings" on public.site_settings for update to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins can delete site settings" on public.site_settings for delete to authenticated using ((select public.is_portfolio_admin()));
