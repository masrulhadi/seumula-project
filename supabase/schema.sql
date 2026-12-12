-- =====================================================================
-- Seumula: skema database (Supabase / PostgreSQL)
-- Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel > Run
-- Aman dijalankan berulang (memakai "if not exists" dan "drop policy if exists").
-- =====================================================================

-- Hapus sisa proyek kopi (hapus tanda -- di bawah ini jika tabel kopi masih ada)
-- drop table if exists public.kopi;

-- ---------------------------------------------------------------------
-- 1. TABEL
-- ---------------------------------------------------------------------

-- 1.1 profiles: satu baris per akun. id sama dengan id di auth.users.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null unique,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- Kolom profil untuk MVP (spesifikasi 4.1): bio, nama tampilan, akun privat,
-- dan peran untuk moderasi. Ditulis `add column if not exists` agar database
-- lama ikut diperbarui.
alter table public.profiles add column if not exists bio          text;
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists is_private   boolean not null default false;
alter table public.profiles add column if not exists role         text not null default 'user';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('user', 'moderator', 'admin'));

alter table public.profiles drop constraint if exists profiles_display_name_length;
alter table public.profiles
  add constraint profiles_display_name_length
  check (display_name is null or char_length(display_name) between 1 and 60);

alter table public.profiles drop constraint if exists profiles_bio_length;
alter table public.profiles
  add constraint profiles_bio_length
  check (bio is null or char_length(bio) <= 300);

-- Username disimpan huruf kecil dan hanya [a-z0-9_] agar "Budi" dan "budi"
-- tidak bisa menjadi dua akun berbeda. Constraint `unique` biasa bersifat
-- case-sensitive, jadi ditambah indeks unik pada lower(username).
create unique index if not exists profiles_username_lower_key
  on public.profiles (lower(username));

alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles
  add constraint profiles_username_format
  check (username = lower(username) and username ~ '^[a-z0-9_]{3,20}$');

create or replace function public.normalize_username()
returns trigger
language plpgsql
as $$
begin
  new.username := lower(btrim(new.username));
  return new;
end;
$$;

drop trigger if exists profiles_normalize_username on public.profiles;
create trigger profiles_normalize_username
  before insert or update of username on public.profiles
  for each row execute function public.normalize_username();

-- 1.2 plant_catalog: isi ensiklopedia (hanya dibaca aplikasi).
create table if not exists public.plant_catalog (
  id                         uuid primary key default gen_random_uuid(),
  common_name                text not null,
  scientific_name            text,
  light_requirement          text check (light_requirement in ('rendah', 'sedang', 'terang')),
  water_frequency_days       int  not null default 7  check (water_frequency_days > 0),
  fertilizer_frequency_days  int  not null default 30 check (fertilizer_frequency_days > 0),
  humidity_level             text check (humidity_level in ('rendah', 'sedang', 'tinggi')),
  pet_safe                   boolean not null default false,
  care_guide                 text,
  image_url                  text,
  created_at                 timestamptz not null default now()
);

-- Kolom profil spesies untuk Ensiklopedia (spesifikasi 3.4 / 4.8).
-- Ditulis sebagai `alter table ... add column if not exists` agar database
-- yang sudah dibuat sebelum kolom ini ada ikut diperbarui dengan aman.
alter table public.plant_catalog add column if not exists family          text;
alter table public.plant_catalog add column if not exists origin          text;
alter table public.plant_catalog add column if not exists description   text;
alter table public.plant_catalog add column if not exists soil_mix      text;
alter table public.plant_catalog add column if not exists propagation   text;
alter table public.plant_catalog add column if not exists common_issues text;

-- 1.3 user_plants: tanaman di "Kebun Saya".
create table if not exists public.user_plants (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  catalog_id    uuid references public.plant_catalog(id) on delete set null,
  nickname      text not null,
  species_name  text,
  location_type text check (location_type in ('terang', 'teduh')),
  photo_url     text,
  created_at    timestamptz not null default now()
);

-- 1.4 care_schedules: jadwal perawatan per tanaman (siram, pupuk, dst).
create table if not exists public.care_schedules (
  id             uuid primary key default gen_random_uuid(),
  user_plant_id  uuid not null references public.user_plants(id) on delete cascade,
  task_type      text not null check (task_type in ('water', 'fertilize', 'mist', 'repot')),
  interval_days  int  not null check (interval_days > 0),
  next_due_date  date not null,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  unique (user_plant_id, task_type)
);

