# Seumula

**Seumula** adalah media sosial tanaman hias rumahan: pengguna memamerkan
koleksi, bertanya soal tanaman yang bermasalah, berbagi tips, dan diingatkan
jadwal perawatan. Aplikasi dibuat dengan Expo (mobile + web) dan Supabase.

> **Status:** semua fitur inti sudah dibangun di `main`: auth, kebun, pengingat
> perawatan, feed komunitas, ensiklopedia, komentar, profil, dan jurnal. Tim
> kini menyempurnakan alur, tampilan, dan pengujian di perangkat. Mulai dari
> branch fitur masing-masing (lihat `GIT-WORKFLOW.md`).

## Dokumen sumber kebenaran

| Dokumen | Isi |
| --- | --- |
| [`PRD.md`](./PRD.md) | Ringkasan produk, pengguna, keputusan tetap, timeline |
| [`CONTRACTS.md`](./CONTRACTS.md) | Struktur folder, kepemilikan file, kontrak data |
| [`GIT-WORKFLOW.md`](./GIT-WORKFLOW.md) | Alur branch, PR, review, dan merge |
| [`docs/features/`](./docs/features/) | Spesifikasi tiap fitur + kriteria penerimaan |
| [`docs/SETUP.md`](./docs/SETUP.md) | Setup Windows/macOS/Linux, troubleshooting |
| [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md) | Panduan kontribusi manusia + AI agent |
| [`supabase/schema.sql`](./supabase/schema.sql) | Skema database, RLS, storage, grant |

## Stack

- Expo SDK 58 + React Native 0.88 + Expo Router
- TypeScript (strict)
- Supabase (`@supabase/supabase-js`) — Postgres, Auth, Storage
- Web export (`output: "single"`) + Vercel, dengan cadangan Netlify

## Mulai cepat (semua OS)

Prasyarat: Node.js **22.13+ / 24.3+ / 26+** (lihat `engines` di
`package.json`), npm, Git, dan akses ke repo.

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
npm install
npm run setup   # membuat .env.local dari .env.example (Windows/Linux/macOS)
```

Buka `.env.local`, isi dua nilai dari Supabase Dashboard
(**Project Settings > API**):

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Keduanya kunci **publik** dan boleh sama untuk semua anggota. File
`.env.local` sendiri **tidak boleh di-commit**. `npm run setup` tidak akan
menimpa file yang sudah ada.

Lalu jalankan:

```bash
npm start        # pilih platform di terminal
npm run web      # langsung browser
npm run android  # emulator/HP Android
npm run ios      # simulator iOS (hanya macOS)
```

### Catatan Windows

- Jangan pakai `cp`; gunakan `npm run setup` (atau `Copy-Item` di PowerShell).
- Aktifkan `git config --global core.longpaths true` agar `npm install` tidak
  gagal karena path panjang.
- Line ending sudah diatur `.gitattributes` (LF). Jangan ubah manual.
- iOS simulator tidak tersedia di Windows. Untuk iPhone, pakai Expo Go +
  `npm start`, lalu scan QR.
- Panduan lengkap + troubleshooting: [`docs/SETUP.md`](./docs/SETUP.md).

## Database Supabase

Jalankan [`supabase/schema.sql`](./supabase/schema.sql) sekali di
**Supabase Dashboard > SQL Editor**. Skema bersifat idempotent (aman
dijalankan berulang) dan membuat:

- 8 tabel: `profiles`, `plant_catalog`, `user_plants`, `care_schedules`,
  `care_logs`, `community_posts`, `post_comments`, `post_likes`;
- trigger pembuatan profil setelah registrasi;
- Row Level Security + policy per tabel;
- bucket Storage `plant-photos` dan `avatars` beserta policy-nya;
- grant untuk role `authenticated`.

Tabel lama `public.kopi` tidak dipakai lagi. Jika database masih menyimpannya,
hapus lewat baris `drop table` yang tersedia (dikomentari) di bagian atas
`schema.sql`.

Data katalog awal (15 tanaman) sudah tersedia di `supabase/seed.sql`. Jalankan
berkas itu sekali di Supabase SQL Editor agar tab Ensiklopedia terisi. Daftar
tanaman dan panduan perawatannya mengikuti `docs/features/04-encyclopedia.md`.
Seed aman dijalankan berulang karena memakai indeks unik `common_name`.

## Scripts

| Perintah | Fungsi |
| --- | --- |
| `npm run setup` | Buat/validasi `.env.local` (cross-platform) |
| `npm start` | Start Expo dev server |
| `npm run web` | Start di browser |
| `npm run android` / `npm run ios` | Start di platform native |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | Cek TypeScript (`tsc --noEmit`) |
| `npm run check` | `lint` + `typecheck` |
| `npm run doctor` | Diagnosa dependency & config Expo |
| `npm run build:web` | Export web ke `dist/` |
| `npm run verify` | `check` + `build:web` |

## Struktur

Struktur target mengikuti [`CONTRACTS.md`](./CONTRACTS.md) §1. Fondasi Hari 1
sudah membuat auth, lima tab, komponen UI dasar, service auth/tanaman, serta
stub rute dan fungsi lintas anggota. Fitur lain diisi pemiliknya lewat PR
masing-masing.

Setelah `git pull`, jalankan `npm install` lagi bila `package.json` berubah.
Dependensi inti yang ditambahkan: `zustand`, `@react-native-async-storage/
async-storage`, `react-native-url-polyfill`, `@expo/vector-icons`,
`expo-image-picker`, dan `expo-notifications` (pengingat lokal).

Catatan: `expo-notifications` hanya aktif di iOS/Android. Di web layar Tugas
Hari Ini tetap berjalan tanpa notifikasi.

```text
src/
  app/                  # rute Expo Router (file = screen)
    (auth)/             # login & registrasi
    (tabs)/             # Beranda, Komunitas, Kebun, Ensiklopedia, Profil
    plant/              # tambah/detail/ubah tanaman
    post/               # detail posting
    catalog/            # detail katalog
  components/ui/        # komponen dasar bersama (Anggota 1)
  components/<fitur>/   # komponen khusus fitur
  services/             # akses Supabase, satu berkas per domain
  stores/               # state Zustand, satu berkas per domain
  lib/                  # supabase.ts, upload.ts
  types/database.ts     # tipe tabel dari skema
