# Saran Perbaikan — Seumula

> **ARSIP (11 Desember 2026).** Dokumen ini adalah hasil audit pada 11 Desember
> 2026, sebelum arah produk diperbarui ke
> [`../SEUMULA_FEATURE_SPECIFICATION.md`](../SEUMULA_FEATURE_SPECIFICATION.md)
> v2.0. Sebagian temuannya **sudah selesai** (floating tab bar, padding feed,
> filter label) dan sebagian lain **digantikan** oleh rencana modul di
> [`../PLAN.md`](../PLAN.md). Jangan memakai dokumen ini sebagai rencana kerja.
> Rencana terkini dan defect yang masih terbuka (D1–D9) ada di `PLAN.md` §1.1.
>
> Kategori barrel UI (`FeaturePlaceholder`, `RouteStub`) akan diputuskan di
> `chore/cleanup` sesuai modul 0.

<!-- Isi di bawah dipertahankan sebagai catatan historis; jangan diubah. -->

Dokumen ini merangkum hasil audit terhadap branch `feat/floating-bottom-nav`
pada 11 Desember 2026. Ini **dokumen saja**: belum ada kode yang diubah,
di-commit, atau di-push.

## 1. Ringkasan kondisi

- Proyek sudah punya inti fitur lengkap: auth, Kebun Saya, pengingat perawatan,
  feed komunitas, ensiklopedia, komentar, jawaban terbaik, profil publik, dan jurnal.
- Risiko utama bukan hilangnya fitur, tetapi tiga hal: floating bottom nav yang
  masih dirty dan belum diuji perangkat; dua jalur tulis yang tidak menjamin
  konsistensi data; serta data demo yang belum lengkap.
- Branch masih dirty: 9 file berubah dan 1 file baru kode (FloatingTabBar),
  belum di-commit. Dokumen ini juga belum di-commit.
- Gate lokal hijau: `npm run verify` exit 0 (lint, typecheck, dan build web).

## 2. Peta singkat

- **Tujuan:** media sosial tanaman dengan tiga pilar — Kebun Saya, Komunitas,
  dan Ensiklopedia. Demo utama Expo Go; web Vercel pelengkap.
- **Stack:** Expo SDK 58, React Native 0.88, React 19.3, expo-router 58,
  TypeScript strict, Supabase Postgres/Auth/Storage, Zustand.
- **Navigasi:** root guard sesi, grup `(auth)` untuk login/register, lima tab
  (Beranda, Komunitas, Kebun, Ensiklopedia, Profil), lalu rute push untuk
  formulir dan detail tanaman/posting/profil publik.
- **Alur data:** layar → Zustand → service di `src/services` → Supabase
  (PostgREST/Storage) → Postgres/Storage. Komponen tidak langsung query Supabase.
- **Auth:** register mengirim username ke metadata Supabase; trigger
  `handle_new_user` membuat baris `profiles`; sesi disimpan dan dipulihkan di root layout.
- **Notifikasi:** lokal pukul 08.00, jendela 7 hari, maksimal 60, dibatalkan
  dan dijadwalkan ulang saat sinkron; web no-op.
- **Branch sekarang:** implementasi floating tab bar baru, plus penyesuaian
  padding di `Screen` dan lima tab. Belum di-commit.

## 3. Verifikasi

| Pemeriksaan | Hasil | Catatan |
| --- | --- | --- |
| `npm run verify` | Pass | lint, typecheck, dan `build:web` selesai, exit 0 |
| Halaman login web | Tampil | halaman login dari build statis terbuka dan teks form terbaca |
| Perangkat / Expo Go | Belum dijalankan | notifikasi, keyboard, dan tampilan fisik belum teruji |
| Auth Supabase nyata | Belum diuji | belum ada login/registrasi dengan akun nyata |
| SQL skema/seed | Belum dijalankan | perilaku RLS/constraint disimpulkan dari SQL, bukan eksekusi di project live |
| Git | Dirty | 9 modified + 1 untracked kode (FloatingTabBar); dokumen ini tambahan |

Kunci environment tidak dibaca dan tidak dicetak selama audit.

## 4. Temuan

### P0 — perbaikan sebelum demo

#### P0-1. Floating tab bar belum terkunci dan belum diuji perangkat

- **Fakta:** implementasi ada di `src/components/ui/FloatingTabBar.tsx` dan
  terpasang di `src/app/(tabs)/_layout.tsx:52`. Sepuluh file floating nav
  masih dirty dan belum di-commit; belum ada uji di HP/web dengan sesi login.
- **Risiko:** regresi navigasi, padding, atau aksesibilitas terbuka sampai demo.
- **Perbaikan minimal:** buat commit/PR terpisah untuk floating nav, lalu uji
  kelima tab, switch tab, gesture, rotasi, web, dan state kosong/loading.
  Bandingkan dengan perilaku tab lama sebelum di-merge.

