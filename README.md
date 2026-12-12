# Seumula

**Seumula** adalah media sosial untuk pecinta tanaman hias rumahan: pengguna
memamerkan koleksi tanaman, bertanya soal tanaman yang bermasalah, berbagi
tips, dan diingatkan jadwal perawatan. Aplikasi ini dibangun dengan Expo
(mobile + web) dan Supabase sebagai backend, untuk project kelompok
Konsep Pengembangan Aplikasi Web dan Mobile.

> **Status:** fitur inti sudah tersedia: auth, Kebun Saya, pengingat perawatan,
> feed komunitas, ensiklopedia, komentar, jawaban terbaik, profil publik, dan
> jurnal. Arah produk kini mengikuti
> [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md)
> (spesifikasi fitur v2.0): Stack **tetap Expo + React Native + Supabase**.
> MVP yang belum dikerjakan (Plant Stories, Ask the Community sebagai entitas
> sendiri, banyak foto, kategori/tag, notifikasi in-app, admin panel, dll.)
> beserta urutannya ada di [`PLAN.md`](./PLAN.md).

## Ringkasan cepat

- **Demo utama:** aplikasi di HP memakai Expo Go. Web di Vercel adalah pelengkap.
- **Login:** email dan password, dengan reset password. Google OAuth di luar MVP.
- **Backend:** Supabase (Postgres, Auth, Storage) dengan Row Level Security.
- **Notifikasi:** lokal di perangkat, pukul 08.00, dan tidak berjalan di web.
- **Data awal:** `supabase/seed.sql` mengisi 30 tanaman katalog lengkap dengan
  famili, asal, media tanam, perbanyakan, dan masalah umum. Belum ada akun dan
  posting contoh; buat akun/posting sendiri untuk menguji.
