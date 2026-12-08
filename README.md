# Seumula Project

Aplikasi mobile + web [Expo](https://expo.dev) (SDK 58) dengan Expo Router, Supabase, dan deploy ke Vercel. Berisi latihan CRUD **Katalog Kopi Aceh**.

## Stack

- Expo SDK 58 + React Native 0.88 + Expo Router
- TypeScript (strict)
- Supabase (`@supabase/supabase-js`) — tabel `public.kopi`
- Web export (`output: "single"`) + Vercel, dengan cadangan Netlify

## Setup lokal untuk tim

Prasyarat: Node.js 22+ (disarankan 26 LTS), npm, dan akses ke repo.

```bash
# 1. Clone repo
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project

# 2. Install dependencies
npm install

# 3. Siapkan environment variables
cp .env.example .env.local
# lalu isi EXPO_PUBLIC_SUPABASE_URL dan
# EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY dari dashboard Supabase
# (Project Settings > API)

# 4. Jalankan aplikasi
npm start        # pilih platform di terminal
npm run web      # langsung browser
npm run android  # emulator/device Android
npm run ios      # simulator iOS (macOS)
```

Nilai kunci Supabase bisa diminta ke maintainer repo. **Jangan commit `.env.local`** — file itu sudah diabaikan Git.

### Menyiapkan database Supabase

Buka **Supabase Dashboard > SQL Editor**, lalu jalankan isi [`supabase/schema.sql`](./supabase/schema.sql). File itu membuat:

- tabel `public.kopi` (`id`, `nama`, `asal_daerah`, `harga`, `created_at`)
- Row Level Security + 4 policy `select`/`insert`/`update`/`delete` untuk role `anon`
- `grant` akses tabel ke `anon`
- 3 data awal kopi Aceh (aman dijalankan berulang)

> Policy `anon` hanya untuk latihan. Untuk produksi, gunakan autentikasi dan policy berbasis user.

## Alur kerja Git (wajib)

`main` adalah branch rilis dan **dilindungi** (branch protection + CI). Jangan push langsung ke `main`; semua perubahan masuk lewat Pull Request.

Sebelum PR di-merge, CI (`.github/workflows/ci.yml`) otomatis menjalankan `npm run typecheck` dan `npm run lint`. Kedua check harus hijau, dan PR butuh minimal 1 approval.

```bash
# Selalu mulai dari main yang terbaru
git checkout main
git pull origin main

# Buat feature branch
git checkout -b feat/nama-fitur     # contoh: feat/tambah-filter-kopi

# Kerjakan perubahan, lalu commit
git add .
git commit -m "feat: tambah filter asal daerah"

# Push branch dan buka Pull Request ke main
git push -u origin feat/nama-fitur
```

Aturan singkat:

1. Satu fitur/perbaikan = satu branch = satu PR.
2. PR minimal di-review 1 anggota tim sebelum merge ke `main`.
3. Jangan pernah commit `.env.local`, kunci rahasia, atau folder `dist/`.
4. Sebelum membuka PR, jalankan `npm run lint` dan `npm run typecheck`.
5. Selesaikan konflik dengan `main` di branch sendiri (`git rebase main` atau `git merge main`), bukan di `main`.

## Akses untuk tim (GitHub, Vercel, Supabase)

Project ini melibatkan 3 sistem; masing-masing perlu dibuka untuk tim:

| Sistem | Isi | Yang perlu dibuka |
| --- | --- | --- |
| **GitHub** (`masrulhadi/seumula-project`) | Source of truth, semua kode | Kolaborator + review PR ke `main` |
| **Vercel** | Deploy production + preview + env var | Anggota tim (tergantung plan, lihat di bawah) |
| **Supabase** | Tabel `public.kopi`, RLS, seed | Anggota untuk kelola DB & jalankan `schema.sql` |

### Per-developer (setiap anggota)

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
npm install
cp .env.example .env.local   # isi 2 EXPO_PUBLIC_* (nilai publik, sama untuk semua)
npm start
```

Nilai `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` bersifat **publik** (key publishable), jadi boleh sama untuk semua orang. Yang rahasia (jangan di-commit) hanya `.env.local`.

### Catatan plan Vercel (penting)

Team Vercel saat ini pakai **plan Hobby** yang bersifat *personal* — fitur kolaborasi tim (RBAC, komentar, banyak deployer) tidak tersedia. Artinya:

- **Model sederhana (tetap gratis/Hobby):** hanya owner yang mengelola project Vercel (env, domain, log). Anggota lain cukup `git push` ke `main` (auto-deploy) — tidak perlu akses Vercel. Ini cukup untuk tim yang workflow-nya murni via Git.
- **Model penuh (upgrade ke Pro):** upgrade team Vercel ke Pro, lalu undang 4 anggota. *Viewer seats* gratis (read-only: lihat deploy, log, komentar preview); *deployer seats* $20/bulan per orang. Pro juga membuka RBAC + komentar.

Sampai upgrade, hanya owner yang sebaiknya menambah/mengubah environment variable di Vercel.

### Supabase

- Untuk **memakai** app: semua developer cukup pakai key publik di `.env.local`, tidak perlu login Supabase.
- Untuk **mengelola** (terapkan `supabase/schema.sql`, lihat/sunting data, atur RLS): undang anggota lewat dashboard Supabase (Settings → Access / workspace members). `supabase/schema.sql` adalah satu sumber skema; semua member menerapkan yang sama.

## Scripts

| Perintah | Fungsi |
| --- | --- |
| `npm start` | Start Expo dev server |
| `npm run web` | Start di browser |
| `npm run android` / `npm run ios` | Start di platform native |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | Cek TypeScript (`tsc --noEmit`) |
| `npm run doctor` | Diagnosa dependency & config Expo |
| `npm run build:web` | Export web ke `dist/` |

## Struktur

```text
src/
  app/            # route Expo Router (file = screen, _layout.tsx = navigator)
    index.tsx     # layar CRUD Katalog Kopi Aceh
  lib/
    supabase.ts   # client Supabase + validasi env
supabase/
  schema.sql      # skema tabel, RLS, policy, grant, seed
public/
  _redirects      # fallback SPA untuk Netlify
assets/           # ikon, splash, gambar
app.json          # konfigurasi Expo (web output: single)
vercel.json       # konfigurasi deploy Vercel
netlify.toml      # konfigurasi deploy cadangan Netlify
```

Konfigurasi native diatur di `app.json` (Continuous Native Generation). Jangan edit `ios/` atau `android/` secara manual.

## Deploy

### Vercel (utama)

`vercel.json` menjalankan `npx expo export -p web`, memakai `dist/` sebagai output, dan rewrite semua route ke `/index.html` (SPA). Tambahkan environment variable Supabase yang sama di project Vercel, lalu:

```bash
npx expo export -p web
vercel deploy
```

### Netlify (cadangan)

`netlify.toml` dan `public/_redirects` menyediakan build command, publish directory, dan fallback SPA yang setara. Hubungkan repo ke Netlify dan tambahkan environment variable Supabase yang sama.

## Menambah library native

```bash
npx expo install <package>
```

Setelah menambah library dengan kode native, buat development build ulang (`npx expo run:android`, `npx expo run:ios`, atau `eas build --profile development`) karena Expo Go hanya memuat modul bawaan.