#### P0-2. Penanganan keyboard belum terjamin untuk custom tab bar

- **Fakta:** `FloatingTabBar` tidak punya penanganan keyboard. Opsi
  `tabBarHideOnKeyboard` ada di `src/app/(tabs)/_layout.tsx:58`, tetapi tidak
  ada bukti opsi itu berlaku untuk komponen tab bar kustom. Layar Profil
  (`src/app/(tabs)/profile.tsx:177`) memakai input.
- **Risiko:** keyboard bisa menutupi input atau tombol simpan, atau bar tetap
  tampil di area yang salah.
- **Perbaikan minimal:** uji dengan keyboard di iOS/Android. Jika bar tidak
  tersembunyi, tambah pengendalian keyboard yang eksplisit di komponen tab bar
  atau gunakan pola yang didukung navigator. Jangan mengasumsikan opsi lama
  otomatis berlaku.

#### P0-3. Padding bawah feed dobel

- **Fakta:** `src/app/(tabs)/community.tsx:99` memakai `Screen scroll={false}`,
  lalu `:115` menambahkan `paddingBottom: tabBarSpace` pada `contentContainerStyle`.
  `Screen` juga menambahkan `CONTENT_PADDING_BOTTOM + bottomInset` di
  `src/components/ui/Screen.tsx:15`, `:52`, dan `:67`.
- **Risiko:** ruang kosong berlebih di bawah daftar; konsistensi padding
  berbeda antar layar.
- **Perbaikan minimal:** pilih satu sumber padding: biarkan `Screen` mengelola
  `bottomInset`, atau biarkan `FlatList` mengelola padding konten. Hapus
  penambahan ganda, lalu ukur ulang kondisi feed terpanjang dan terpendek.

#### P0-4. `createPlant` tidak atom

- **Fakta:** `src/services/plants.ts:84-109` melakukan insert `user_plants`,
  lalu memanggil `createDefaultSchedules`. Tidak ada transaksi/RPC. Jika pembuatan
  jadwal gagal, tanaman tetap tersimpan dan form melaporkan gagal; retry dapat
  membuat tanaman ganda.
- **Risiko:** data tidak konsisten (tanaman tanpa jadwal) dan duplikat saat retry.
- **Perbaikan minimal:** gunakan RPC/PostgreSQL function
  `create_plant_with_schedules` yang insert tanaman dan jadwal dalam satu
  transaksi, dengan validasi pemilik. Alternatifnya kompensasi delete bila
  jadwal gagal, tetapi RPC lebih kuat terhadap kegagalan antar-langkah.

#### P0-5. Jawaban terbaik bisa menunjuk komentar posting lain

- **Fakta:** `src/services/comments.ts:119-134` mengupdate `best_comment_id`
  milik posting milik penulis, tanpa memastikan komentar tersebut memiliki
  `post_id` yang sama. Constraint FK di `supabase/schema.sql:96-100` hanya
  merujuk id komentar, bukan relasi posting.
- **Risiko:** UI tidak menvalidasi, tetapi data langsung/API/import bisa
  menghasilkan jawaban terbaik lintas posting.
- **Perbaikan minimal:** tambah cek di service sebagai jaring pertama, lalu
  tambahkan constraint/trigger di database yang menolak `best_comment_id`
  bukan milik posting tersebut. RPC `mark_best_answer` lebih aman jika
  konkurensi menjadi perhatian.

#### P0-6. Username case-sensitive dan pola tidak seragam

- **Fakta:** `supabase/schema.sql:17` memakai `unique` default case-sensitive.
  Register memakai pola huruf kecil/angka/`_` (`src/app/(auth)/register.tsx:10`),
  sedangkan profil mengizinkan huruf besar dan titik (`src/app/(tabs)/profile.tsx:27`).
  Akibatnya `Sari` dan `sari` bisa berdampingan.
- **Risiko:** kemunculan nama pengguna kembar dan kebingungan identitas.
- **Perbaikan minimal:** cek duplikat lebih dulu, lalu tambahkan unique index
  pada `lower(username)`; samakan satu validator dan aturan karakter di
  register serta profil. Jalankan migrasi dengan cek data duplikat dulu.

#### P0-7. Data demo belum lengkap

- **Fakta:** `supabase/seed.sql` hanya mengisi 15 entri `plant_catalog`;
  belum ada akun contoh dan posting contoh.
- **Risiko:** tampilan demo bisa kosong, terutama feed dan profil publik.
- **Perbaikan minimal:** siapkan fixture/demo seed terpisah yang repeatable.
  Jangan commit kredensial; gunakan alat/admin Supabase atau script yang
  dipegang tim, dengan akun demo yang dikelola tim.

