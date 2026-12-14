# Seumula Project Overview

## Project Overview
**Seumula** is a React Native + Expo application (SDK 58) for plant enthusiasts to share experiences, ask questions, and document plant care. The tagline is "Grow Together, Share Experiences."

The stack is locked: **Expo + React Native + TypeScript + Expo Router + Supabase** (no Laravel).

---

## Project Structure

```
src/
├── app/              → Expo Router routes ( screens / navigator )
├── components/       → Reusable UI by feature
│   └── ui/           → Shared base components (Button, Input, Card, etc.)
├── lib/              → Shared utilities
│   ├── supabase.ts   → Single Supabase client
│   ├── upload.ts     → Image upload to Storage
│   ├── username.ts   → Username validation/normalization
│   ├── errors.ts     → Error message formatting
│   ├── format.ts     → Date/format helpers
│   └── labels.ts     → Indonesian label mappings
├── services/         → Per-domain API functions (async, throw Error)
│   ├── auth.ts       → Sign up, sign in, sign out
│   ├── posts.ts      → Community posts CRUD, like/comment
│   ├── profiles.ts   → Profile management
│   ├── plants.ts     → User plants (kebun), schedules, logs
│   ├── care.ts       → Care schedules & reminders
│   ├── catalog.ts    → Plant catalog data
│   ├── notifications→ In-app notifications
│   └── journal.ts    → Journal entries
├── stores/           → Zustand state management
│   ├── auth.ts       → Auth state + session handling
│   ├── feed.ts       → Feed/posts state with pagination
│   └── tasks.ts      → Task/reminder state
└── types/            → Database types (generated from Supabase)
```

### Key Config Files
- `supabase/schema.sql` → Single source of truth for DB schema (idempotent)
- `supabase/migrations/` → Incremental migrations for live DB
- `CONTRACTS.md` → Module ownership, function contracts, route map
- `PLAN.md` → Module order (0-6), open defects, contributor timeline
- `SEUMULA_FEATURE_SPECIFICATION.md` → Source of truth for product features
- `package.json` → Expo SDK 58, dependencies, scripts

---

## Data Flow & Architecture

### 1. **Client ➜ Service ➜ Supabase** (never direct Supabase calls from components)
- Components use `useAuthStore` or `useFeedStore` (Zustand stores)
- Stores call `src/services/*.ts` functions
- Services call `supabase` client (`src/lib/supabase.ts`)
- RLS policies in Supabase enforce authorization

### 2. **Service Pattern** (per CONTRACTS.md §6)
- Functions are `async`
- Return data directly (no wrapper objects)
- Throw `Error` with Indonesian messages on failure
- UI catches errors and shows error state

### 3. **Row Level Security (RLS)**
- All tables have RLS enabled
- Policies check `auth.uid()` for ownership
- `anon` role can only read `plant_catalog`
- Authenticated users have full access to their own data

### 4. **Image Upload** (`uploadImage` in `lib/upload.ts`)
- Uploads to `plant-photos` or `avatars` bucket
- Path format: `<user_id>/<timestamp>.<ext>`
- Validates user is authenticated first
- Returns public URL

### 5. **Username Rules** (`lib/username.ts`)
- Pattern: `^[a-z0-9_]{3,20}$`
- Always normalized to lowercase
- Database has constraint + unique index + trigger for normalization

---

## Module Ownership (CONTRACTS.md §2)

| Anggota | Modul | File Utama |
|---------|-------|------------|
| 1 | Auth, User, Profile, Role | `src/lib/`, `src/types/`, `src/components/ui/`, routes auth/tabs, plants/posts/services |
| 2 | Community | `services/posts.ts`, `services/categories.ts`, `services/tags.ts`, `services/comments.ts`, `stores/feed.ts`, routes community/post/ |
| 3 | Stories & Questions | `services/stories.ts`, `services/questions.ts`, `services/notifications.ts`, routes story/question/ |
| 4 | Personal Garden | `services/care.ts`, `services/journal.ts`, `stores/tasks.ts`, routes garden/plant/reminder/ |
| 5 | Encyclopedia & Admin | `supabase/seed.sql`, `services/catalog.ts`, `services/admin.ts`, admin panel routes |

---

## Navigation (Expo Router)

Routes are in `src/app/`. Key routes:

- `/(auth)/login`, `/(auth)/register` - Auth
- `/` - Beranda (tabs: FloatingTabBar)
- `/community` - Feed komunitas
- `/post/new`, `/post/[id]`, `/post/[id]/edit` - Posting
- `/story/new`, `/story/[id]` - Cerita tanaman
- `/question/new`, `/question/[id]` - Tanya pertanyaan
- `/garden` - Kebun pribadi
- `/plant/new`, `/plant/[id]`, `/plant/[id]/edit` - Detail tanaman
- `/reminder/new`, `/reminder/[id]` - Pengingat
- `/encyclopedia`, `/catalog/[id]` - Ensiklopedia
- `/profile`, `/user/[id]` - Profil
- `/settings` - Pengaturan akun
- `/(admin)` - Panel admin