-- 1.5 care_logs: riwayat perawatan = isi jurnal / timeline.
create table if not exists public.care_logs (
  id             uuid primary key default gen_random_uuid(),
  user_plant_id  uuid not null references public.user_plants(id) on delete cascade,
  action_type    text not null check (action_type in
                   ('water', 'fertilize', 'mist', 'repot', 'progress_photo', 'note')),
  notes          text,
  photo_url      text,
  logged_at      timestamptz not null default now()
);

-- 1.6 community_posts: posting di feed.
create table if not exists public.community_posts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  label            text not null check (label in ('pamer', 'tanya', 'tips')),
  content          text not null,
  image_url        text,
  user_plant_id    uuid references public.user_plants(id) on delete set null,
  best_comment_id  uuid,  -- diisi penulis posting (Jawaban Terbaik); relasi ditambah di bawah
  created_at       timestamptz not null default now()
);

-- 1.7 post_comments: komentar pada posting.
create table if not exists public.post_comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.community_posts(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  content     text not null,
  created_at  timestamptz not null default now()
);

-- Relasi "Jawaban Terbaik" (dibuat setelah post_comments ada karena saling merujuk).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'community_posts_best_comment_fk') then
    alter table public.community_posts
      add constraint community_posts_best_comment_fk
      foreign key (best_comment_id) references public.post_comments(id) on delete set null;
  end if;
end $$;

-- FK di atas hanya menjamin komentarnya ada. Trigger ini menjamin komentar itu
-- benar-benar milik posting yang sama, sehingga best_comment_id tidak bisa
-- menunjuk jawaban dari posting lain.
create or replace function public.validate_best_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.best_comment_id is not null and not exists (
    select 1
    from public.post_comments c
    where c.id = new.best_comment_id
      and c.post_id = new.id
  ) then
    raise exception 'Jawaban terbaik harus komentar dari posting ini'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists posts_validate_best_comment on public.community_posts;
create trigger posts_validate_best_comment
  before insert or update of best_comment_id on public.community_posts
  for each row execute function public.validate_best_comment();