### P1 — perbaikan kualitas sebelum rilis

#### P1-1. `post/new` menelan error daftar tanaman

- **Fakta:** `src/app/post/new.tsx:49` memanggil `listMyPlants` dan blok
  catch hanya diam; bila gagal, layar menampilkan "Belum ada tanaman" di
  `:161` padahal data gagal dimuat.
- **Risiko:** pengguna mengira kebunnya kosong.
- **Perbaikan minimal:** simpan state loading/error untuk daftar tanaman,
  tampilkan pesan dan retry, dan tetap izinkan posting tanpa tanaman bila
  memang gagal muat dengan jelas.

#### P1-2. CI belum menjalankan build web

- **Fakta:** `.github/workflows/ci.yml` hanya lint, typecheck, dan
  windows-checks. `docs/SETUP.md:169-175` menyarankan `npm run build:web`
  sebelum PR, tetapi CI tidak men-gate build tersebut.
- **Risiko:** regresi export web lolos ke `main`.
- **Perbaikan minimal:** tambah job `build:web` di CI (Ubuntu) dan jalankan
  pada PR serta push `main`.

#### P1-3. Identitas aplikasi dan judul web belum final

- **Fakta:** `app.json` belum memuat `android.package`/`ios.bundleIdentifier`;
  judul web masih slug `seumula-project`, bukan nama brand.
- **Risiko:** build/release resmi bisa tertahan atau identitas tampilan belum
  konsisten.
- **Perbaikan minimal:** tetapkan package/bundle ID sebelum EAS build/release,
  lalu set judul/deskripsi web. Cek kunci yang didukung Expo SDK 58.

#### P1-4. Logika tanggal dan notifikasi duplikat

- **Fakta:** parsing `YYYY-MM-DD`, jam 08.00, dan perhitungan hari tersebar
  di `src/services/care.ts` dan `src/services/notifications.ts`.
- **Risiko:** perbedaan interpretasi zona/tanggal bila satu sisi berubah.
- **Perbaikan minimal:** ekstrak helper di `src/lib/date` (mis. parse date-only,
  tambah hari, hitung selisih kalender, jam 08.00 lokal) dan pakai di kedua
  tempat. Pertahankan perilaku existing; bandingkan hasil sebelum dan sesudah.

#### P1-5. Profil publik membatasi 20 posting tanpa pagination

- **Fakta:** `listPostsByUser` memakai default `limit = 20` di
  `src/services/posts.ts:167-192` dan dipanggil tanpa limit di profil publik.
- **Risiko:** pengguna aktif hanya melihat 20 posting; label jumlah bisa
  menyesatkan.
- **Perbaikan minimal:** tambah pagination/"Lihat semua" atau terima batas
  20 secara eksplisit dan ubah label jumlah. Untuk demo, keputusan ini bisa
  ditunda batasnya diakui.

#### P1-6. RLS `user_plants` terlalu terbuka untuk keputusan yang disengaja

- **Fakta:** `supabase/schema.sql:175-180` memakai policy select `true` untuk
  semua user authenticated, sehingga semua user login bisa membaca semua
  baris `user_plants` lewat API, bukan hanya profil publik.
- **Risiko:** paparan foto/nama/spesies tanaman lebih luas daripada yang
  mungkin diinginkan produk.
- **Perbaikan minimal:** tetapkan dulu apakah profil publik memang mengekspos
  semua tanaman. Jika ya, dokumentasikan; jika tidak, sempitkan policy atau
  gunakan view/query spesifik untuk profil publik.

#### P1-7. Validasi database pada teks masih tipis

- **Fakta:** `community_posts.content` dan `post_comments.content` hanya
  `not null` (`supabase/schema.sql:77`, `:89`). Validasi tidak kosong dan
  batas panjang ada di UI/service, bukan di database.
- **Risiko:** API langsung bisa mengisi teks kosong atau sangat panjang.
- **Perbaikan minimal:** tambah CHECK `length(btrim(...))` dan batas maksimum
  yang sepadan, plus batas untuk `notes`. Jalankan setelah cek data existing.

#### P1-8. `updateProfile` bisa gagal setelah database sukses

- **Fakta:** `src/services/profiles.ts:75-80` menulis profil, lalu memanggil
  `supabase.auth.updateUser` tanpa penanganan error. Jika langkah kedua
  gagal, fungsi melempar meski profil sudah tersimpan.
- **Risiko:** UI menampilkan gagal padahal data berubah; pesan menyesatkan.
- **Perbaikan minimal:** jadikan sinkronisasi metadata auth best-effort,
  tangani error secara eksplisit, dan pastikan layar membaca data dari DB
  sebagai sumber kebenaran. Atau rapikan urutan/pesan agar konsisten.

#### P1-9. Janji notifikasi bisa tidak sesuai kondisi