---

## Current Status (from PLAN.md & CONTRACTS.md)

### Modul 0 — Fondasi (Anggota 1) — **In Progress**
- Fix D1-D9 defects
- Skema MVP: `post_images`, `post_categories`, `tags`, `post_tags`, `plant_stories`, `questions`, `answers`, `notifications`, `reports`
- RLS functions: `is_moderator()`, `is_admin()`
- Kolom profiles: `bio`, `display_name`, `is_private`, `role`
- `<ContentBadge />` di `components/ui/`
- Regenerasi `src/types/database.ts`

### Modul 1 — Auth, Profil, Privasi, Peran (Anggota 1) — **Belum Diuji**
- `/forgot-password` & `/reset-password`
- `/settings`: bio, nama tampilan, avatar, toggle akun privat
- RLS `is_private` filtering

### Modul 2 — Community (Anggota 2) — **Belum Diuji**
- Banyak foto per posting (`post_images`)
- `post_categories`, `tags`, `post_tags`
- CRUD posting + ubah
- Filter kategori & tag
- Pencarian kata kunci
- Laporan konten (`reports`)
- `pushNotification` saat like/komentar

### Modul 3 — Stories & Questions (Anggota 3) — **Belum Diuji**
- Skema `plant_stories`, `questions`, `answers`
- `/story/new`, `/story/[id]`, `/question/new`, `/question/[id]`
- Status pertanyaan: `belum_dijawab` → `sedang_didiskusikan` → `terjawab` → `ditutup`
- `/notifications`: daftar, tandai dibaca, hapus
- `pushNotification` untuk answer/like/story_interaction

### Modul 4 — Personal Garden (Anggota 4) — **Belum Diuji**
- Kolom `user_plants`: `condition_status`, `description`, `acquired_at`, `category`
- `/garden`: cari, filter status, urutkan
- `/reminder/new`/`[id]`: pengguna menentukan jenis, tanggal, pengulangan
- Growth Journey: bandingkan foto sebelum/sesudah
- Beranda: pengingat hari ini + linimasa terbaru

### Modul 5 — Encyclopedia & Admin (Anggota 5) — **Belum Diuji**
- Ensiklopedia: filter cepat (aman hewan, hemat air, cahaya rendah)
- `/(admin)`: dashboard, kategori, pengelolaan ensiklopedia, laporan, pengguna
- RLS admin: `is_moderator()`, `is_admin()`

### Modul 6 — Data Demo & QA
- `supabase/demo/`: 3 akun, ≥10 posting, cerita, pertanyaan, tanaman, pengingat
- Uji Expo Go: alur A–E, izin notifikasi, keyboard, rotasi, resolusi

---

## Git Workflow (AGENTS.md)

1. **Tidak pernah commit ke `main`** — branch baru dari `main`
2. **Naming**: `feat/<desc>`, `fix/<desc>`, `chore/<desc>`, `docs/<topic>`
3. **Squash merge & rebase merge DILARANG** — gunakan `git merge --no-ff`
4. **Update fitur**: gabung `main` ke branch fitur (merge), bukan rebase
5. **Hapus branch** setelah PR di merge
6. **Commit kecil** dengan konvensi Conventional Commits

---

## Development Commands

```bash
npm run setup      → Setup environment (Windows-safe)
npm start          → Expo dev server
npm run android    → Android device/simulator
npm run ios        → iOS simulator (macOS only)
npm run web        → Web browser
npm run lint       → ESLint
npm run typecheck  → TypeScript check
npm run check      → lint + typecheck
npm run build:web  → Expo export web
npm run doctor     → Expo doctor diagnose
```

---

## Key Conventions

- **Naming**: PascalCase untuk komponen (`Button.tsx`), camelCase untuk service/store (`posts.ts`, `feed.ts`), identifier Inggris, teks UI Indonesia
- **Path**: Selalu pakai `/` atau alias `@/...`, jangan `\` Windows
- **OS-cross**: Jangan perintah shell `cp`, `rm`, `export` di `package.json` — buat script di `scripts/`
- **Line endings**: LF via `.gitattributes`, jangan normalisasi manual
- **Notifikasi**: Lokal hanya di non-web; in-app di semua platform
- **Validasi**: Klien + constraint/RLS database
- **Error**: Service lempar `Error` dengan pesan Bahasa Indonesia, UI menampilkan error state

---

## Getting Started

1. `git checkout main && git pull origin main`
2. `git checkout -b feat/your-feature-name main`
3. `npm install` then `npm run setup`
4. Isi `.env.local` dengan Supabase credentials (dari maintainer)
5. Jalankan `npm run verify` pastikan hijau
6. `npm start` dan hubungi HP via Expo Go

---

**Saat ini proyek berada di fase Modul 0 (fondasi) yang masih aktif diperbaiki. Anggota 1 adalah penghubung utama untuk perubahan skema dan fondasi. Setiap anggota harus membaca `CONTRACTS.md` sebelum mulai kerja di modul mereka, dan semua perubahan skema harus melalui PR yang reviewed Anggota 1.**