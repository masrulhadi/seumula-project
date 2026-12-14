-- Data demo kebun untuk semua akun pengguna.
--
-- Menambahkan 20 tanaman contoh (lengkap dengan foto dan jadwal siram/pupuk)
-- ke setiap baris `profiles` yang belum punya tanaman dengan nama yang sama.
-- Idempoten: aman dijalankan berulang, tanaman yang sudah ada tidak
-- diduplikasi.
--
-- Cara pakai (setelah akun demo terdaftar):
--   npx supabase db execute --linked --file supabase/demo/kebun-demo.sql
-- atau tempel isi berkas ini di SQL Editor dashboard Supabase.
--
-- Catatan produk: pengguna baru tetap mulai dengan kebun kosong sesuai
-- spesifikasi (empty state F1.5). Berkas ini hanya untuk mengisi data demo,
-- bukan bagian dari alur pendaftaran.

with demo(nickname, catalog_name, species_name, location_type, photo_url, days_ago) as (
  values
    ('bunga reflesia', null, 'Rafflesia arnoldii', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Rafflesia_arnoldii%2C_Sumatra.jpg/960px-Rafflesia_arnoldii%2C_Sumatra.jpg', 0),
    ('melati', null, 'Jasminum sambac', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Arabian_jasmin%2C_Tunisia_2010.jpg/960px-Arabian_jasmin%2C_Tunisia_2010.jpg', 3),
    ('Monstera', 'Monstera', 'Monstera deliciosa', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Monstera_deliciosa2.jpg/960px-Monstera_deliciosa2.jpg', 3),
    ('mawar', null, 'Rosa chinensis', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Rosa_chinensis.jpg/960px-Rosa_chinensis.jpg', 5),
    ('Lidah Mertua', 'Lidah Mertua', 'Sansevieria trifasciata', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Snake_Plant_%28Sansevieria_trifasciata_%27Laurentii%27%29.jpg/960px-Snake_Plant_%28Sansevieria_trifasciata_%27Laurentii%27%29.jpg', 5),
    ('Peace Lily', 'Peace Lily', 'Spathiphyllum wallisii', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Peace_lily_-_1_-_cropped.jpg/960px-Peace_lily_-_1_-_cropped.jpg', 8),
    ('Lidah Buaya', 'Lidah Buaya', 'Aloe vera', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Potted_Aloe_vera_plant.jpg/960px-Potted_Aloe_vera_plant.jpg', 10),
    ('Karet Kebo', 'Karet Kebo', 'Ficus elastica', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Ficus_elastica_leaves_02.JPG/960px-Ficus_elastica_leaves_02.JPG', 14),
    ('Sirih Gading', 'Sirih Gading', 'Epipremnum aureum', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Money_Plant_%28Epipremnum_aureum%29_4.jpg/960px-Money_Plant_%28Epipremnum_aureum%29_4.jpg', 17),
    ('Anthurium', 'Anthurium', 'Anthurium andraeanum', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/AnthuriumAndraenum.jpg/960px-AnthuriumAndraenum.jpg', 20),
    ('Palem Areca', 'Areca Palm', 'Dypsis lutescens', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/%E6%95%A3%E5%B0%BE%E8%91%B5Dypsis_lutescens_20210511145013_05.jpg/960px-%E6%95%A3%E5%B0%BE%E8%91%B5Dypsis_lutescens_20210511145013_05.jpg', 22),
    ('Pakis Boston', 'Boston Fern', 'Nephrolepis exaltata', 'teduh',
     'https://upload.wikimedia.org/wikipedia/commons/3/30/Boston_Fern_%282873392811%29.png', 24),
    ('Calathea', 'Calathea', 'Calathea orbifolia', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Calathea_orbifolia_2.jpg/960px-Calathea_orbifolia_2.jpg', 26),
    ('ZZ Plant', 'ZZ Plant', 'Zamioculcas zamiifolia', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Zamioculcas_zamiifolia_1.jpg/960px-Zamioculcas_zamiifolia_1.jpg', 28),
    ('Tanaman Laba-laba', 'Spider Plant', 'Chlorophytum comosum', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Spider_Plant_%28Chlorophytum_comosum%29.jpg/960px-Spider_Plant_%28Chlorophytum_comosum%29.jpg', 30),
    ('Maranta', 'Prayer Plant', 'Maranta leuconeura', 'teduh',
     'https://upload.wikimedia.org/wikipedia/commons/4/4a/Maranta_leuconeura3.jpg', 32),
    ('Philodendron', 'Philodendron', 'Philodendron hederaceum', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Philodendron_hederaceum_hederaceum_0zz.jpg/960px-Philodendron_hederaceum_hederaceum_0zz.jpg', 34),
    ('Peperomia', 'Peperomia', 'Peperomia obtusifolia', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Peperomia_obtusifolia_3-OB9.jpg/960px-Peperomia_obtusifolia_3-OB9.jpg', 36),
    ('Anggrek Bulan', 'Moth Orchid', 'Phalaenopsis amabilis', 'teduh',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Phalaenopsis_amabilis_Orchi_198.jpg/960px-Phalaenopsis_amabilis_Orchi_198.jpg', 38),
    ('Hoya', 'Hoya', 'Hoya carnosa', 'terang',
     'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/NKN-2007-06-13_114250_Hoya_Carnosa_%28Yvan_Leduc_author_for_Wikipedia%29.jpg/960px-NKN-2007-06-13_114250_Hoya_Carnosa_%28Yvan_Leduc_author_for_Wikipedia%29.jpg', 40)
),
targets as (
  select id as user_id from public.profiles
),
missing as (
  select
    t.user_id,
    d.nickname,
    d.catalog_name,
    d.species_name,
    d.location_type,
    d.photo_url,
    d.days_ago
  from targets t
  cross join demo d
  where not exists (
    select 1
    from public.user_plants up
    where up.user_id = t.user_id
      and up.nickname = d.nickname
  )
),
inserted as (
  insert into public.user_plants (
    user_id,
    catalog_id,
    nickname,
    species_name,
    location_type,
    photo_url,
    created_at
  )
  select
    m.user_id,
    c.id,
    m.nickname,
    m.species_name,
    m.location_type,
    m.photo_url,
    now() - (m.days_ago || ' days')::interval
  from missing m
  left join public.plant_catalog c on c.common_name = m.catalog_name
  returning id, catalog_id
)
insert into public.care_schedules (
  user_plant_id,
  task_type,
  interval_days,
  next_due_date
)
select
  i.id,
  'water',
  coalesce(c.water_frequency_days, 7),
  current_date + coalesce(c.water_frequency_days, 7)
from inserted i
left join public.plant_catalog c on c.id = i.catalog_id
union all
select
  i.id,
  'fertilize',
  coalesce(c.fertilizer_frequency_days, 30),
  current_date + coalesce(c.fertilizer_frequency_days, 30)
from inserted i
left join public.plant_catalog c on c.id = i.catalog_id;