supabase/
  schema.sql            # skema + RLS + storage + grant
  seed.sql              # data katalog (ditambahkan Anggota 4)
public/
  _redirects            # fallback SPA Netlify
assets/                 # ikon, splash, gambar
```

Konfigurasi native diatur di `app.json` (Continuous Native Generation).
Jangan edit `ios/` atau `android/` secara manual.

## Alur kerja Git (wajib)

`main` adalah branch rilis dan **dilindungi**: tidak ada push langsung, semua
perubahan lewat Pull Request, CI harus hijau, dan butuh minimal 1 approval.
Gunakan **Squash and merge**, lalu hapus branch.

```bash
git checkout main
git pull origin main
git checkout -b feat/nama-fitur

# kerjakan, lalu sebelum commit:
npm run check

git add .
git commit -m "feat: ..."
git push -u origin feat/nama-fitur
```

Detail siklus, aturan review, dan pembagian branch ada di
[`GIT-WORKFLOW.md`](./GIT-WORKFLOW.md). Aturan kepemilikan file ada di
[`CONTRACTS.md`](./CONTRACTS.md) §2.

CI (`.github/workflows/ci.yml`) menjalankan:

- `lint` dan `typecheck` di Ubuntu;
- `windows-checks` (lint + typecheck) di Windows Server, agar masalah khusus
  Windows ketahuan sebelum merge.

## Akses untuk tim (GitHub, Vercel, Supabase)

| Sistem | Isi | Yang perlu dibuka |
| --- | --- | --- |
| **GitHub** (`masrulhadi/seumula-project`) | Source of truth, semua kode | Kolaborator + review PR ke `main` |
| **Vercel** | Deploy production + preview + env var | Tergantung plan, lihat di bawah |
| **Supabase** | Database, Auth, Storage, RLS | Anggota untuk kelola DB & jalankan `schema.sql` |

### GitHub

Admin repo mengundang anggota lewat **Settings > Collaborators and teams**
(role `Write`). Branch `main` sudah dilindungi: PR + 1 approval + check
`lint`, `typecheck`, `windows-checks` harus hijau. Merge commit dan rebase
dimatikan agar riwayat tetap squash-merge.

### Vercel

Team Vercel saat ini memakai **plan Hobby** yang bersifat personal; fitur
kolaborasi tim (RBAC, banyak deployer) tidak tersedia. Model yang dipakai:

- **Gratis/Hobby:** hanya owner yang mengelola project Vercel (env, domain,
  log). Anggota lain cukup `git push` ke branch/PR; preview dan production
  dibuat otomatis dari GitHub.
- **Pro (opsional):** upgrade team, lalu undang anggota. *Viewer seats*
  gratis (read-only), *deployer seats* berbayar per orang.

Sampai upgrade, hanya owner yang sebaiknya menambah/mengubah environment
variable di Vercel.

### Supabase

- Untuk **memakai** app: semua developer cukup memakai key publik di
  `.env.local`; tidak perlu login Supabase.
- Untuk **mengelola** (menjalankan `supabase/schema.sql`, melihat data,
  mengatur RLS/Storage): undang anggota lewat dashboard Supabase
  (**Organization > Team > Invite**), memakai email akun Supabase mereka.
- Pilih role **Developer**: cukup untuk SQL Editor, database, Auth, dan
  Storage, tetapi tidak bisa mengubah pengaturan project/billing. Simpan
  role **Owner/Administrator** hanya untuk 1–2 orang.
- Undangan berlaku **24 jam**; minta anggota segera menerima. Role
  *Read-only* dan *No-access* hanya tersedia di plan Team/Enterprise.
- Jangan pernah membagikan **service_role key**. Aplikasi hanya membutuhkan
  publishable/anon key yang sudah ada di `.env.local`.

## Deploy

### Vercel (utama)

`vercel.json` menjalankan `npx expo export -p web`, memakai `dist/` sebagai
output, dan rewrite semua route ke `/index.html` (SPA). Environment variable
Supabase yang sama harus ada di project Vercel (Production, Preview, dan
Development).

Production: <https://seumula-project.vercel.app>

### Netlify (cadangan)

`netlify.toml` dan `public/_redirects` menyediakan build command, publish
directory, dan fallback SPA yang setara. Hubungkan repo ke Netlify dan
tambahkan environment variable Supabase yang sama.

## Menambah library native

```bash
npx expo install <package>
```

Setelah menambah library dengan kode native, buat development build ulang
(`npx expo run:android`, `npx expo run:ios`, atau
`eas build --profile development`) karena Expo Go hanya memuat modul bawaan.

## Bantuan

- Setup per OS dan error umum: [`docs/SETUP.md`](./docs/SETUP.md)
- Aturan kontribusi: [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md)
- Produk & prioritas: [`PRD.md`](./PRD.md)
