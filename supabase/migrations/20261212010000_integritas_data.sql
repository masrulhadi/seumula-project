-- Integritas data: tanaman + jadwal atomik (D2), jawaban terbaik satu posting
-- (D3), dan username case-insensitive/ternormalisasi (D4).
--
-- Idempoten: aman dijalankan berulang. Padanan blok ini ada di schema.sql.

-- ---------------------------------------------------------------------
-- D4. Username: huruf kecil, 3-20 karakter, hanya [a-z0-9_]
-- ---------------------------------------------------------------------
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

-- Profil otomatis saat registrasi juga memakai aturan yang sama, termasuk
-- cadangan dari alamat email (mis. "john.doe@..." menjadi "john_doe").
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

-- ---------------------------------------------------------------------
-- D3. best_comment_id harus komentar dari posting yang sama
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- D2. Tanaman dan jadwal awal dibuat dalam satu transaksi
-- ---------------------------------------------------------------------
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