- **Fakta:** `src/app/(tabs)/index.tsx:76-87` menampilkan catatan "dijadwalkan
  pukul 08.00" tanpa mengecek izin/status. `src/services/notifications.ts:128-135`
  hanya menjadwalkan tugas dengan `daysUntil >= 0`, sehingga tugas terlambat
  tidak ikut notifikasi.
- **Risiko:** pengguna dengan izin ditolak tetap melihat janji pengingat.
  Notifikasi lokal tidak bisa mengirim kembali untuk hari yang sudah lewat.
- **Perbaikan minimal:** tampilkan status izin atau ubah kalimat menjadi
  "pengingat diatur saat aplikasi dibuka". Uji di perangkat/Expo Go; perlakukan
  jendela 7 hari dan batas 60 sebagai keputusan yang diakui.

#### P1-10. Alur onboarding belum ada

- **Fakta:** PRD menyebut onboarding daftar → tambah tanaman pertama → jadwal
  otomatis → izin notifikasi, tetapi tidak ada rute/onboarding di kode; setelah
  login langsung masuk tab.
- **Risiko:** pengguna baru bisa langsung melihat layar kosong dan tidak
  mendapat konteks menambahkan tanaman/izin notifikasi.
- **Perbaikan minimal:** tambah onboarding sekali jalan (modal atau rute
  sederhana) atau nyatakan secara eksplisit bahwa demo langsung ke tab.
  Jangan menambah fitur besar di luar prioritas demo.

### P2 — cleanup, dokumentasi, dan perbaikan kecil

- **Dead code:** `FeaturePlaceholder` dan `RouteStub` tidak dipakai; parameter
  `query` di `listCatalog` tidak dipakai layar. Hapus atau pakai dengan
  sengaja.
- **Path dokumentasi:** PRD menunjuk `features/...`, sedangkan file ada di
  `docs/features/`. Perbaiki tautan PRD.
- **A11y label:** `Input` menampilkan label sebagai `Text` tanpa hubungkan
  ke `TextInput`. Tambah `accessibilityLabel` atau `nativeID` + `labelledby`,
  lalu uji screen reader.
- **Storage orphans:** mengganti/menghapus foto tidak menghapus object lama
  di Storage. Pertimbangkan hapus best-effort setelah DB sukses atau aturan
  lifecycle, dengan hati-hati agar tidak menghapus foto yang masih dipakai.
- **Kalau jadwal kosong:** `CareScheduleEditor` menyarankan "hapus lalu
  tambahkan ulang", tetapi tidak ada UI hapus/tambah jadwal. Ubah kalimatnya
  atau tambah pengelolaan jadwal bila memang dibutuhkan.
- **Cleanup style:** komentar di `src/lib/upload.ts:22` berada di baris yang
  sama dengan buka fungsi; pindahkan ke baris sendiri.

## 5. Sudah bagus — jangan diubah tanpa alasan

- Pemisahan layar → store → service → Supabase konsisten; komponen tidak
  mengakses Supabase langsung.
- RLS dan policy storage ada; kebijakan delete/update terkunci ke pemilik.
- State loading/empty/error dan retry banyak dipakai dengan benar.
- Feed memakai pagination dan suka optimistis dengan rollback.
- Delete memakai konfirmasi; form login/register sudah diperbaiki untuk keyboard.
- `.env.local`, `dist`, dan `node_modules` tidak ter-track; `.env.example`
  yang di-commit tidak memuat nilai nyata.

## 6. Urutan kerja yang disarankan

1. **Tutup floating nav:** commit terpisah, uji perangkat/web, perbaiki keyboard
   dan padding. Kriteria: lima tab berjalan, konten tidak ketutup, akses label
   benar, tanpa regresi dari tab lama.
2. **Kunci integritas data:** RPC `create_plant_with_schedules`, constraint/trigger
   jawaban terbaik, unique username case-insensitive, CHECK teks. Kriteria:
   gagal satu langkah tidak meninggalkan data setengah jadi; komentar lintas
   posting ditolak; duplikat username tidak bisa dibuat.
3. **Siapkan demo:** fixture katalog/akun/posting yang repeatable, lalu jalankan
   alur utama end-to-end di perangkat/Expo Go: daftar → tambah tanaman →
   selesaikan tugas → posting Tanya → jawaban terbaik → profil publik.
4. **Kualitas dan rilis:** CI build web, perbaikan P1, cleanup P2, identitas
   aplikasi/web, dan uji notifikasi di perangkat nyata.

## 7. Keputusan terbuka

Apakah profil publik memang ingin mengekspos seluruh tanaman pengguna kepada
setiap user login, atau hanya data yang aman untuk dilihat publik? Jawaban ini
mempengaruhi RLS `user_plants` dan perlu diputus sebelum policy diubah.
