-- =====================================================================
-- Seumula: data katalog ensiklopedia (30 tanaman hias populer)
-- Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel > Run
-- Aman dijalankan berulang: indeks unik + `on conflict` membuat baris
-- diperbarui, bukan diduplikasi.
--
-- Sumber status keamanan hewan peliharaan: daftar ASPCA Toxic and
-- Non-Toxic Plants. `pet_safe = true` berarti tanaman terdaftar non-toksin
-- untuk kucing dan anjing; bukan berarti tanaman boleh dimakan bebas.
-- Isi panduan bersifat rujukan umum, bukan diagnosis atau saran medis.
-- Foto: Wikimedia Commons (CC BY, CC BY-SA, atau public domain).
-- Kredit lengkap tiap foto ada di docs/IMAGE_CREDITS.md.
-- =====================================================================

begin;

create unique index if not exists plant_catalog_common_name_key
  on public.plant_catalog (common_name);

insert into public.plant_catalog (
  common_name,
  scientific_name,
  family,
  origin,
  category,
  description,
  light_requirement,
  water_frequency_days,
  fertilizer_frequency_days,
  humidity_level,
  pet_safe,
  soil_mix,
  propagation,
  common_issues,
  care_guide,
  image_url
)
values
  (
    'Monstera',
    'Monstera deliciosa',
    'Araceae',
    'Meksiko selatan hingga Panama',
    'daun',
    'Monstera dikenal dari daun besar berlubang yang ikonik. Tanaman ini merambat di alam dan bisa tumbuh tinggi bila diberi penopang.',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Campuran tanah pot, sekam bakar, dan perlite dengan perbandingan 2:1:1. Gunakan pot berlubang dan pastikan air tidak menggenang.',
    'Stek batang dengan minimal satu buku akar, rendam ujungnya di air atau tanam langsung di media lembap. Bisa juga dengan air layering pada batang tua.',
    'Daun menguning karena media terlalu basah atau pot tanpa drainase.
Tepi daun cokelat karena udara kering atau penumpukan garam dari air keran.
Daun baru kecil dan tidak berlubang karena kurang cahaya tidak langsung.',
    'Siram saat 2–3 cm bagian atas media mengering. Beri cahaya terang tidak langsung, putar pot sesekali, dan bersihkan daun agar fotosintesis tetap optimal.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Monstera_deliciosa_DSC02600.jpg/960px-Monstera_deliciosa_DSC02600.jpg'
  ),
  (
    'Lidah Mertua',
    'Dracaena trifasciata',
    'Asparagaceae',
    'Afrika Barat tropis',
    'sukulen',
    'Lidah mertua adalah tanaman dedaunan tegak dengan corak loreng yang tahan terhadap cahaya rendah. Tanaman ini menyimpan air di daun sehingga perawatannya relatif mudah.',
    'rendah',
    14,
    60,
    'rendah',
    false,
    'Media cepat kering: tanah pot, pasir kasar, dan perlite 1:1:1. Pot tanah liat membantu menguapkan kelebihan air.',
    'Pisahkan anakan yang tumbuh di samping induk saat sudah memiliki akar sendiri, atau stek potongan daun dengan media kering lalu tunggu hingga berakar.',
    'Pangkal batang lunak dan berbau karena busuk akar akibat terlalu sering disiram.
Daun keriput dan menggulung karena kekurangan air dalam waktu lama.
Bercak cokelat pada daun bila terkena sinar matahari langsung terlalu panas.',
    'Siram jarang dan biarkan media hampir kering total. Tanaman ini lebih toleran kekeringan daripada kelebihan air, jadi jangan menjadwalkan siram berdasarkan rutinitas ketat.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Snake_Plant_%28Sansevieria_trifasciata_%27Laurentii%27%29.jpg/960px-Snake_Plant_%28Sansevieria_trifasciata_%27Laurentii%27%29.jpg'
  ),
  (
    'Sirih Gading',
    'Epipremnum aureum',
    'Araceae',
    'Kepulauan Solomon',
    'merambat',
    'Sirih gading adalah tanaman merambat cepat dengan daun berbentuk hati dan corak hijau-kuning. Cocok digantung, ditempel pada penopang, atau diletakkan di rak tinggi.',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, coco coir, dan perlite 2:1:1. Media harus lembap tetapi tidak becek dan pot wajib berlubang.',
    'Stek batang sepanjang 10–15 cm dengan satu atau dua buku, lalu rendam di air hingga akar muncul atau tanam langsung di media lembap.',
    'Daun menguning dan batang lunak karena media terlalu basah.
Corak daun memudar bila cahaya terlalu minim.
Ujung daun cokelat karena udara kering atau pupuk berlebihan.',
    'Siram saat permukaan media mulai kering. Beri cahaya terang tidak langsung agar corak daun tetap menarik, dan pangkas batang yang terlalu panjang untuk menjaga bentuk.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Money_Plant_%28Epipremnum_aureum%29_4.jpg/960px-Money_Plant_%28Epipremnum_aureum%29_4.jpg'
  ),
  (
    'Calathea',
    'Goeppertia orbifolia',
    'Marantaceae',
    'Bolivia',
    'daun',
    'Calathea orbifolia memiliki daun lebar bergaris perak yang menutup pada malam hari. Tanaman ini dikenal cantik, tetapi cukup sensitif terhadap udara kering dan air berkualitas rendah.',
    'sedang',
    5,
    30,
    'tinggi',
    true,
    'Media ringan yang menahan lembap: tanah pot, coco coir, dan perlite 2:1:1. Hindari media yang memadat dan pot tanpa drainase.',
    'Bagi rumpun saat tanaman sudah cukup besar dan memiliki beberapa batang. Setiap bagian harus membawa akar yang sehat.',
    'Tepi daun kering dan menggulung karena kelembapan udara rendah.
Daun menguning karena media terlalu basah atau air keran mengandung mineral tinggi.
Bercak cokelat dan tungau kecil di bawah daun bila udara terlalu kering.',
    'Jaga media lembap seperti spons, bukan basah. Gunakan air yang didiamkan semalaman bila air keran keras, dan letakkan di cahaya terang tidak langsung.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Calathea_orbifolia_2.jpg/960px-Calathea_orbifolia_2.jpg'
  ),
  (
    'ZZ Plant',
    'Zamioculcas zamiifolia',
    'Araceae',
    'Tanzania, Kenya, Zimbabwe',
    'daun',
    'ZZ plant memiliki batang tebal dengan daun mengilap yang tersusun rapi. Tanaman ini sangat toleran cahaya rendah dan jarang disiram, menjadikannya pilihan untuk ruangan minim perawatan.',
    'rendah',
    14,
    60,
    'rendah',
    false,
    'Media sangat porous: tanah pot, perlite, dan pasir kasar 1:1:1. Pastikan pot memiliki lubang drainase yang cukup.',
    'Stek batang dengan beberapa daun, atau pisahkan rimpang saat tanaman sudah rimbun. Perbanyakan dari daun membutuhkan waktu lama.',
    'Daun menguning dan rimpang membusuk karena penyiraman berlebihan.
Daun keriput karena media dibiarkan kering terlalu lama.
Batang memanjang dan rebah karena kurang cahaya.',
    'Siram setelah media benar-benar kering, terutama di ruangan sejuk. Jangan menyiram hanya karena jadwal, karena kebutuhan air sangat bergantung pada suhu dan media.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Zamioculcas_zamiifolia_1.jpg/960px-Zamioculcas_zamiifolia_1.jpg'
  ),
  (
    'Aglaonema',
    'Aglaonema commutatum',
    'Araceae',
    'Asia Tenggara',
    'daun',
    'Aglaonema atau sri rejeki memiliki daun berwarna cerah dengan pola yang beragam. Tanaman ini cocok untuk ruangan dengan cahaya rendah dan suhu stabil.',
    'rendah',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, sekam bakar, dan perlite 2:1:1. Media harus ringan dan tidak menyimpan air berlebihan.',
    'Stek batang atau pisahkan anakan yang tumbuh di pangkal. Tunggu luka potongan mengering sebelum ditanam di media lembap.',
    'Daun menguning dan busuk pangkal karena media terlalu basah.
Corak daun memudar karena kurang cahaya.
Tepi daun cokelat karena udara kering atau pupuk berlebihan.',
    'Siram saat permukaan media mulai kering. Beri cahaya tidak langsung, hindari sinar matahari langsung, dan jangan menempatkan tanaman di dekat aliran udara dingin.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Aglaonema_commutatum_kz1.jpg/960px-Aglaonema_commutatum_kz1.jpg'
  ),
  (
    'Peace Lily',
    'Spathiphyllum wallisii',
    'Araceae',
    'Kolombia dan Venezuela',
    'daun',
    'Peace lily memiliki daun hijau tua mengilap dan bunga putih berbentuk sendok. Tanaman ini mudah menunjukkan kebutuhan air melalui daun yang sedikit menunduk.',
    'sedang',
    5,
    30,
    'tinggi',
    false,
    'Media organik yang lembap: tanah pot, kompos matang, dan perlite 2:1:1. Jangan menggunakan pot yang terlalu besar untuk mencegah akar basah.',
    'Bagi rumpun saat tanaman sudah rimbun. Setiap bagian sebaiknya memiliki beberapa daun dan akar yang sehat.',
    'Daun menunduk berlebihan karena kekurangan air atau media terlalu kering.
Daun menguning karena penyiraman berlebihan dan drainase buruk.
Bunga tidak muncul bila cahaya terlalu minim.',
    'Siram saat permukaan media mulai kering dan daun terlihat sedikit menunduk. Letakkan di cahaya terang tidak langsung dan jaga kelembapan ruangan.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Peace_lily_-_2.jpg/960px-Peace_lily_-_2.jpg'
  ),
  (
    'Lidah Buaya',
    'Aloe vera',
    'Asphodelaceae',
    'Jazirah Arab',
    'sukulen',
    'Lidah buaya adalah sukulen berdaging dengan daun bergerigi yang menyimpan gel. Tanaman ini menyukai cahaya terang dan media yang cepat kering.',
    'terang',
    14,
    60,
    'rendah',
    false,
    'Media kaktus: tanah pot, pasir kasar, dan perlite 1:1:1. Pot berlubang dan ukuran yang tidak terlalu besar membantu mencegah busuk akar.',
    'Pisahkan anakan yang tumbuh di sekitar induk saat sudah memiliki akar. Bisa juga dari stek daun, tetapi lebih lambat dan rawan busuk.',
    'Daun lembek dan transparan karena terlalu sering disiram.
Daun keriput dan pucat karena kurang air atau cahaya.
Bercak cokelat pada permukaan daun karena sinar matahari terbakar.',
    'Siram hingga media benar-benar kering, lalu siram cukup sampai air keluar dari lubang pot. Beri cahaya terang dan kurangi frekuensi siram pada musim hujan atau ruangan sejuk.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Starr_011104-0040_Aloe_vera.jpg/960px-Starr_011104-0040_Aloe_vera.jpg'
  ),
  (
    'Philodendron',
    'Philodendron hederaceum',
    'Araceae',
    'Amerika Tengah dan Karibia',
    'merambat',
    'Philodendron hederaceum adalah tanaman merambat dengan daun hati yang lembut dan pertumbuhan cepat. Cocok untuk digantung atau dibiarkan merambat pada penopang.',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, coco coir, dan perlite 2:1:1. Media ringan membantu akar bernapas dan mengurangi risiko busuk.',
    'Stek batang dengan satu buku akar, lalu tanam di media lembap atau rendam di air hingga akar muncul.',
    'Daun menguning dan batang lunak karena media terlalu basah.
Daun baru kecil karena kurang cahaya atau nutrisi.
Ujung daun cokelat karena udara kering.',
    'Siram saat bagian atas media mulai kering. Beri cahaya terang tidak langsung, pangkas sesekali agar rimbun, dan bersihkan daun dari debu.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Philodendron_hederaceum_kz02.jpg/960px-Philodendron_hederaceum_kz02.jpg'
  ),
  (
    'Anthurium',
    'Anthurium andraeanum',
    'Araceae',
    'Kolombia dan Ekuador',
    'bunga',
    'Anthurium memiliki seludang bunga mengilap berwarna cerah dan daun hijau berbentuk hati. Tanaman ini membutuhkan cahaya terang tidak langsung serta kelembapan yang stabil.',
    'terang',
    7,
    30,
    'tinggi',
    false,
    'Media epifit ringan: kulit anggrek, coco husk, dan perlite 2:1:1. Hindari media tanah yang padat dan berat.',
    'Pisahkan anakan yang tumbuh di samping induk, atau stek batang dengan akar udara. Jaga kelembapan tinggi sampai akar baru tumbuh.',
    'Daun menguning dan akar membusuk karena media terlalu basah.
Bunga tidak muncul atau kecil karena kurang cahaya.
Tepi daun cokelat karena udara kering atau air berkualitas rendah.',
    'Siram saat media hampir kering tetapi jangan sampai kering total. Beri cahaya terang tidak langsung dan jaga kelembapan ruangan, terutama saat bunga sedang mekar.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/AnthuriumAndraenum.jpg/960px-AnthuriumAndraenum.jpg'
  ),
  (
    'Pilea',
    'Pilea cadierei',
    'Urticaceae',
    'Vietnam dan Tiongkok selatan',
    'daun',
    'Pilea cadierei dikenal sebagai tanaman aluminium karena pola perak pada daunnya. Tanaman ini tumbuh kompak dan cocok untuk meja atau rak dekat jendela.',
    'sedang',
    7,
    30,
    'sedang',
    true,
    'Tanah pot, coco coir, dan perlite 2:1:1. Media harus lembap tetapi tidak jenuh air.',
    'Stek batang atau anakan yang tumbuh dari pangkal. Stek dapat berakar di air atau langsung di media lembap.',
    'Daun rontok mendadak karena media terlalu kering atau perubahan suhu.
Batang memanjang dan jarang karena kurang cahaya.
Daun menguning karena penyiraman berlebihan.',
    'Siram saat permukaan media mulai kering. Putar pot secara berkala agar pertumbuhan merata dan pangkas ujung batang untuk menjaga bentuk kompak.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/PileaCadierei.jpg/960px-PileaCadierei.jpg'
  ),
  (
    'Spider Plant',
    'Chlorophytum comosum',
    'Asparagaceae',
    'Afrika Selatan',
    'daun',
    'Spider plant memiliki daun ramping bergaris dan menghasilkan anakan kecil pada tangkai panjang. Tanaman ini mudah dirawat dan cocok untuk pemula.',
    'sedang',
    7,
    30,
    'sedang',
    true,
    'Tanah pot, kompos, dan perlite 2:1:1. Media yang ringan dan pot berlubang sudah cukup untuk pertumbuhan sehat.',
    'Pisahkan anakan yang tumbuh di ujung tangkai setelah memiliki akar, lalu tanam di media lembap. Bisa juga dengan membagi rumpun induk.',
    'Ujung daun cokelat karena air keran mengandung fluoride atau udara kering.
Daun pucat karena terlalu banyak cahaya langsung.
Akar memenuhi pot dan tanaman berhenti tumbuh.',
    'Siram saat media mulai kering dan gunakan air yang didiamkan bila perlu. Beri cahaya sedang hingga terang tidak langsung dan repot setiap satu hingga dua tahun.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Malamadre_%28Chlorophytum_comosum%29.jpg/960px-Malamadre_%28Chlorophytum_comosum%29.jpg'
  ),
  (
    'Karet Kebo',
    'Ficus elastica',
    'Moraceae',
    'Asia Selatan dan Asia Tenggara',
    'pohon',
    'Karet kebo memiliki daun besar tebal mengilap dengan warna hijau tua. Tanaman ini bisa tumbuh tinggi dan membutuhkan ruang serta cahaya yang cukup.',
    'terang',
    10,
    30,
    'sedang',
    false,
    'Tanah pot, kompos matang, dan perlite 2:1:1. Pot harus cukup berat agar tidak mudah jatuh saat tanaman tinggi.',
    'Stek batang dengan satu atau dua daun, atau air layering pada batang yang sudah berkayu. Hindari memotong batang utama terlalu banyak sekaligus.',
    'Daun rontok karena perubahan lokasi atau suhu drastis.
Daun menguning karena media terlalu basah.
Bercak cokelat karena sinar matahari langsung atau udara terlalu kering.',
    'Siram saat bagian atas media mengering dan bersihkan daun agar tetap mengilap. Jangan sering memindahkan tanaman karena ficus mudah stres.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Ficus_elastica_leaves_02.JPG/960px-Ficus_elastica_leaves_02.JPG'
  ),
  (
    'Kuping Gajah',
    'Alocasia amazonica',
    'Araceae',
    'Hibrida budidaya dari Asia tropis',
    'daun',
    'Kuping gajah memiliki daun besar berbentuk panah dengan tulang daun mencolok. Tanaman ini menyukai kelembapan tinggi dan cahaya terang tidak langsung.',
    'sedang',
    5,
    30,
    'tinggi',
    false,
    'Media gembur yang menahan lembap: tanah pot, coco coir, dan perlite 2:1:1. Pastikan pot memiliki drainase baik.',
    'Pisahkan anakan atau umbi kecil yang tumbuh di sekitar induk. Tanam umbi di media lembap dan jaga suhu tetap hangat sampai tunas muncul.',
    'Daun menguning dan umbi membusuk karena media terlalu basah.
Tepi daun kering karena kelembapan udara rendah.
Daun rontok saat tanaman masuk masa dormansi.',
    'Jaga media lembap tetapi tidak tergenang dan beri kelembapan udara yang cukup. Saat daun menurun di musim kering, kurangi air dan tunggu tunas baru muncul.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Alocasia_x_amazonica_a1.jpg/960px-Alocasia_x_amazonica_a1.jpg'
  ),
  (
    'Kaktus Natal',
    'Schlumbergera × buckleyi',
    'Cactaceae',
    'Brasil',
    'kaktus',
    'Kaktus Natal memiliki ruas batang pipih tanpa duri dan bunga berwarna cerah pada akhir tahun. Meskipun kaktus, tanaman ini menyukai kelembapan moderat dan cahaya terang tidak langsung.',
    'terang',
    14,
    60,
    'sedang',
    true,
    'Media epifit: tanah pot, kulit anggrek, dan perlite 2:1:1. Jangan gunakan media kaktus gurun yang terlalu kering dan padat.',
    'Stek ruas batang yang sudah berumur, biarkan luka mengering satu hari, lalu tanam di media lembap hingga berakar.',
    'Ruas batang keriput karena kurang air.
Kuncup bunga rontok karena perubahan suhu atau penyiraman tidak teratur.
Pangkal batang membusuk karena media terlalu basah.',
    'Siram saat bagian atas media mulai kering dan kurangi air setelah bunga selesai. Beri cahaya terang tidak langsung dan hindari memutar pot saat kuncup bunga sedang terbentuk.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Cactus_de_no%C3%ABl_rev.jpg/960px-Cactus_de_no%C3%ABl_rev.jpg'
  ),
  (
    'Haworthia',
    'Haworthia fasciata',
    'Asphodelaceae',
    'Afrika Selatan',
    'sukulen',
    'Haworthia fasciata memiliki daun runcing dengan garis putih seperti zebra. Tanaman kecil ini cocok untuk pot sempit dan meja kerja dengan cahaya terang.',
    'terang',
    14,
    60,
    'rendah',
    true,
    'Media sukulen: tanah pot, pasir kasar, dan perlite 1:1:1. Pot kecil dengan drainase baik lebih aman daripada pot besar.',
    'Pisahkan anakan yang tumbuh di samping induk saat sudah memiliki akar. Bisa juga dari stek daun, tetapi pertumbuhannya lambat.',
    'Daun memanjang dan pucat karena kurang cahaya.
Daun lembek karena terlalu sering disiram.
Ujung daun cokelat karena sinar matahari terlalu panas.',
    'Siram setelah media kering dan hindari menyiram ke tengah roset. Beri cahaya terang tidak langsung atau sinar pagi yang lembut.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Haworthia_fasciata_variabilis.jpg/960px-Haworthia_fasciata_variabilis.jpg'
  ),
  (
    'Echeveria',
    'Echeveria elegans',
    'Crassulaceae',
    'Meksiko',
    'sukulen',
    'Echeveria elegans membentuk roset daun berlapis dengan warna hijau kebiruan. Tanaman ini menyukai cahaya terang dan media yang cepat kering.',
    'terang',
    14,
    60,
    'rendah',
    true,
    'Media mineral: tanah pot, pasir kasar, dan pumice atau perlite 1:1:1. Hindari media organik yang menyimpan air terlalu lama.',
    'Pisahkan anakan atau stek daun yang sehat. Biarkan luka mengering beberapa hari sebelum ditanam di media kering.',
    'Roset memanjang karena kurang cahaya.
Daun bawah lembek dan transparan karena terlalu banyak air.
Daun terbakar bila terkena sinar matahari tengah hari secara langsung.',
    'Siram hanya setelah media benar-benar kering, lalu biarkan air mengalir keluar. Beri cahaya terang, tetapi lindungi dari sinar matahari terik pada siang hari.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Echeveria_elegans_-_1.png/960px-Echeveria_elegans_-_1.png'
  ),
  (
    'Peperomia',
    'Peperomia obtusifolia',
    'Piperaceae',
    'Amerika tropis',
    'daun',
    'Peperomia obtusifolia memiliki daun tebal membulat dan batang pendek yang kompak. Tanaman ini menyimpan air di daun sehingga tidak membutuhkan penyiraman sering.',
    'sedang',
    10,
    30,
    'sedang',
    true,
    'Media ringan: tanah pot, coco coir, dan perlite 2:1:1. Pot kecil sudah cukup karena akar peperomia tidak terlalu dalam.',
    'Stek batang atau daun di media lembap. Batang yang memiliki buku akar lebih cepat berakar daripada stek daun.',
    'Daun lembek dan rontok karena media terlalu basah.
Daun keriput karena kekurangan air.
Batang memanjang karena kurang cahaya.',
    'Siram saat media hampir kering dan hindari genangan di dasar pot. Beri cahaya terang tidak langsung dan jangan menempatkan di dekat AC yang menyemburkan udara dingin.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Peperomia_obtusifolia_3-OB9.jpg/960px-Peperomia_obtusifolia_3-OB9.jpg'
  ),
  (
    'Maranta',
    'Maranta leuconeura',
    'Marantaceae',
    'Brasil',
    'daun',
    'Maranta leuconeura dikenal sebagai prayer plant karena daunnya menutup pada malam hari. Pola daun yang kontras membuatnya menarik sebagai tanaman meja.',
    'sedang',
    7,
    30,
    'tinggi',
    true,
    'Media ringan yang lembap: tanah pot, coco coir, dan perlite 2:1:1. Hindari media yang memadat atau pot tanpa drainase.',
    'Bagi rumpun saat tanaman rimbun atau stek batang dengan akar. Jaga kelembapan tinggi sampai tanaman baru stabil.',
    'Tepi daun kering karena kelembapan rendah.
Daun menggulung dan pucat karena cahaya terlalu terang.
Bercak cokelat karena air keran keras atau media terlalu basah.',
    'Jaga media lembap seperti spons dan beri kelembapan udara yang cukup. Gunakan cahaya sedang dan air yang lebih lunak untuk mencegah tepi daun kering.',
    'https://upload.wikimedia.org/wikipedia/commons/4/4a/Maranta_leuconeura3.jpg'
  ),
  (
    'Fittonia',
    'Fittonia albivenis',
    'Acanthaceae',
    'Peru',
    'daun',
    'Fittonia memiliki daun kecil dengan urat putih atau merah yang sangat mencolok. Tanaman ini menyukai kelembapan tinggi dan mudah layu bila media kering.',
    'sedang',
    5,
    30,
    'tinggi',
    true,
    'Media yang menahan lembap: tanah pot, coco coir, dan perlite 2:1:1. Gunakan pot dangkal karena akar fittonia tidak dalam.',
    'Stek batang dengan beberapa buku, lalu tanam di media lembap atau rendam di air hingga berakar.',
    'Daun layu mendadak karena media terlalu kering.
Daun menguning karena media terlalu basah dan drainase buruk.
Urat daun memudar karena kurang cahaya.',
    'Jaga media tetap lembap dan jangan biarkan kering total. Beri cahaya sedang hingga terang tidak langsung dan kelembapan ruangan yang cukup.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Colpfl25.jpg/960px-Colpfl25.jpg'
  ),
  (
    'Aspidistra',
    'Aspidistra elatior',
    'Asparagaceae',
    'Jepang dan Taiwan',
    'daun',
    'Aspidistra atau cast iron plant dikenal sangat tangguh di cahaya rendah. Daunnya lebar, tegak, dan berwarna hijau tua sehingga cocok untuk sudut ruangan.',
    'rendah',
    10,
    60,
    'sedang',
    true,
    'Tanah pot, kompos, dan perlite 2:1:1. Media boleh sedikit lebih padat, tetapi pot tetap harus memiliki drainase.',
    'Bagi rumpun saat tanaman sudah besar. Perbanyakan dari biji jarang dilakukan karena pertumbuhannya lambat.',
    'Daun menguning karena media terlalu basah.
Ujung daun cokelat karena udara kering atau air keran keras.
Daun pucat karena cahaya terlalu terang.',
    'Siram saat bagian atas media mengering dan hindari penyiraman berlebihan. Tanaman ini toleran cahaya rendah, tetapi pertumbuhan lebih baik di cahaya tidak langsung yang lembut.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Aspidistra_elatior1.jpg/960px-Aspidistra_elatior1.jpg'
  ),
  (
    'Kaktus Bintang',
    'Astrophytum asterias',
    'Cactaceae',
    'Meksiko dan Texas selatan',
    'kaktus',
    'Kaktus bintang memiliki bentuk bulat pipih dengan pola bintik putih menyerupai bintang. Tanaman ini tumbuh lambat dan membutuhkan media mineral yang sangat porous.',
    'terang',
    21,
    90,
    'rendah',
    true,
    'Media mineral: tanah pot, pasir kasar, pumice, dan sedikit humus 1:1:1:0.5. Pot dangkal dengan drainase besar lebih disukai.',
    'Semai biji pada media steril atau cangkok anakan bila tersedia. Perbanyakan vegetatif terbatas karena bentuknya tunggal.',
    'Batang lembek dan berubah warna karena busuk akar.
Permukaan mengkerut karena kekurangan air berkepanjangan.
Bercak kuning karena sinar matahari terlalu terik.',
    'Siram setelah media benar-benar kering dan kurangi hampir tanpa air pada musim dingin. Beri cahaya terang dengan sirkulasi udara baik.',
    'https://upload.wikimedia.org/wikipedia/commons/3/37/Astrophytum_asterias1.jpg'
  ),
  (
    'Phalaenopsis',
    'Phalaenopsis amabilis',
    'Orchidaceae',
    'Asia Tenggara hingga Australia',
    'bunga',
    'Phalaenopsis adalah anggrek bulan dengan bunga bertahan lama dan akar udara yang menempel pada media. Tanaman ini menyukai sirkulasi udara baik dan kelembapan tinggi.',
    'sedang',
    7,
    30,
    'tinggi',
    true,
    'Media anggrek: kulit pinus, arang, dan sphagnum moss. Jangan menggunakan tanah pot padat karena akar perlu udara.',
    'Pisahkan keiki yang tumbuh pada tangkai bunga setelah memiliki akar, atau repot anakan dari induk. Hindari memotong akar udara yang sehat.',
    'Akar membusuk dan daun menguning karena media terlalu basah.
Kuncup bunga rontok karena perubahan suhu atau angin.
Daun keriput karena akar kering atau media sudah lapuk.',
    'Rendam media sebentar lalu biarkan hampir kering sebelum disiram lagi. Beri cahaya terang tidak langsung dan pastikan pot memiliki lubang udara.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Phalaenopsis_amabilis_Orchi_198.jpg/960px-Phalaenopsis_amabilis_Orchi_198.jpg'
  ),
  (
    'Kalanchoe',
    'Kalanchoe blossfeldiana',
    'Crassulaceae',
    'Madagaskar',
    'bunga',
    'Kalanchoe blossfeldiana adalah sukulen berbunga dengan rangkaian bunga kecil berwarna cerah. Tanaman ini menyukai cahaya terang dan media yang cepat kering.',
    'terang',
    14,
    60,
    'rendah',
    false,
    'Media sukulen: tanah pot, pasir kasar, dan perlite 1:1:1. Pot kecil dengan drainase baik membantu mencegah busuk batang.',
    'Stek batang atau daun yang sehat. Biarkan luka mengering sebelum ditanam di media lembap.',
    'Batang memanjang dan bunga sedikit karena kurang cahaya.
Daun lembek dan busuk karena terlalu sering disiram.
Kuncup bunga rontok karena perubahan suhu mendadak.',
    'Siram setelah media kering dan beri cahaya terang agar rajin berbunga. Pangkas bunga yang layu dan kurangi air pada musim dingin.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Kalanchoe_blossfeldiana_3.jpg/960px-Kalanchoe_blossfeldiana_3.jpg'
  ),
  (
    'Hoya',
    'Hoya carnosa',
    'Apocynaceae',
    'Asia Timur dan Australia',
    'merambat',
    'Hoya carnosa adalah tanaman merambat dengan daun tebal dan bunga berbentuk bintang yang wangi. Tanaman ini menyukai cahaya terang dan media yang porous.',
    'terang',
    10,
    30,
    'sedang',
    true,
    'Media epifit: tanah pot, kulit anggrek, dan perlite 2:1:1. Pot kecil dan drainase baik lebih penting daripada ukuran pot besar.',
    'Stek batang dengan satu atau dua buku, atau air layering. Hindari memotong tangkai bunga karena bunga baru muncul di tempat yang sama.',
    'Daun menguning dan akar membusuk karena media terlalu basah.
Tanaman tidak berbunga karena kurang cahaya.
Kuncup bunga rontok karena perubahan lokasi saat kuncup muncul.',
    'Siram saat media hampir kering dan beri cahaya terang tidak langsung. Jangan memindahkan tanaman saat kuncup bunga sedang terbentuk.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/NKN-2007-06-13_114250_Hoya_Carnosa_%28Yvan_Leduc_author_for_Wikipedia%29.jpg/960px-NKN-2007-06-13_114250_Hoya_Carnosa_%28Yvan_Leduc_author_for_Wikipedia%29.jpg'
  ),
  (
    'Tradescantia',
    'Tradescantia zebrina',
    'Commelinaceae',
    'Meksiko dan Amerika Tengah',
    'merambat',
    'Tradescantia zebrina memiliki daun bergaris perak dan ungu yang tumbuh cepat. Tanaman ini cocok digantung atau dijadikan penutup permukaan pot.',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, coco coir, dan perlite 2:1:1. Media lembap tetapi tidak becek dan pot harus memiliki drainase.',
    'Stek batang sepanjang 8–10 cm dengan beberapa buku, lalu tanam langsung di media lembap atau rendam di air hingga berakar.',
    'Batang memanjang dan jarang karena kurang cahaya.
Daun menguning dan lembek karena media terlalu basah.
Ujung daun kering karena udara kering.',
    'Siram saat permukaan media mulai kering dan pangkas batang agar tetap rimbun. Beri cahaya terang tidak langsung untuk menjaga warna daun.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Tradescantia_zebrina_02.jpg/960px-Tradescantia_zebrina_02.jpg'
  ),
  (
    'Ficus Lyrata',
    'Ficus lyrata',
    'Moraceae',
    'Afrika Barat',
    'pohon',
    'Ficus lyrata memiliki daun besar berbentuk biola dengan tulang daun mencolok. Tanaman ini membutuhkan cahaya terang dan lokasi yang stabil agar tidak mudah stres.',
    'terang',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, kompos matang, dan perlite 2:1:1. Pot harus cukup besar dan berat untuk menopang tanaman yang tinggi.',
    'Stek batang atau air layering. Perbanyakan dari biji jarang dilakukan karena pertumbuhan lambat dan kebutuhan kondisi khusus.',
    'Daun rontok karena perubahan lokasi atau suhu drastis.
Bercak cokelat pada daun karena terlalu banyak air atau sinar terik.
Daun pucat dan pertumbuhan lambat karena kurang cahaya.',
    'Siram saat bagian atas media mengering dan jangan sering memindahkan tanaman. Bersihkan daun secara berkala dan hindari aliran udara dingin dari AC.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Fiddle_leaf_fig_2.jpg/960px-Fiddle_leaf_fig_2.jpg'
  ),
  (
    'Dracaena',
    'Dracaena marginata',
    'Asparagaceae',
    'Madagaskar',
    'pohon',
    'Dracaena marginata memiliki batang ramping dan daun panjang bertepi merah. Tanaman ini tumbuh lambat dan cocok untuk sudut ruangan dengan cahaya sedang.',
    'sedang',
    10,
    30,
    'sedang',
    false,
    'Tanah pot, kompos, dan perlite 2:1:1. Media harus ringan dan pot memiliki drainase yang baik.',
    'Stek batang dari potongan batang tua, atau pisahkan anakan yang muncul di pangkal. Stek batang membutuhkan waktu cukup lama untuk berakar.',
    'Ujung daun cokelat karena air keran mengandung fluoride atau udara kering.
Daun menguning karena media terlalu basah.
Batang lunak karena busuk akar.',
    'Siram saat bagian atas media mengering dan gunakan air yang didiamkan bila perlu. Beri cahaya tidak langsung dan hindari penyiraman berlebihan.',
    'https://upload.wikimedia.org/wikipedia/commons/f/f9/Dracaena_marginata_IndoorPlant_0605k.jpg'
  ),
  (
    'Jade Plant',
    'Crassula ovata',
    'Crassulaceae',
    'Afrika Selatan',
    'sukulen',
    'Jade plant memiliki batang tebal dan daun kecil berdaging yang menyerupai pohon mini. Tanaman ini menyukai cahaya terang dan dapat hidup lama dengan perawatan minimal.',
    'terang',
    14,
    60,
    'rendah',
    false,
    'Media sukulen: tanah pot, pasir kasar, dan perlite 1:1:1. Pot dengan drainase besar dan ukuran yang sesuai akar.',
    'Stek batang atau daun yang sehat. Biarkan luka mengering beberapa hari sebelum ditanam di media kering.',
    'Daun lembek dan rontok karena terlalu sering disiram.
Daun keriput karena media kering terlalu lama.
Batang memanjang karena kurang cahaya.',
    'Siram setelah media benar-benar kering dan kurangi air pada musim hujan. Beri cahaya terang dan pangkas sesekali untuk menjaga bentuk pohon.',
    'https://upload.wikimedia.org/wikipedia/commons/5/5a/Crassula_ovata_700.jpg'
  ),
  (
    'Syngonium',
    'Syngonium podophyllum',
    'Araceae',
    'Meksiko hingga Brasil',
    'merambat',
    'Syngonium memiliki daun berbentuk panah yang berubah bentuk seiring usia tanaman. Tanaman ini tumbuh cepat dan cocok untuk penopang atau pot gantung.',
    'sedang',
    7,
    30,
    'sedang',
    false,
    'Tanah pot, coco coir, dan perlite 2:1:1. Media ringan dan lembap, dengan pot yang memiliki drainase baik.',
    'Stek batang dengan satu buku akar, lalu tanam di media lembap atau rendam di air hingga akar muncul.',
    'Daun menguning karena media terlalu basah.
Daun pucat dan pertumbuhan lambat karena kurang cahaya.
Ujung daun cokelat karena udara kering.',
    'Siram saat permukaan media mulai kering dan beri cahaya terang tidak langsung. Pangkas atau arahkan sulur agar tanaman tetap rapi.',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Syngonium_podophyllum_%28_Arrowhead_plant%29.jpg/960px-Syngonium_podophyllum_%28_Arrowhead_plant%29.jpg'
  )
on conflict (common_name) do update set
  scientific_name = excluded.scientific_name,
  family = excluded.family,
  origin = excluded.origin,
  category = excluded.category,
  description = excluded.description,
  light_requirement = excluded.light_requirement,
  water_frequency_days = excluded.water_frequency_days,
  fertilizer_frequency_days = excluded.fertilizer_frequency_days,
  humidity_level = excluded.humidity_level,
  pet_safe = excluded.pet_safe,
  soil_mix = excluded.soil_mix,
  propagation = excluded.propagation,
  common_issues = excluded.common_issues,
  care_guide = excluded.care_guide,
  image_url = excluded.image_url;

commit;
