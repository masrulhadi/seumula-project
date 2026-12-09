-- =====================================================================
-- Seumula: data katalog awal (15 tanaman)
-- Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel > Run
-- Aman dijalankan berulang: indeks unik + `on conflict` membuat baris
-- diperbarui, bukan diduplikasi.
--
-- Sumber status keamanan hewan peliharaan: daftar ASPCA Toxic and
-- Non-Toxic Plants. `pet_safe = true` berarti tanaman terdaftar non-toksin
-- untuk kucing dan anjing; bukan berarti tanaman boleh dimakan bebas.
-- =====================================================================

begin;

create unique index if not exists plant_catalog_common_name_key
  on public.plant_catalog (common_name);

insert into public.plant_catalog (
  common_name,
  scientific_name,
  light_requirement,
  water_frequency_days,
  fertilizer_frequency_days,
  humidity_level,
  pet_safe,
  care_guide
)
values
  (
    'Monstera',
    'Monstera deliciosa',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Siram saat 2–3 cm bagian atas media mengering. Beri cahaya tidak langsung yang terang dan jauhkan dari hewan peliharaan.'
  ),
  (
    'Lidah Mertua',
    'Sansevieria trifasciata',
    'rendah',
    14,
    60,
    'rendah',
    false,
    'Tahan cahaya rendah. Siram jarang; media harus hampir kering total sebelum disiram lagi.'
  ),
  (
    'Sirih Gading',
    'Epipremnum aureum',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Tumbuh cepat di cahaya tidak langsung. Bisa merambat atau digantung; beracun jika dimakan hewan.'
  ),
  (
    'Calathea',
    'Calathea orbifolia',
    'sedang',
    5,
    30,
    'tinggi',
    true,
    'Suka kelembapan tinggi dan cahaya tidak langsung. Jaga media lembap tetapi tidak tergenang.'
  ),
  (
    'ZZ Plant',
    'Zamioculcas zamiifolia',
    'rendah',
    14,
    60,
    'rendah',
    false,
    'Sangat toleran cahaya rendah. Siram setelah media benar-benar kering dan hindari genangan.'
  ),
  (
    'Aglaonema',
    'Aglaonema modestum',
    'rendah',
    7,
    30,
    'sedang',
    false,
    'Cocok untuk ruangan minim cahaya. Siram saat permukaan media mulai kering.'
  ),
  (
    'Peace Lily',
    'Spathiphyllum wallisii',
    'sedang',
    5,
    30,
    'tinggi',
    false,
    'Daun yang sedikit menunduk adalah tanda butuh air. Suka kelembapan dan cahaya tidak langsung.'
  ),
  (
    'Lidah Buaya',
    'Aloe vera',
    'terang',
    14,
    60,
    'rendah',
    false,
    'Sukar air; gunakan media berpasir dan pot berlubang. Beri cahaya terang.'
  ),
  (
    'Philodendron',
    'Philodendron hederaceum',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Cahaya tidak langsung dan media yang mengering sebagian. Bisa dirambatkan atau digantung.'
  ),
  (
    'Anthurium',
    'Anthurium andraeanum',
    'terang',
    7,
    30,
    'tinggi',
    false,
    'Bunga membutuhkan cahaya tidak langsung yang terang. Jaga kelembapan tanpa membuat media becek.'
  ),
  (
    'Pilea',
    'Pilea cadierei',
    'sedang',
    7,
    30,
    'sedang',
    true,
    'Pilea aluminium menyukai cahaya tidak langsung dan media lembap. Putar pot agar tumbuh merata.'
  ),
  (
    'Spider Plant',
    'Chlorophytum comosum',
    'sedang',
    7,
    30,
    'sedang',
    true,
    'Mudah dirawat dan toleran cahaya sedang. Siram saat media mulai kering.'
  ),
  (
    'Karet Kebo',
    'Ficus elastica',
    'terang',
    10,
    30,
    'sedang',
    false,
    'Butuh cahaya terang tidak langsung. Bersihkan daun dan hindari perubahan lokasi yang drastis.'
  ),
  (
    'Kuping Gajah',
    'Alocasia amazonica',
    'sedang',
    5,
    30,
    'tinggi',
    false,
    'Suka kelembapan tinggi dan cahaya tidak langsung. Jangan biarkan media kering total.'
  ),
  (
    'Kaktus Natal',
    'Schlumbergera bridgesii',
    'terang',
    14,
    60,
    'sedang',
    true,
    'Kaktus tanpa duri yang menyukai cahaya terang. Siram saat media kering dan kurangi air saat berbunga.'
  )
on conflict (common_name) do update set
  scientific_name = excluded.scientific_name,
  light_requirement = excluded.light_requirement,
  water_frequency_days = excluded.water_frequency_days,
  fertilizer_frequency_days = excluded.fertilizer_frequency_days,
  humidity_level = excluded.humidity_level,
  pet_safe = excluded.pet_safe,
  care_guide = excluded.care_guide;

commit;
