-- Modul 1: privasi akun.
--
-- Spesifikasi 4.1: akun publik (default) terlihat semua pengguna login; akun
-- privat hanya memperlihatkan profil publik & konten kepada pengikutnya.
-- Karena fitur Follow baru ada di tahap 2, konten akun privat disembunyikan
-- dari pengguna lain untuk sekarang. Profil (username, avatar, bio) tetap
-- terlihat agar akun tidak "hilang"; yang disembunyikan adalah tanaman dan
-- postingnya.
--
-- Idempoten: aman dijalankan berulang. Padanan blok ini ada di schema.sql.

create or replace function public.can_view_profile_content(owner_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select owner_id = (select auth.uid())
      or public.is_moderator()
      or exists (
        select 1
        from public.profiles
        where id = owner_id
          and not is_private
      );
$$;

revoke all on function public.can_view_profile_content(uuid) from public;
grant execute on function public.can_view_profile_content(uuid) to authenticated;

drop policy if exists "plants_select" on public.user_plants;
create policy "plants_select" on public.user_plants
  for select to authenticated using (public.can_view_profile_content(user_id));

drop policy if exists "posts_select" on public.community_posts;
create policy "posts_select" on public.community_posts
  for select to authenticated using (public.can_view_profile_content(user_id));

drop policy if exists "post_images_select" on public.post_images;
create policy "post_images_select" on public.post_images
  for select to authenticated
  using (exists (
    select 1 from public.community_posts p
    where p.id = post_id
  ));