-- 1.8 post_likes: satu suka per pengguna per posting (kunci utama gabungan).
create table if not exists public.post_likes (
  post_id     uuid not null references public.community_posts(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 1.9 post_categories: kategori tetap untuk posting, cerita, dan pertanyaan.
create table if not exists public.post_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name        text not null,
  description text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

-- 1.10 post_images: banyak foto per postingan. Cerita dan pertanyaan memakai
-- tabel gambar sendiri saat modulnya dibuat (keputusan: kolom FK terpisah,
-- bukan polimorfik, agar integritas referensinya nyata).
create table if not exists public.post_images (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.community_posts(id) on delete cascade,
  url        text not null,
  position   int not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  unique (post_id, position)
);

-- 1.11 tags & post_tags: hashtag bebas pada postingan.
create table if not exists public.tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique
               check (name = lower(name) and name ~ '^[a-z0-9_-]{1,30}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.post_tags (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  tag_id  uuid not null references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

-- 1.12 notifications: notifikasi in-app (spesifikasi 4.10). Baris dibuat oleh
-- trigger/RPC, bukan langsung oleh klien, agar tidak bisa mengirim notifikasi
-- palsu ke pengguna lain.
create table if not exists public.notifications (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  actor_id       uuid references public.profiles(id) on delete set null,
  type           text not null check (type in
                   ('post_like', 'comment', 'answer', 'story_interaction',
                    'care_reminder', 'system')),
  reference_type text check (reference_type in
                   ('post', 'story', 'question', 'answer', 'care_schedule')),
  reference_id   uuid,
  title          text,
  body           text,
  is_read        boolean not null default false,
  read_at        timestamptz,
  created_at     timestamptz not null default now()
);

-- 1.13 reports: laporan konten/akun untuk ditindaklanjuti moderator/admin.
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in
                ('post', 'comment', 'story', 'question', 'answer', 'profile')),
  target_id   uuid not null,
  reason      text not null,
  details     text,
  status      text not null default 'open' check (status in
                ('open', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at  timestamptz not null default now()
);

-- Kategori awal (spesifikasi 4.3). Idempoten agar aman dijalankan berulang.
insert into public.post_categories (slug, name, sort_order) values
  ('plant_care',        'Perawatan Tanaman', 1),
  ('plant_problem',     'Masalah Tanaman',   2),
  ('plant_collection',  'Koleksi Tanaman',   3),
  ('gardening_tips',    'Tips Berkebun',     4),
  ('plant_propagation', 'Propagasi Tanaman', 5),
  ('success_stories',   'Cerita Sukses',     6),
  ('failed_experiments','Eksperimen Gagal',  7)
on conflict (slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order;

-- Indeks agar query utama cepat
create index if not exists idx_user_plants_user      on public.user_plants (user_id);
create index if not exists idx_care_schedules_due    on public.care_schedules (next_due_date);
create index if not exists idx_care_logs_plant_time  on public.care_logs (user_plant_id, logged_at desc);
create index if not exists idx_posts_created         on public.community_posts (created_at desc);
create index if not exists idx_comments_post_time    on public.post_comments (post_id, created_at);
create unique index if not exists plant_catalog_common_name_key
  on public.plant_catalog (common_name);
create index if not exists idx_post_images_post      on public.post_images (post_id, position);
create index if not exists idx_post_tags_tag         on public.post_tags (tag_id);
create index if not exists idx_notifications_user    on public.notifications (user_id, created_at desc);
create index if not exists idx_notifications_unread  on public.notifications (user_id)
  where not is_read;
create index if not exists idx_reports_status_time   on public.reports (status, created_at desc);
create index if not exists idx_reports_target        on public.reports (target_type, target_id);

-- ---------------------------------------------------------------------
-- 2. PROFIL OTOMATIS SAAT REGISTRASI
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base text;
begin
  base := coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)
  );

  -- Samakan dengan aturan kolom profiles.username: huruf kecil, hanya
  -- [a-z0-9_], maksimal 20 karakter.
  base := lower(regexp_replace(base, '[^a-zA-Z0-9_]+', '_', 'g'));
  base := left(base, 20);
  if length(base) < 3 then
    base := 'user_' || substr(new.id::text, 1, 8);
  end if;

  insert into public.profiles (id, username)
  values (new.id, base);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2.1 PERAN & MODERASI
-- ---------------------------------------------------------------------
-- Dibaca oleh policy RLS. `security definer` agar policy tidak rekursif saat
-- membaca tabel profiles itu sendiri.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('moderator', 'admin')
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_moderator() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_moderator() to authenticated;

-- Apakah konten milik `owner_id` boleh dilihat oleh pengguna saat ini?
-- Pemilik sendiri dan staf selalu boleh; akun privat hanya memperlihatkan
-- kontennya kepada pengguna lain setelah fitur Follow tersedia (spesifikasi
-- 4.1), jadi untuk sekarang konten mereka disembunyikan. Dibuat `security
-- definer` agar policy tidak rekursif membaca `profiles`.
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

-- Peran hanya boleh diubah admin. Pengguna biasa tetap bisa mengubah kolom
-- profil lain (username, bio, avatar, privasi) lewat policy `profiles_update_own`.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  -- Pemilik database (SQL Editor / migrasi) boleh menetapkan admin pertama.
  if current_user in ('postgres', 'service_role', 'supabase_admin') then
    return new;
  end if;

  if tg_op = 'UPDATE' and new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah peran.'
      using errcode = '42501';
  end if;

  if tg_op = 'INSERT' and new.role is distinct from 'user'
     and not public.is_admin() then
    new.role := 'user';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before insert or update of role on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- 2.2 NORMALISASI TAG
-- ---------------------------------------------------------------------
create or replace function public.normalize_tag()
returns trigger
language plpgsql
as $$
begin
  new.name := lower(btrim(new.name));
  return new;
end;
$$;

drop trigger if exists tags_normalize_name on public.tags;
create trigger tags_normalize_name
  before insert or update of name on public.tags
  for each row execute function public.normalize_tag();

-- ---------------------------------------------------------------------
-- 2.3 NOTIFIKASI OTOMATIS
-- ---------------------------------------------------------------------
-- Notifikasi dibuat oleh trigger, bukan oleh klien. Dengan begitu pengguna
-- tidak bisa mengirim notifikasi palsu ke orang lain.
create or replace function public.notify_post_like()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  select user_id into v_owner
  from public.community_posts
  where id = new.post_id;

  if v_owner is not null and v_owner <> new.user_id then
    insert into public.notifications
      (user_id, actor_id, type, reference_type, reference_id)
    values
      (v_owner, new.user_id, 'post_like', 'post', new.post_id);
  end if;

  return new;
end;
$$;

drop trigger if exists post_likes_notify on public.post_likes;
create trigger post_likes_notify
  after insert on public.post_likes
  for each row execute function public.notify_post_like();

create or replace function public.notify_post_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  select user_id into v_owner
  from public.community_posts
  where id = new.post_id;

  if v_owner is not null and v_owner <> new.user_id then
    insert into public.notifications
      (user_id, actor_id, type, reference_type, reference_id)
    values
      (v_owner, new.user_id, 'comment', 'post', new.post_id);
  end if;

  return new;
end;
$$;

drop trigger if exists post_comments_notify on public.post_comments;
create trigger post_comments_notify
  after insert on public.post_comments
  for each row execute function public.notify_post_comment();

-- ---------------------------------------------------------------------
-- 2.4 PEMBUATAN TANAMAN SECARA ATOMIK
-- ---------------------------------------------------------------------
-- Tanaman dan dua jadwal awalnya (siram + pupuk) dibuat dalam satu transaksi.
-- Bila salah satu gagal, keduanya dibatalkan sehingga tidak ada tanaman tanpa
-- jadwal perawatan. Interval diambil dari katalog bila `p_catalog_id` diisi.
create or replace function public.create_plant_with_schedules(
  p_nickname     text,
  p_species_name text default null,
  p_location_type text default null,
  p_photo_url    text default null,
  p_catalog_id   uuid default null
)
returns setof public.user_plants
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id   uuid := (select auth.uid());
  v_plant     public.user_plants;
  v_water     int := 7;
  v_fertilize int := 30;
begin
  if v_user_id is null then
    raise exception 'Kamu harus masuk dulu untuk mengelola kebun.'
      using errcode = '42501';
  end if;

  if p_catalog_id is not null then
    select
      coalesce(water_frequency_days, 7),
      coalesce(fertilizer_frequency_days, 30)
    into v_water, v_fertilize
    from public.plant_catalog
    where id = p_catalog_id;

    if not found then
      v_water := 7;
      v_fertilize := 30;
    end if;
  end if;

  insert into public.user_plants (
    user_id,
    nickname,
    species_name,
    location_type,
    photo_url,
    catalog_id
  )
  values (
    v_user_id,
    btrim(p_nickname),
    nullif(btrim(coalesce(p_species_name, '')), ''),
    p_location_type,
    p_photo_url,
    p_catalog_id
  )
  returning * into v_plant;

  insert into public.care_schedules (
    user_plant_id,
    task_type,
    interval_days,
    next_due_date
  )
  values
    (v_plant.id, 'water', v_water, current_date + v_water),
    (v_plant.id, 'fertilize', v_fertilize, current_date + v_fertilize);

  return next v_plant;
end;
$$;

revoke all on function public.create_plant_with_schedules(text, text, text, text, uuid) from public;
grant execute on function public.create_plant_with_schedules(text, text, text, text, uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (siapa boleh melihat / mengubah apa)
-- ---------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.plant_catalog    enable row level security;
alter table public.user_plants      enable row level security;
alter table public.care_schedules   enable row level security;
alter table public.care_logs        enable row level security;
alter table public.community_posts  enable row level security;
alter table public.post_comments    enable row level security;
alter table public.post_likes       enable row level security;
alter table public.post_categories  enable row level security;
alter table public.post_images      enable row level security;
alter table public.tags             enable row level security;
alter table public.post_tags        enable row level security;
alter table public.notifications    enable row level security;
alter table public.reports          enable row level security;

-- profiles: semua pengguna login boleh melihat; hanya pemilik boleh mengubah.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- plant_catalog: hanya baca.
drop policy if exists "catalog_select" on public.plant_catalog;
create policy "catalog_select" on public.plant_catalog
  for select to authenticated using (true);

-- Katalog adalah data referensi publik (tanpa data pribadi), sehingga boleh
-- dibaca sebelum login. Ini yang membuat Ensiklopedia tetap terbuka saat sesi
-- belum pulih atau tautan dibuka dari luar aplikasi.
drop policy if exists "catalog_select_anon" on public.plant_catalog;
create policy "catalog_select_anon" on public.plant_catalog
  for select to anon using (true);

-- user_plants: semua boleh melihat tanaman akun publik (untuk profil publik
-- dan kartu di posting); konten akun privat hanya untuk pemilik/staf. Hanya
-- pemilik boleh tambah / ubah / hapus.
drop policy if exists "plants_select" on public.user_plants;
create policy "plants_select" on public.user_plants
  for select to authenticated using (public.can_view_profile_content(user_id));
drop policy if exists "plants_insert_own" on public.user_plants;
create policy "plants_insert_own" on public.user_plants
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "plants_update_own" on public.user_plants;
create policy "plants_update_own" on public.user_plants
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "plants_delete_own" on public.user_plants;
create policy "plants_delete_own" on public.user_plants
  for delete to authenticated using (user_id = (select auth.uid()));

-- care_schedules dan care_logs: hanya pemilik tanaman terkait.
drop policy if exists "schedules_own" on public.care_schedules;
create policy "schedules_own" on public.care_schedules
  for all to authenticated
  using (exists (select 1 from public.user_plants p
                 where p.id = user_plant_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.user_plants p
                      where p.id = user_plant_id and p.user_id = (select auth.uid())));

drop policy if exists "logs_own" on public.care_logs;
create policy "logs_own" on public.care_logs
  for all to authenticated
  using (exists (select 1 from public.user_plants p
                 where p.id = user_plant_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.user_plants p
                      where p.id = user_plant_id and p.user_id = (select auth.uid())));

-- community_posts: semua boleh melihat postingan akun publik; konten akun
-- privat hanya untuk pemilik/staf. Hanya penulis boleh tambah / ubah / hapus.
drop policy if exists "posts_select" on public.community_posts;
create policy "posts_select" on public.community_posts
  for select to authenticated using (public.can_view_profile_content(user_id));
drop policy if exists "posts_insert_own" on public.community_posts;
create policy "posts_insert_own" on public.community_posts
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "posts_update_own" on public.community_posts;
create policy "posts_update_own" on public.community_posts
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "posts_delete_own" on public.community_posts;
create policy "posts_delete_own" on public.community_posts
  for delete to authenticated using (user_id = (select auth.uid()));
-- Moderator/admin boleh menyunting atau menghapus konten siapa pun.
drop policy if exists "posts_update_moderator" on public.community_posts;
create policy "posts_update_moderator" on public.community_posts
  for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
drop policy if exists "posts_delete_moderator" on public.community_posts;
create policy "posts_delete_moderator" on public.community_posts
  for delete to authenticated using (public.is_moderator());

-- post_comments: semua boleh melihat; login boleh berkomentar; hanya penulis boleh hapus.
drop policy if exists "comments_select" on public.post_comments;
create policy "comments_select" on public.post_comments
  for select to authenticated using (true);
drop policy if exists "comments_insert_own" on public.post_comments;
create policy "comments_insert_own" on public.post_comments
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "comments_delete_own" on public.post_comments;
create policy "comments_delete_own" on public.post_comments
  for delete to authenticated using (user_id = (select auth.uid()));
drop policy if exists "comments_delete_moderator" on public.post_comments;
create policy "comments_delete_moderator" on public.post_comments
  for delete to authenticated using (public.is_moderator());

-- post_likes: semua boleh melihat; hanya diri sendiri boleh suka / batal suka.
drop policy if exists "likes_select" on public.post_likes;
create policy "likes_select" on public.post_likes
  for select to authenticated using (true);
drop policy if exists "likes_insert_own" on public.post_likes;
create policy "likes_insert_own" on public.post_likes
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "likes_delete_own" on public.post_likes;
create policy "likes_delete_own" on public.post_likes
  for delete to authenticated using (user_id = (select auth.uid()));

-- post_categories: semua pengguna login boleh membaca; hanya admin mengelola.
drop policy if exists "categories_select" on public.post_categories;
create policy "categories_select" on public.post_categories
  for select to authenticated using (true);
drop policy if exists "categories_insert_admin" on public.post_categories;
create policy "categories_insert_admin" on public.post_categories
  for insert to authenticated with check (public.is_admin());
drop policy if exists "categories_update_admin" on public.post_categories;
create policy "categories_update_admin" on public.post_categories
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "categories_delete_admin" on public.post_categories;
create policy "categories_delete_admin" on public.post_categories
  for delete to authenticated using (public.is_admin());

-- post_images: foto mengikuti visibilitas posting induknya (posting akun
-- privat tidak boleh membocorkan foto). Hanya pemilik posting (atau moderator)
-- yang boleh menambah, mengubah, dan menghapus fotonya.
drop policy if exists "post_images_select" on public.post_images;
create policy "post_images_select" on public.post_images
  for select to authenticated
  using (exists (
    select 1 from public.community_posts p
    where p.id = post_id
  ));
drop policy if exists "post_images_insert_own" on public.post_images;
create policy "post_images_insert_own" on public.post_images
  for insert to authenticated
  with check (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ));
drop policy if exists "post_images_update_own" on public.post_images;
create policy "post_images_update_own" on public.post_images
  for update to authenticated
  using (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ))
  with check (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ));
