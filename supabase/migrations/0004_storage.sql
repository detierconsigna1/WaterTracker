-- =============================================================================
-- WaterTrack · 0004_storage.sql
--
-- Photo buckets + policies. Path convention:  {bucket}/{owner-or-entity}/{file}
-- Public buckets  : source, station, inspection, advisory imagery (transparency)
-- Private buckets : incident evidence, avatars (signed URLs only)
-- =============================================================================

begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('source-photos',      'source-photos',      true,  2097152, array['image/jpeg','image/png','image/webp']),
  ('station-photos',     'station-photos',     true,  2097152, array['image/jpeg','image/png','image/webp']),
  ('inspection-photos',  'inspection-photos',  true,  2097152, array['image/jpeg','image/png','image/webp']),
  ('advisory-attachments','advisory-attachments', true, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('incident-photos',    'incident-photos',    false, 3145728, array['image/jpeg','image/png','image/webp']),
  ('avatars',            'avatars',            false, 1048576, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Public buckets: world-readable, authenticated uploads only.
create policy wt_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('source-photos','station-photos','inspection-photos','advisory-attachments'));

create policy wt_public_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('source-photos','station-photos','inspection-photos','advisory-attachments')
    and owner = auth.uid()
  );

create policy wt_public_update_own on storage.objects
  for update to authenticated
  using (bucket_id in ('source-photos','station-photos','inspection-photos','advisory-attachments')
         and (owner = auth.uid() or public.fn_is_admin()))
  with check (owner = auth.uid() or public.fn_is_admin());

-- Incident evidence: readable only by people who can see the ticket.
-- Expected path: incident-photos/{incident_id}/{file}
create policy wt_incident_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'incident-photos'
    and public.fn_can_see_incident(((storage.foldername(name))[1])::uuid)
  );

create policy wt_incident_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'incident-photos'
    and owner = auth.uid()
    and public.fn_can_see_incident(((storage.foldername(name))[1])::uuid)
  );

-- Avatars: self only.
create policy wt_avatar_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (owner = auth.uid() or public.fn_is_staff())
  );

create policy wt_avatar_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and owner = auth.uid());

create policy wt_avatar_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and owner = auth.uid())
  with check (owner = auth.uid());

-- Admins can clean up any object (soft delete is the app default, but storage
-- has no soft delete, so this is deliberately narrow).
create policy wt_admin_delete on storage.objects
  for delete to authenticated
  using (public.fn_is_admin());

-- ---------------------------------------------------------------------------
-- Realtime: only the tables the UI subscribes to.
-- Wrapped so a vanilla Postgres (no supabase_realtime publication) still runs.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  tables text[] := array['incidents','incident_updates','advisories','outages','notifications','water_sources'];
begin
  foreach t in array tables loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then
      raise notice 'realtime not configured for % (%).', t, sqlerrm;
    end;
  end loop;
end;
$$;

commit;
