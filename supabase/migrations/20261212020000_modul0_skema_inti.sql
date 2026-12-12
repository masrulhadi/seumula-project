-- Modul 0: fondasi skema untuk komunitas, notifikasi, laporan, dan peran.
--
-- Idempoten: aman dijalankan berulang. Padanan blok ini ada di schema.sql.

-- ---------------------------------------------------------------------
-- 1. PROFIL: bio, nama tampilan, akun privat, peran
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- 2. TABEL BARU
-- ---------------------------------------------------------------------
create table if not exists public.post_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name        text not null,
  description text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.post_images (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.community_posts(id) on delete cascade,
  url        text not null,
  position   int not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  unique (post_id, position)
);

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

create index if not exists idx_post_images_post      on public.post_images (post_id, position);
create index if not exists idx_post_tags_tag         on public.post_tags (tag_id);
create index if not exists idx_notifications_user    on public.notifications (user_id, created_at desc);
create index if not exists idx_notifications_unread  on public.notifications (user_id)
  where not is_read;
create index if not exists idx_reports_status_time   on public.reports (status, created_at desc);
create index if not exists idx_reports_target        on public.reports (target_type, target_id);

-- ---------------------------------------------------------------------
-- 3. FUNGSI PERAN
-- ---------------------------------------------------------------------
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

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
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
-- 4. NORMALISASI TAG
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
-- 5. NOTIFIKASI OTOMATIS
-- ---------------------------------------------------------------------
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
-- 6. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.post_categories  enable row level security;
alter table public.post_images      enable row level security;
alter table public.tags             enable row level security;
alter table public.post_tags        enable row level security;
alter table public.notifications    enable row level security;
alter table public.reports          enable row level security;

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "posts_update_moderator" on public.community_posts;
create policy "posts_update_moderator" on public.community_posts
  for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
drop policy if exists "posts_delete_moderator" on public.community_posts;
create policy "posts_delete_moderator" on public.community_posts
  for delete to authenticated using (public.is_moderator());

drop policy if exists "comments_delete_moderator" on public.post_comments;
create policy "comments_delete_moderator" on public.post_comments
  for delete to authenticated using (public.is_moderator());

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

drop policy if exists "post_images_select" on public.post_images;
create policy "post_images_select" on public.post_images
  for select to authenticated using (true);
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
-- 7. GRANT
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.post_categories  to authenticated;
grant select, insert, update, delete on public.post_images      to authenticated;
grant select, insert, update, delete on public.tags             to authenticated;
grant select, insert, delete         on public.post_tags        to authenticated;
grant select, update, delete         on public.notifications    to authenticated;
grant select, insert, update, delete on public.reports          to authenticated;