drop policy if exists "post_images_delete_own" on public.post_images;
create policy "post_images_delete_own" on public.post_images
  for delete to authenticated
  using (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ));

-- tags: semua boleh membaca dan membuat tag baru; hanya admin mengubah/menghapus.
drop policy if exists "tags_select" on public.tags;
create policy "tags_select" on public.tags
  for select to authenticated using (true);
drop policy if exists "tags_insert" on public.tags;
create policy "tags_insert" on public.tags
  for insert to authenticated with check (true);
drop policy if exists "tags_update_admin" on public.tags;
create policy "tags_update_admin" on public.tags
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "tags_delete_admin" on public.tags;
create policy "tags_delete_admin" on public.tags
  for delete to authenticated using (public.is_admin());

-- post_tags: pemilik posting mengatur tag postingnya.
drop policy if exists "post_tags_select" on public.post_tags;
create policy "post_tags_select" on public.post_tags
  for select to authenticated using (true);
drop policy if exists "post_tags_insert_own" on public.post_tags;
create policy "post_tags_insert_own" on public.post_tags
  for insert to authenticated
  with check (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ));
drop policy if exists "post_tags_delete_own" on public.post_tags;
create policy "post_tags_delete_own" on public.post_tags
  for delete to authenticated
  using (exists (
    select 1 from public.community_posts p
    where p.id = post_id
      and (p.user_id = (select auth.uid()) or public.is_moderator())
  ));

