# Kontrak Bersama

Aturan yang dipakai semua anggota agar hasil gabungan tidak bentrok. Acuan
produk ada di [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md).
Mengubah file ini hanya lewat PR yang disetujui Anggota 1 dan diumumkan di grup.

## 1. Struktur folder (semua di `src/`)
```
src/app/            rute Expo Router
src/app/(admin)/    rute panel admin (Anggota 5)
src/components/ui/  komponen dasar bersama (Anggota 1)
src/components/<fitur>/  komponen khusus fitur (pemilik fitur)
src/services/       akses Supabase, satu berkas per domain
src/stores/         Zustand, satu berkas per domain
src/lib/            supabase.ts, upload.ts, guard.ts, date.ts
src/types/database.ts   tipe tabel, dibuat otomatis dari skema
supabase/demo/      seed data demo (akun + konten contoh)
docs/               SETUP.md, ERD.md, features/, ImprovementBacklog.md
```

## 2. Kepemilikan file
| Anggota | Modul | Memiliki |
| --- | --- | --- |
| 1 | Auth, User, Profile, Role | `src/lib/`, `src/types/`, `src/components/ui/`, `src/app/(auth)/`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/garden*`, `src/app/plant/`, `src/app/settings*`, `src/services/auth.ts`, `src/services/plants.ts`, `src/services/profiles.ts` (bagian profil & privasi), `src/stores/auth.ts` |
| 2 | Community | `src/services/posts.ts`, `src/services/categories.ts`, `src/services/tags.ts`, `src/services/comments.ts`, `src/stores/feed.ts`, `src/app/(tabs)/community*`, `src/app/post/`, `src/components/post/`, `src/components/comment/` |
| 3 | Stories & Questions | `src/services/stories.ts`, `src/services/questions.ts`, `src/services/notifications.ts` (in-app), `src/app/story/`, `src/app/question/`, `src/app/(tabs)/notifications*`, `src/components/story/`, `src/components/question/` |
| 4 | Personal Garden | `src/services/care.ts`, `src/services/journal.ts`, `src/stores/tasks.ts`, `src/app/(tabs)/index.tsx`, `src/app/reminder/`, `src/components/journal/`, `src/components/reminder/` |
| 5 | Encyclopedia & Admin | `supabase/seed.sql`, `supabase/demo/`, `src/services/catalog.ts`, `src/services/admin.ts`, `src/app/(tabs)/encyclopedia*`, `src/app/catalog/`, `src/app/(admin)/`, `src/app/(tabs)/profile*`, `src/app/user/`, `src/app/(tabs)/_layout.tsx` (bagian admin guard — koordinasi dengan Anggota 1) |

**`supabase/schema.sql` dimiliki Anggota 1.** Anggota lain mengajukan perubahan
skema lewat PR yang menyentuh **hanya bagian modulnya** (blok tabel, policy,
grant) dan disetujui Anggota 1.

Butuh perubahan di file milik orang lain? Minta pemiliknya, atau buat PR kecil
yang ditandai dan dikaji pemiliknya.

## 3. Rute
Status: ✅ ada · 🆕 perlu dibuat · 🔧 perlu diubah.

| Rute | Layar | Pemilik | Status |
| --- | --- | --- | --- |
| `/(auth)/login`, `/(auth)/register` | Login, Registrasi | 1 | ✅ |
| `/(auth)/forgot-password` | Lupa kata sandi | 1 | ✅ |
| `/reset-password` | Atur ulang kata sandi (root, tetap terbuka saat sesi pemulihan aktif) | 1 | ✅ |
| `/` (tab Beranda) | Aktivitas: pengingat + linimasa terbaru | 4 (linimasa: 2) | 🔧 |
| `/community` | Feed + tab Cerita/Pertanyaan/Postingan | 2 | 🔧 |
| `/post/new` | Buat posting (banyak foto + kategori) | 2 | 🔧 |
| `/post/[id]/edit` | Ubah posting | 2 | 🆕 |
| `/post/[id]` | Detail posting + komentar + suka | 2 | 🔧 |
| `/story/new` | Buat Plant Story | 3 | 🆕 |
| `/story/[id]` | Detail cerita | 3 | 🆕 |
| `/question/new` | Buat pertanyaan | 3 | 🆕 |
| `/question/[id]` | Detail pertanyaan + jawaban | 3 | 🆕 |
| `/notifications` | Daftar notifikasi in-app | 3 | 🆕 |
| `/garden` | Daftar tanaman (cari, filter status, urutkan) | 1 | 🔧 |
| `/plant/new` (param opsional `catalog_id`) | Form tambah tanaman | 1 | ✅ |
| `/plant/[id]`, `/plant/[id]/edit` | Detail (jurnal: 4) + ubah | 1 | 🔧 |
| `/reminder/new`, `/reminder/[id]` | Atur/ubah pengingat | 4 | 🆕 |
| `/encyclopedia`, `/catalog/[id]` | Daftar dan detail katalog | 5 | ✅ |
| `/profile`, `/user/[id]` | Profil sendiri, profil publik | 5 | ✅ |
| `/settings` | Bio, nama, avatar, privasi, notifikasi | 1 | ✅ |
| `/(admin)` → `/admin`, `/admin/categories`, `/admin/encyclopedia`, `/admin/reports`, `/admin/users` | Panel admin | 5 | 🆕 |

Navigasi antar fitur memakai rute di atas, misalnya `router.push('/post/' + id)`
atau `router.push({ pathname: '/plant/new', params: { catalog_id: id } })`.
Jangan mengimpor layar milik orang lain.

## 4. Fungsi lintas anggota

Pemilik mengisi tanpa mengubah tanda tangan fungsi. Fungsi baru ditandai 🆕.

| Fungsi | Pemilik | Dipanggil oleh |
| --- | --- | --- |
| RPC `create_plant_with_schedules(...)` di `supabase/schema.sql` | 1 | 1 (membuat tanaman + dua jadwal awal dalam satu transaksi) |
| `listReminders(plantId)` / `upsertReminder()` / `deleteReminder()` di `services/care.ts` | 4 | 4, 3 (notifikasi pengingat) |
| `cancelPlantNotifications(userPlantId)` di `services/notifications.ts` | 3 | 1 (saat tanaman dihapus) |
| `syncNotifications()` di `services/notifications.ts` | 3 | 1 (di layout setelah login) |
| `listCatalog(query?)` dan `getCatalogItem(id)` di `services/catalog.ts` | 5 | 1 (`/plant/new` prefill) |
| `listPlantLogs(plantId, limit?)` di `services/care.ts` | 4 | 1 (jurnal tanaman) |
| `uploadImage(bucket, uri): Promise<string>` di `lib/upload.ts` | 1 | 1, 2, 3, 4, 5 |
| `normalizeUsername()` / `usernameError()` di `lib/username.ts` | 1 | 1 (register, profil) |
| `<PostCard post />` di `components/post/` | 2 | 2, 5 (profil publik) |
| `getPost(id)` dan `listPostsByUser(userId, limit?)` di `services/posts.ts` | 2 | 5 (profil publik) |
| `listPlantsByUser(userId)` di `services/plants.ts` | 1 | 5 (profil publik) |
| `<PlantCard plant onPress />` di `components/plant/` | 1 | 1, 5 (profil publik) |
| `<PlantJournal plantId />` di `components/journal/` | 4 | 1 (disematkan di `/plant/[id]`) |
| `signOut()` di `stores/auth.ts` | 1 | 5 (tombol di profil) |
| `requestPasswordReset(email, redirectTo)` / `updatePassword(password)` di `services/auth.ts` | 1 | 1 (`/forgot-password`, `/reset-password`) |
| `getMyRole()` / `<AdminGuard />` di `lib/guard.tsx` | 1 | 5 (panel admin) |
| `is_admin()` / `is_moderator()` / `can_view_profile_content(owner_id)` (SQL) di `supabase/schema.sql` | 1 | RLS semua modul, panel admin, privasi akun |
| `<ContentBadge type />` di `components/ui/` | 1 | 2, 3, 5 (bedakan Posting/Cerita/Pertanyaan/Ensiklopedia) |

## 5. Nilai tetap (harus sama dengan `schema.sql`)
| Kolom | Nilai |
| --- | --- |
| `location_type` | `terang`, `teduh` |
| `username` | 3–20 karakter, `^[a-z0-9_]+$` (selalu huruf kecil) |
| `task_type` | `water`, `fertilize`, `mist`, `repot` (Modul 4 menambah `prune`, `other`) |
| `action_type` (log) | `water`, `fertilize`, `prune`, `repot`, `mist`, `other`, `progress_photo`, `note` |
| `label` (posting lama) | `pamer`, `tanya`, `tips` — digantikan `category_id` |
| `light_requirement` | `rendah`, `sedang`, `terang` |
| `humidity_level` | `rendah`, `sedang`, `tinggi` |
| `post_categories.slug` | `plant_care`, `plant_problem`, `plant_collection`, `gardening_tips`, `plant_propagation`, `success_stories`, `failed_experiments` |
| `plant_stories.outcome_status` | `berhasil`, `gagal`, `berlangsung`, `belum_diketahui` |
| `questions.status` | `belum_dijawab`, `sedang_didiskusikan`, `terjawab`, `ditutup` |
| `user_plants.condition_status` | `sehat`, `butuh_perhatian`, `sedang_dirawat`, `tidak_dimiliki` |
| `profiles.role` | `user`, `moderator`, `admin` |
| `notifications.type` | `post_like`, `comment`, `answer`, `story_interaction`, `care_reminder`, `system` |
| `notifications.reference_type` | `post`, `story`, `question`, `answer`, `care_schedule` |
| `reports.target_type` | `post`, `comment`, `story`, `question`, `answer`, `profile` |
| `reports.status` | `open`, `reviewed`, `resolved`, `dismissed` |

## 6. Aturan kode
- **Klien Supabase:** hanya dari `src/lib/supabase.ts`. Komponen tidak memanggil Supabase; semua lewat `services/`.
- **Service:** fungsi `async`, mengembalikan data langsung, dan melempar `Error` dengan pesan Bahasa Indonesia jika gagal. Layar menangkap error dan menampilkan *error state*.
- **Tipe database:** `src/types/database.ts`, dibuat Anggota 1 dengan `npx supabase gen types typescript --project-id <ID> > src/types/database.ts`. Dibuat ulang setiap skema berubah.
- **Unggah foto:** `uploadImage` menyimpan ke `<user_id>/<timestamp>.jpg` di bucket (`plant-photos`, `avatars`, atau `story-photos`) dan mengembalikan URL publik. Kualitas gambar diatur lewat opsi `quality` pada `expo-image-picker`. Batas ukuran & tipe divalidasi di service.
- **Otorisasi:** ditegakkan RLS, **bukan** hanya menyembunyikan tombol. Panel admin memakai `AdminGuard` di layout, plus RLS `is_admin()`.
- **Penamaan:** komponen `PascalCase.tsx`, service dan store `camelCase.ts`, identifier Inggris, teks UI Indonesia.
- **Notifikasi:** notifikasi lokal dibungkus dengan `Platform.OS !== 'web'`; notifikasi in-app jalan di semua platform dan barisnya dibuat oleh trigger database (klien tidak punya izin insert).
- **Env:** `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local` (tidak di-commit), nama variabel saja di `.env.example`. Setup memakai `npm run setup` agar jalan di Windows juga.
- **Lintas OS:** tim memakai Windows dan Linux/macOS. Jangan menambah perintah shell khusus OS (`cp`, `rm`, `export`, `chmod`) ke `package.json`; buat Node script di `scripts/`. Line ending LF diatur `.gitattributes`, jangan normalisasi manual. Path di kode selalu memakai `/` atau alias `@/…`.
- **CI:** `lint` + `typecheck` + `build-web` di Ubuntu dan `windows-checks` (lint + typecheck) di Windows. Semua wajib hijau sebelum merge.
- **Perubahan skema:** tulis di `supabase/schema.sql` (idempoten, sumber kebenaran) **dan** sebagai file migrasi di `supabase/migrations/YYYYMMDDHHMMSS_nama.sql` untuk database live. Jalankan ke project dengan `npx supabase db push --linked --yes`, lalu verifikasi.

## 7. Status fondasi

Fondasi Hari 1 **sudah terpasang** dan berjalan: `schema.sql` 14 tabel
(8 tabel awal + 6 tabel Modul 0), `src/lib/supabase.ts`, `src/lib/upload.ts`,
`src/types/database.ts`, komponen UI dasar (Button, Input, Card, Avatar,
EmptyState, LoadingView, ErrorView, FloatingTabBar), lima tab, auth store,
`services/auth.ts`, `services/plants.ts`, dan `.env.example`.

Penambahan skema untuk MVP (banyak tabel baru, lihat `PLAN.md` modul 1) wajib
tetap **idempoten** dan tidak menghapus data yang sudah ada.
