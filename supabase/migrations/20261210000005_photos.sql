-- Photos for businesses and deals. Anyone can view them; only staff can change them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Staff manage photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'photos' and (select private.is_staff()))
  with check (bucket_id = 'photos' and (select private.is_staff()));