-- notifications: hanya penerima yang boleh membaca, menandai, dan menghapus.
-- Tidak ada policy insert: baris dibuat oleh trigger security definer.
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own" on public.notifications
  for delete to authenticated using (user_id = (select auth.uid()));

-- reports: pelapor melihat laporannya; moderator/admin melihat semua dan
-- menindaklanjuti; hanya admin yang boleh menghapus.
drop policy if exists "reports_select_own_or_staff" on public.reports;
create policy "reports_select_own_or_staff" on public.reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
drop policy if exists "reports_update_staff" on public.reports;
create policy "reports_update_staff" on public.reports
  for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
drop policy if exists "reports_delete_admin" on public.reports;
create policy "reports_delete_admin" on public.reports
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. GRANT (izin dasar tabel untuk role "authenticated")
-- ---------------------------------------------------------------------
grant usage on schema public to authenticated;
-- "anon" hanya perlu membaca katalog (lihat policy catalog_select_anon).
grant usage on schema public to anon;
grant select                         on public.plant_catalog   to anon;
grant select, update                 on public.profiles        to authenticated;
grant select                         on public.plant_catalog   to authenticated;
grant select, insert, update, delete on public.user_plants     to authenticated;
grant select, insert, update, delete on public.care_schedules  to authenticated;
grant select, insert, update, delete on public.care_logs       to authenticated;
grant select, insert, update, delete on public.community_posts to authenticated;
grant select, insert, delete         on public.post_comments   to authenticated;
grant select, insert, delete         on public.post_likes      to authenticated;
grant select, insert, update, delete on public.post_categories  to authenticated;
grant select, insert, update, delete on public.post_images      to authenticated;
grant select, insert, update, delete on public.tags             to authenticated;
grant select, insert, delete         on public.post_tags        to authenticated;
grant select, update, delete         on public.notifications    to authenticated;
grant select, insert, update, delete on public.reports          to authenticated;

-- ---------------------------------------------------------------------
-- 5. STORAGE (bucket foto + izin unggah)
-- Jalur berkas wajib berawalan id pengguna, contoh: <user_id>/monstera.jpg
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('plant-photos', 'plant-photos', true),
       ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "photos_upload_own" on storage.objects;
create policy "photos_upload_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('plant-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "photos_update_own" on storage.objects;
create policy "photos_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('plant-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "photos_delete_own" on storage.objects;
create policy "photos_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('plant-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