- **Cara terbaik mulai:** baca bagian [Mulai menjalankan](#mulai-jalankan),
  lalu ikuti checklist uji alur utama di bagian itu.

**Daftar isi:** [Apa itu](#1-apa-itu-seumula) · [Stack & arsitektur](#2-stack-dan-arsitektur)
· [Fitur & rute](#3-fitur-dan-rute) · [Mulai menjalankan](#mulai-jalankan)
· [Script & struktur](#5-script-dan-struktur-repo) · [Kerja tim & Git](#6-kerja-tim-dan-git)
· [Deploy & akses](#7-deploy-dan-akses-tim) · [Troubleshooting](#troubleshooting)
· [Dokumen & batasan](#9-dokumen-batasan-dan-bantuan)

## 1. Apa itu Seumula

### Masalah dan solusi

Pengguna baru sering lupa menyiram, tidak tahu kapan memupuk, dan belum punya
tempat cerita soal tanaman. Seumula menggabungkan tiga hal dalam satu aplikasi:

1. **Kebun Saya** — koleksi tanaman, jadwal perawatan yang bisa diatur sendiri,
   dan jurnal.
2. **Komunitas** — postingan, Plant Stories, pertanyaan & jawaban, komentar,
   suka.
3. **Ensiklopedia** — referensi spesies dan cara menambahkannya ke kebun.

Untuk spesifikasi lengkap setiap fitur, lihat
[`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md) §4.

### Pengguna

- **Sari (pemula):** 2–5 tanaman, sering lupa menyiram. Butuh pengingat dan
  tempat bertanya.
- **Dika (penghobi):** 15+ tanaman. Suka memamerkan koleksi, mencatat riwayat,
  dan membantu pemula.

### Alur utama

1. **Mulai:** daftar, tambah tanaman pertama (manual atau dari ensiklopedia),
   jadwal dibuat otomatis, lalu izinkan notifikasi.
2. **Harian:** notifikasi 08.00 → Tugas Hari Ini → tandai selesai → log
   perawatan tercatat dan jadwal berikutnya dihitung.
3. **Tanaman bermasalah:** buat pertanyaan → komunitas menjawab → penulis
   menandai jawaban yang membantu → status pertanyaan menjadi terjawab.
4. **Berbagi:** posting Pamer atau Tips, atau Plant Story → suka dan komentar.
5. **Mengelola akun:** atur bio/avatar/privasi di Pengaturan, cek notifikasi.

> **Catatan implementasi:** alur di atas adalah tujuan produk. Onboarding
> terpadu belum ada sebagai layar terpisah; pengguna baru bisa langsung
> masuk dan menambah tanaman dari Kebun atau Ensiklopedia. Entitas Plant Story
> dan pertanyaan/jawaban terpisah masih dalam pengerjaan — lihat
> [`PLAN.md`](./PLAN.md).

### Lingkup

**Termasuk MVP** (spesifikasi §6): registrasi/login/logout + reset password,
profil dasar dengan bio & akun privat, feed dengan pencarian + kategori, CRUD
posting (termasuk ubah) dengan banyak foto, suka & komentar, Plant Stories,
Ask the Community, Kebun Saya dengan status kondisi, pengingat yang bisa diatur,
Growth Journey dasar, Ensiklopedia, notifikasi in-app, dan admin dasar.

**Di luar MVP:** Google OAuth, follow, bookmark, feed populer, balasan komentar
berjenjang, Knowledge Search semantik, chat pribadi, jual-beli, mode offline,
dan seluruh Tahap 3 (AI, identifikasi foto, dll.).

## 2. Stack dan arsitektur

### Stack

| Lapisan | Teknologi | Catatan |
| --- | --- | --- |
| Aplikasi | Expo SDK 58, React Native 0.88, React 19.3, Expo Router 58, TypeScript strict | Satu codebase untuk mobile dan web |
| Backend | Supabase: Postgres, Auth, Storage | RLS di database; kunci publishable di client |
| State | Zustand | `auth`, `feed`, `tasks` |
| Media/UI | `expo-image`, `expo-image-picker`, `@expo/vector-icons`, Reanimated, Gesture Handler | Unggah foto dan tampilkan gambar |
| Notifikasi | `expo-notifications` | Lokal, iOS/Android saja |
| Web | `react-native-web`, export web `single` | Vercel utama, Netlify cadangan |
| Kualitas | ESLint, TypeScript, GitHub Actions | `lint`, `typecheck`, dan build web |

### Navigasi

- `src/app/_layout.tsx` mengatur splash, pemulihan sesi, dan guard akses.
- Grup `(auth)`: `/login` dan `/register` di luar tab.
- Grup `(tabs)`: Beranda, Komunitas, Kebun, Ensiklopedia, dan Profil.
- Rute push: formulir tanaman, detail/ubah tanaman, buat posting, detail
  posting, detail katalog, dan profil publik.
- `+not-found.tsx` menangani rute yang tidak dikenali.

### Alur data

```
Layar → Zustand (jika perlu) → service di src/services → Supabase
      → Postgres / Storage
```

- Komponen tidak memanggil Supabase langsung. Semua akses data lewat
  `src/services/`.
- Service bersifat `async`, mengembalikan data, dan melempar `Error` berbahasa
  Indonesia saat gagal. Layar menangani loading, empty, error, dan retry.
- Autentikasi memakai Supabase Auth; sesi disimpan dan dipulihkan saat aplikasi
  dibuka.
- Akses data dibatasi RLS. Storage juga punya policy per folder pengguna.

### Auth

- Registrasi menerima username, email, dan password. Username dikirim sebagai
  metadata Supabase.
- Trigger `handle_new_user` membuat baris `profiles` saat user dibuat. Jika
  metadata username tidak ada, fallback dibuat dari email dan id pengguna.
- Jika konfirmasi email aktif, akun perlu diverifikasi sebelum bisa masuk;
  layar registrasi menampilkan panduan tersebut.
- `signOut` membersihkan sesi dan guard routing membuka layar login.
- Reset password lewat tautan email Supabase (`/(auth)/forgot-password` dan
  `/(auth)/reset-password`).
- Google OAuth berada di luar MVP.

### Model data

Delapan tabel inti saat ini: `profiles`, `plant_catalog`, `user_plants`,
`care_schedules`, `care_logs`, `community_posts`, `post_comments`, dan
`post_likes`. Spesifikasi MVP menambahkan `post_images`, `post_categories`,
`tags`, `post_tags`, `plant_stories`, `questions`, `answers`, `notifications`,
dan `reports` (lihat `PLAN.md` modul 0–5).

```
profiles 1 ── * user_plants
profiles 1 ── * community_posts
user_plants * ── 1 plant_catalog
user_plants 1 ── * care_schedules
user_plants 1 ── * care_logs
community_posts 1 ── * post_comments
community_posts 1 ── * post_likes
community_posts.best_comment_id ── * post_comments (opsional)
```

`1` berarti satu baris, `*` berarti banyak baris. `plant_catalog` adalah data
ensiklopedia yang hanya dibaca aplikasi; `user_plants` adalah tanaman milik
pengguna dan boleh tidak terhubung ke katalog.

Ringkasan RLS:

- `profiles`: semua user login bisa membaca; hanya pemilik yang bisa update.
- `plant_catalog`: semua user login bisa membaca.
- `user_plants`: semua user login bisa membaca; tambah/update/hapus hanya milik sendiri.
- `care_schedules` dan `care_logs`: hanya pemilik tanaman terkait.
- `community_posts`: semua user login bisa membaca; penulis yang bisa
  tambah/update/hapus.
- `post_comments`: semua user login bisa membaca; login bisa komentar; hapus
  hanya komentar milik sendiri.
- `post_likes`: semua user login bisa membaca; suka/batalkan suka hanya milik sendiri.

Storage memakai bucket `plant-photos` dan `avatars` (publik untuk dibaca).
Path unggah wajib berawalan id pengguna, mis. `<user_id>/<file>`, dan policy
hanya mengizinkan folder milik pengguna untuk menulis/mengubah/menghapus.

### Notifikasi

Pengingat bersifat lokal, bukan push server:

- Dijadwalkan pukul 08.00 waktu perangkat.
- Hanya tugas yang jatuh tempo dalam 7 hari ke depan, maksimal 60 notifikasi.
- Setiap sync akan membatalkan notifikasi lama milik aplikasi lalu menjadwal
  ulang.
- Web tidak menjalankan notifikasi; layar Tugas Hari Ini tetap berfungsi.
- Izin diminta saat aplikasi pertama kali menyinkronkan notifikasi. Penolakan
  izin tidak membuat aplikasi error, tetapi pengingat tidak akan muncul.

Perilaku notifikasi di Expo Go/perangkat perlu diuji langsung; jangan hanya
andalkan kode.

## 3. Fitur dan rute

| Area | Rute | Isi |
| --- | --- | --- |
| Masuk | `/login`, `/register`, `/forgot-password`, `/reset-password` | Login email-password, registrasi dengan username, reset password |
| Beranda | `/` | Dashboard: sapaan, statistik tanaman/jadwal, filter tugas + tandai selesai, koleksi, referensi perawatan, dan posting komunitas terbaru |
| Komunitas | `/community`, `/post/new`, `/post/[id]`, `/post/[id]/edit` | Feed dengan filter label dan pagination, buat/ubah posting, detail + komentar + suka + jawaban terbaik + hapus (milik sendiri) |
| Kebun | `/garden`, `/plant/new`, `/plant/[id]`, `/plant/[id]/edit` | Daftar tanaman, tambah (opsional dari katalog), detail + jadwal + jurnal, ubah, hapus |
| Ensiklopedia | `/encyclopedia`, `/catalog/[id]` | Cari katalog, detail perawatan, tambah ke kebun |
| Profil | `/profile`, `/user/[id]`, `/settings` | Edit username/avatar, keluar, profil publik, pengaturan privasi |

Status saat ini: fitur suka, jawaban terbaik, tautan tanaman pada posting, filter
label, profil publik, jurnal foto progres, dan tombol "tambahkan ke kebun" dari
ensiklopedia sudah ada. Plant Stories, pertanyaan/jawaban terpisah, notifikasi
in-app, panel admin, kategori/tag, dan banyak foto masih direncanakan di
[`PLAN.md`](./PLAN.md). Rute yang ditandai 🆕 di `CONTRACTS.md` §3 belum ada —
jangan menautkannya dari UI sebelum dibuat.

## 4. Mulai menjalankan

Tutorial ini untuk lingkungan lokal Windows, macOS, atau Linux. Perintah utama
sama di semua OS; catatan OS disediakan di setiap langkah dan di
[`docs/SETUP.md`](./docs/SETUP.md).

### Langkah 1 — Prasyarat

- Git.
- Node.js **22.13+**, **24.3+**, atau **26+** (dan lebih baru sesuai
  `engines` di `package.json`). `.nvmrc` memakai 22.
- npm (ikut terpasang bersama Node).
- Editor teks/VS Code dengan ekstensi TypeScript/Expo (disarankan).
- Akses ke repo GitHub. Jika perlu mengelola database Supabase, akses dashboard
  Supabase dengan role yang cukup (lihat bagian Akses tim).

Cek versi:

```bash
node -v
npm -v
git --version
```

Jika `npm install` gagal karena versi Node (`EBADENGINE`), pasang Node yang
didukung. Dengan nvm:

```bash
nvm install 22
nvm use 22
```

Dengan fnm:

```bash
fnm use 22
```

Pastikan `node -v` sesuai kelengkapan di atas sebelum melanjutkan.

### Langkah 2 — Clone repository

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
```

Kalau akses ditolak, minta admin repo menambahkan kamu sebagai collaborator.
Jika kamu memakai fork, clone fork dan sesuaikan URL/remote sesuai konvensi tim.

### Langkah 3 — Install dependensi

```bash
npm install
```

Jalankan lagi bila `package.json` atau `package-lock.json` berubah. CI memakai
`npm ci`, tetapi untuk pengembangan lokal `npm install` cukup.

### Langkah 4 — Siapkan environment

```bash
npm run setup
```

Perintah ini:

- membuat `.env.local` dari `.env.example` bila belum ada;
- **tidak menimpa** `.env.local` yang sudah berisi nilai;
- memeriksa dua variabel Supabase wajib.

Jika kunci belum diisi, `npm run setup` akan menampilkan daftar variabel yang
kurang dan keluar dengan kode non-nol. Itu normal; isi `.env.local`, lalu jalankan
lagi sampai muncul pesan bahwa variabel wajib sudah terisi.

Buka `.env.local` dengan editor dan isi:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Ambil keduanya di Supabase Dashboard → **Project Settings → API** (bagian API
Keys). Kunci ini adalah kunci **publik** yang dibundel ke client; setara dengan
anon key lama. Jangan menempatkan `service_role key` atau secret lainnya di sini.

Setelah mengisi, jalankan kembali:

```bash
npm run setup
```

Lalu **hentikan dan jalankan ulang dev server** bila server sudah berjalan,
karena variabel `EXPO_PUBLIC_*` dibundel saat build/start.

`.env.local` sudah diabaikan Git. Jangan pernah commit file ini. Untuk
menyalin manual, gunakan `npm run setup`; jika terpaksa, `Copy-Item .env.example .env.local` di PowerShell atau `cp .env.example .env.local` di macOS/Linux.

### Langkah 5 — Siapkan database (hanya jika belum ada)

Kalau tim sudah menyediakan project Supabase dan schema sudah dijalankan, kamu
biasanya tidak perlu langkah ini. Cukup pastikan `.env.local` menunjuk project
yang sama.

Jika database belum disiapkan, jalankan di Supabase Dashboard → **SQL Editor**:

1. Buka `supabase/schema.sql`, salin isinya, jalankan (Run).
2. Buka `supabase/seed.sql`, salin isinya, jalankan (Run).

`schema.sql` membuat 14 tabel (8 tabel fondasi + `post_categories`,
`post_images`, `tags`, `post_tags`, `notifications`, `reports`), trigger profil
otomatis, RLS dan policy per tabel, bucket Storage `plant-photos`/`avatars`
beserta policy, serta grant untuk role `authenticated`. Tujuh kategori awal
posting di-seed langsung di sini. Skema bersifat idempotent, jadi aman
dijalankan ulang.

`seed.sql` mengisi 30 tanaman katalog beserta profil spesiesnya dan juga
idempotent. Jalankan setelah `schema.sql` agar kolom profil spesies sudah
tersedia. Seed **tidak** membuat akun atau posting contoh.

Biasanya hanya maintainer/anggota dengan role Supabase yang cukup menjalankan
schema. Jika kamu punya role **Developer**, kamu bisa menjalankan SQL Editor,
namun jangan mengubah tabel langsung di dashboard tanpa memperbarui
`supabase/schema.sql`. Setelah skema berubah, perbarui tipe di
`src/types/database.ts` sesuai skema (lihat `CONTRACTS.md`).

Kalau muncul error tabel/relasi tidak ditemukan, periksa project/env, jalankan
schema, dan lihat bagian [Troubleshooting](#troubleshooting).

### Langkah 6 — Jalankan aplikasi

```bash
npm start
```

Expo akan menampilkan pilihan platform dan QR code:

- tekan `w` untuk web;
- tekan `a` untuk Android;
- scan QR dengan Expo Go untuk iOS/Android di HP fisik.

Atau jalankan langsung:

```bash
npm run web       # browser
npm run android   # emulator/HP Android
npm run ios       # simulator iOS (hanya macOS)
```

Catatan platform:

- **Web:** bisa di semua OS; notifikasi tidak berjalan.
- **Android:** emulator Android Studio atau HP fisik dengan Expo Go.
- **iOS:** simulator hanya macOS. Untuk iPhone di Windows, pakai HP fisik +
  Expo Go dan scan QR.
- Jika port dipakai, Expo akan menawarkan port lain; ikuti URL yang ditampilkan.
- Jika tampilan kosong atau perubahan tidak muncul, hentikan dan jalankan ulang,
  atau coba `npx expo start -c` untuk membersihkan cache.

Yang muncul pertama adalah layar login/registrasi. Buat akun atau masuk dengan
akun yang sudah ada.

### Langkah 7 — Uji alur utama

Centang satu per satu di perangkat atau web yang relevan:

- [ ] Daftar akun (username 3–20 karakter, email, password minimal 6 karakter,
      konfirmasi password) lalu masuk.
- [ ] Tambah tanaman pertama, baik manual maupun dari ensiklopedia. Isi nama
      panggilan; foto dan lokasi opsional.
- [ ] Buka Beranda dan amati jadwal `water` dan `fertilize` yang dibuat otomatis.
      Tandai satu tugas selesai, lalu buka jurnal tanaman untuk melihat log.
- [ ] Buat posting Pamer/Tanya/Tips, opsional foto dan tautan tanaman. Like,
      berkomentar, dan untuk posting Tanya, coba tandai jawaban terbaik sebagai penulis.
- [ ] Cari tanaman di Ensiklopedia, buka detail, lalu tambahkan ke kebun.
- [ ] Edit profil (username/avatar), buka profil publik, lalu keluar.

Catatan:

- Notifikasi hanya berjalan di perangkat dan butuh izin. Uji dengan tugas yang
  jatuh tempo dalam 7 hari; web tidak punya notifikasi.
- Seed tidak memuat akun/posting demo, jadi feed bisa kosong saat pertama
  dijalankan. Buat posting sendiri atau minta data demo ke maintainer.
- Jalankan `npm run check` dan `npm run build:web` sebelum mengajukan perubahan
  (lihat berikutnya).

### Langkah 8 — Cek kualitas sebelum pull request

```bash
npm run check       # lint + typecheck
npm run build:web   # export web ke dist/
npm run verify      # check + build:web
```

`npm run verify` adalah gate paling lengkap lokal. `npm run doctor` opsional untuk
mendiagnosis dependency/config Expo. Project ini belum punya suite unit/E2E;
gate resmi adalah lint, typecheck, build web, dan uji manual alur yang berubah.

CI saat ini menjalankan `lint`, `typecheck`, dan `windows-checks`. Build web
belum jadi job CI, jadi jalankan `npm run verify` sendiri sebelum PR.

## 5. Script dan struktur repo

Detail dashboard Beranda, sumber data, dan pemeriksaan tampilannya ada di
[`docs/features/home-dashboard.md`](./docs/features/home-dashboard.md).

### Script

| Perintah | Fungsi |
| --- | --- |
| `npm run setup` | Buat/validasi `.env.local` lintas OS |
| `npm start` | Menjalankan dev server Expo |
| `npm run web` | Menjalankan di browser |
| `npm run android` / `npm run ios` | Menjalankan di platform native |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | Cek TypeScript (`tsc --noEmit`) |
| `npm run check` | `lint` + `typecheck` |
| `npm run doctor` | Diagnosa dependency/config Expo |
| `npm run build:web` | Export web ke `dist/` |
| `npm run verify` | `check` + `build:web` |

### Struktur

```text
.
├── src/
│   ├── app/                  # rute Expo Router; satu file = satu layar
│   │   ├── (auth)/           # login, registrasi, reset password
│   │   ├── (tabs)/           # lima tab utama
│   │   ├── (admin)/          # panel admin & moderasi (MVP baru)
│   │   ├── plant/            # tambah/detail/ubah tanaman
│   │   ├── reminder/         # atur/ubah pengingat
│   │   ├── post/             # buat/ubah/detail posting
│   │   ├── story/            # buat/detail Plant Story (MVP baru)
│   │   ├── question/         # buat/detail pertanyaan & jawaban (MVP baru)
│   │   └── catalog/          # detail katalog
│   ├── components/
│   │   ├── ui/               # komponen dasar bersama
│   │   └── <fitur>/          # komponen khusus fitur
│   ├── services/             # akses Supabase, satu berkas per domain
│   ├── stores/               # state Zustand (auth, feed, tasks)
│   ├── lib/                  # client Supabase, upload, guard, format, label
│   └── types/database.ts     # tipe tabel
├── supabase/
│   ├── schema.sql            # sumber kebenaran skema + RLS + storage
│   ├── migrations/           # migrasi inkremental untuk database live
│   ├── seed.sql              # data katalog awal
│   └── demo/                 # seed data demo (akun & konten contoh)
├── scripts/setup.mjs         # setup env lintas OS
├── docs/
│   ├── SETUP.md              # detail per OS dan troubleshooting
│   ├── ERD.md                # diagram relasi (dibuat di modul 0)
│   ├── ImprovementBacklog.md # arsip audit 11 Des 2026
│   └── features/             # spesifikasi lama per fitur (pra-v2)
├── public/_redirects         # fallback SPA Netlify
├── assets/                   # ikon, splash, gambar
├── app.json                  # konfigurasi Expo/native/web
├── package.json
└── ...
```

Penjelasan singkat:

- `src/app` memakai routing berbasis file. `_layout.tsx` adalah navigator; grup
  `(auth)` dan `(tabs)` menentukan tata letak. Jangan mengubah jalur rute
  sembarangan karena typed routes dan asumsi navigasi bisa terpengaruh.
- `components/ui` adalah komponen dasar bersama. Komponen khas fitur berada
  di folder fitur masing-masing. Kepemilikan file diatur di `CONTRACTS.md`
  agar tidak bentrok.
- `services` memuat logika domain dan akses Supabase. Layar tidak langsung
  query Supabase. Service melempar error yang bisa ditampilkan ke layar.
- `stores` menyimpan state klien per domain (`auth`, `feed`, `tasks`). Data
  dari server tetap diambil lewat service.
- `lib` berisi client Supabase, upload gambar, format tanggal/label, pesan
  error, dan konfirmasi aksi.
- `types/database.ts` harus sinkron dengan `supabase/schema.sql`. Setelah
  skema berubah, perbarui tipe tersebut.
- `supabase/schema.sql` adalah sumber kebenaran skema. `seed.sql` hanya data
  katalog awal; `supabase/demo/` berisi data demo.
- `PLAN.md` memetakan modul ke pemilik dan urutan pengerjaan. `CONTRACTS.md`
  menetapkan siapa pemilik file apa.
- `SEUMULA_FEATURE_SPECIFICATION.md` adalah acuan produk; bila ada dokumen lain
  yang bertentangan, spesifikasi yang menang.
- `scripts/setup.mjs` menjalankan setup environment yang aman lintas OS.
- `app.json` mengatur konfigurasi Expo, web, plugin, dan native. Proyek memakai
  Continuous Native Generation; jangan mengedit `ios/` atau `android/` manual.
- `dist/` adalah output build web dan diabaikan Git; jangan di-commit.

## 6. Kerja tim dan Git

- `main` adalah branch rilis dan dilindungi: tidak ada push langsung. Semua
  perubahan lewat Pull Request, CI harus hijau, dan perlu minimal 1 approval.
- Gunakan **Create a merge commit** (`git merge --no-ff`), lalu hapus branch.
  Squash, rebase, dan fast-forward dimatikan di repo agar percabangan setiap
  fitur tetap terlihat di Git Graph.
- Buat branch kecil dan terfokus, mis. `feat/nama-fitur`, `fix/...`,
  `docs/...`, `chore/...`, atau `ci/...`.
- Commit memakai awalan `feat:`, `fix:`, `chore:`, `ci:`, atau `docs:`.
- PR idealnya kecil (di bawah 400 baris). PR besar sulit direview dan lambat
  digabung; pecah per layar atau per service.
- Minta review di grup begitu PR dibuka; target review maksimal 12 jam agar
  tidak menghambat anggota lain.
- Selesaikan konflik di branch sendiri, bukan di `main`.
- Perubahan skema hanya lewat PR ke `supabase/schema.sql` yang disetujui
  pemilik skema. Jangan ubah tabel langsung di dashboard tanpa memperbarui
  file skema.
- Perubahan dokumen juga lewat PR. Dokumen di repo adalah sumber kebenaran.
- Kepemilikan file per anggota ada di `CONTRACTS.md` §2. Jangan mengubah file
  milik anggota lain tanpa izin/kesepakatan.
- Untuk aturan kontribusi dan checklist khusus AI agent, lihat
  [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md).

Alur singkat:

```bash
git checkout main
git pull origin main
git checkout -b feat/nama-fitur

# kerjakan, lalu sebelum commit:
npm run verify

git add .
git commit -m "feat: tambah form tanaman"
git push -u origin feat/nama-fitur
```

Lalu buka PR ke `main`, pastikan CI hijau, minta review, gabung dengan Create a
merge commit (atau `git merge --no-ff feat/nama-fitur`), dan hapus branch.

Checklist singkat sebelum PR:

- [ ] Kriteria penerimaan fitur terpenuhi dan dicoba di platform relevan.
- [ ] Ada loading, empty, dan error state.
- [ ] `npm run verify` hijau.
- [ ] Tidak ada secret atau `.env.local` ikut ter-commit.
- [ ] Skema/data masuk lewat `supabase/schema.sql` dan `seed.sql` bila relevan.
- [ ] Tidak menyentuh file milik anggota lain tanpa kesepakatan.

Detail siklus, aturan review, dan ritme harian ada di
[`GIT-WORKFLOW.md`](./GIT-WORKFLOW.md).

## 7. Deploy dan akses tim

### Deploy

**Vercel (utama).** `vercel.json` memakai `npx expo export -p web`, output
`dist/`, dan rewrite SPA ke `/index.html`. Environment variable Supabase yang
sama harus ada di project Vercel untuk Production, Preview, dan Development.
Production: <https://seumula-project.vercel.app>

**Netlify (cadangan).** `netlify.toml` dan `public/_redirects` menyediakan
build command, publish directory, dan fallback SPA yang setara. Hubungkan repo
dan isi environment variable Supabase yang sama.

**Native.** Demo utama memakai Expo Go. Setelah menambah library dengan kode
native, buat development build ulang (`npx expo run:android`,
`npx expo run:ios`, atau `eas build --profile development`) karena Expo Go
hanya memuat modul bawaan. Untuk build/submit resmi, gunakan EAS.

Jangan commit `dist/`.

### Akses tim

| Sistem | Isi | Yang perlu dibuka |
| --- | --- | --- |
| GitHub (`masrulhadi/seumula-project`) | Sumber kode dan PR | Kolaborator `Write`, review PR ke `main` |
| Vercel | Deploy production/preview dan env | Tergantung plan; biasanya owner mengelola env/domain |
| Supabase | Database, Auth, Storage, RLS | Anggota untuk mengelola DB dan menjalankan skema |

- **GitHub:** admin repo mengundang anggota dengan role `Write`. Branch `main`
  dilindungi: PR + 1 approval + check CI hijau.
- **Vercel:** tim saat ini memakai plan Hobby yang bersifat personal; fitur
  kolaborasi tim tidak lengkap. Hanya owner yang sebaiknya mengelola environment
  variable/domain. Preview dan production dibuat otomatis dari GitHub. Pro
  opsional dapat menambahkan seat deployer/viewer.
- **Supabase:** untuk memakai aplikasi, cukup kunci publik di `.env.local`;
  tidak perlu login Supabase. Untuk mengelola database, undang email akun
  Supabase lewat **Organization > Team > Invite** dan pilih role **Developer**.
  Role ini cukup untuk SQL Editor/database/Auth/Storage, tetapi tidak bisa
  mengubah pengaturan project/billing. Simpan Owner/Administrator hanya untuk
  1–2 orang. Undangan berlaku 24 jam.
- Jangan pernah membagikan **service_role key**. Aplikasi hanya memakai
  publishable/anon key di `.env.local`.

## 8. Troubleshooting

| Gejala | Penyebab umum / solusi |
| --- | --- |
| `npm install` gagal `EBADENGINE` | Node tidak didukung; pasang Node 22.13+, 24.3+, atau 26+ |
| `.env.local` belum ada atau variabel kosong | Jalankan `npm run setup`, isi kunci Supabase, jalankan lagi, lalu restart dev server |
| Error tabel/relasi tidak ditemukan | `schema.sql` belum dijalankan atau env menunjuk project salah; jalankan skema di SQL Editor dan cek project |
| Ensiklopedia kosong | `seed.sql` belum dijalankan; jalankan seed |
| Feed kosong | Belum ada posting/data demo; buat posting sendiri atau minta data demo ke maintainer |
| Notifikasi tidak muncul | Izin ditolak, perangkat/Expo Go, atau aplikasi tidak dalam kondisi yang dijadwalkan; uji di perangkat dengan tugas jatuh tempo. Web tidak punya notifikasi |
| Perubahan tidak muncul | Restart dev server; perubahan variabel `EXPO_PUBLIC_*` perlu restart. Coba `npx expo start -c` untuk cache |
| Port sudah dipakai | Hentikan dev server lain atau pilih port lain sesuai prompt Expo |
| Error path panjang di Windows | Aktifkan `git config --global core.longpaths true`; pindahkan repo ke path pendek bila perlu |
| Line ending berubah di Windows | Pastikan `.gitattributes` ter-checkout; jangan normalisasi LF manual. Gunakan `npm run setup`, bukan `cp` |
| Build web gagal | Jalankan `npm run check` dan `npm run build:web`, baca error, pastikan Node/dependensi konsisten; jangan commit `dist/` |

## 9. Dokumen, batasan, dan bantuan

### Dokumen

| Dokumen | Isi |
| --- | --- |
| [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md) | **Sumber kebenaran produk**: fitur, prioritas MVP, entitas, kriteria penerimaan |
| [`PRD.md`](./PRD.md) | Ringkasan produk, pengguna, keputusan tetap, prioritas |
| [`CONTRACTS.md`](./CONTRACTS.md) | Struktur folder, kepemilikan file, rute, kontrak fungsi, nilai tetap |
| [`PLAN.md`](./PLAN.md) | Rencana pengerjaan modul, defect yang harus ditutup, risiko |
| [`GIT-WORKFLOW.md`](./GIT-WORKFLOW.md) | Alur branch, PR, review, merge, ritme harian |
| [`docs/features/`](./docs/features/) | Spesifikasi dan kriteria penerimaan tiap fitur |
| `docs/SETUP.md` | Setup per OS, troubleshooting, akses Supabase |
| [`docs/ERD.md`](./docs/ERD.md) | Diagram relasi, keputusan desain, ringkasan RLS |
| [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md) | Panduan kontribusi manusia dan AI agent |
| [`PLAN.md`](./PLAN.md) | Rencana pengerjaan modul 0–6, defect yang harus ditutup, risiko |
| [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md) | Spesifikasi fitur (sumber kebenaran produk) |
| [`docs/ImprovementBacklog.md`](./docs/ImprovementBacklog.md) | Audit 11 Des 2026 — **arsip**, sebagian sudah usang; rencana terkini ada di `PLAN.md` |
| [`supabase/schema.sql`](./supabase/schema.sql) | Skema, RLS, storage, grant |
| [`supabase/seed.sql`](./supabase/seed.sql) | Data katalog awal |

### Batasan yang perlu diketahui

- Onboarding terpadu belum ada; pengguna bisa langsung menambah tanaman dari
  Kebun atau Ensiklopedia.
- Seed hanya berisi katalog 30 tanaman; data demo (akun/posting) belum ada.
- Google OAuth, follow, bookmark, feed populer, dan balasan komentar
  berjenjang berada di luar MVP.
- Notifikasi lokal hanya berjalan di perangkat, bukan web; uji di perangkat/Expo Go.
- Chat pribadi, jual-beli, dan mode offline tidak termasuk lingkup.
- Belum ada suite unit/E2E; gunakan gate lint/typecheck/build dan uji manual.
- Pekerjaan yang belum selesai ada di [`PLAN.md`](./PLAN.md).

### Bantuan

- Setup per OS dan error umum: [`docs/SETUP.md`](./docs/SETUP.md)
- Aturan kontribusi: [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md)
- Spesifikasi fitur (sumber kebenaran): [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md)
- Produk ringkas & prioritas: [`PRD.md`](./PRD.md)
- Rencana pengerjaan: [`PLAN.md`](./PLAN.md)
- Alur Git: [`GIT-WORKFLOW.md`](./GIT-WORKFLOW.md)
