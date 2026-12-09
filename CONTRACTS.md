# Kontrak Bersama

Aturan yang dipakai semua anggota agar hasil gabungan tidak bentrok. Mengubah file ini hanya lewat PR yang disetujui Anggota 1 dan diumumkan di grup.

## 1. Struktur folder (semua di `src/`)
```
src/app/            rute Expo Router
src/components/ui/  komponen dasar bersama (Anggota 1)
src/components/<fitur>/  komponen khusus fitur (pemilik fitur)
src/services/       akses Supabase, satu berkas per domain
src/stores/         Zustand, satu berkas per domain
src/lib/            supabase.ts, upload.ts
src/types/database.ts   tipe tabel, dibuat otomatis dari skema
```

## 2. Kepemilikan file
| Anggota | Memiliki |
| --- | --- |
| 1 | `supabase/schema.sql`, `src/lib/`, `src/types/`, `src/components/ui/`, `src/app/(auth)/`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/garden*`, `src/app/plant/`, `src/services/auth.ts`, `src/services/plants.ts`, `src/stores/auth.ts` |
| 2 | `src/services/care.ts`, `src/services/notifications.ts`, `src/stores/tasks.ts`, `src/app/(tabs)/index.tsx` |
| 3 | `src/services/posts.ts`, `src/stores/feed.ts`, `src/app/(tabs)/community*`, `src/app/post/new.tsx`, `src/components/post/` |
| 4 | `supabase/seed.sql`, `src/services/catalog.ts`, `src/app/(tabs)/encyclopedia*`, `src/app/catalog/` |
| 5 | `src/services/comments.ts`, `src/services/journal.ts`, `src/services/profiles.ts`, `src/app/post/[id].tsx`, `src/app/(tabs)/profile*`, `src/app/user/`, `src/components/journal/` |

Butuh perubahan di file milik orang lain? Minta pemiliknya, atau buat PR kecil yang ditandai dan dikaji pemiliknya.

## 3. Rute
| Rute | Layar | Pemilik |
| --- | --- | --- |
| `/(auth)/login`, `/(auth)/register` | Login, Registrasi | 1 |
| `/` (tab Beranda) | Tugas Hari Ini | 2 |
| `/community` | Feed | 3 |
| `/post/new` | Buat posting | 3 |
| `/post/[id]` | Detail posting + komentar | 5 |
| `/garden` | Daftar tanaman | 1 |
| `/plant/new` (param opsional `catalog_id`) | Form tambah tanaman | 1 |
| `/plant/[id]`, `/plant/[id]/edit` | Detail + jurnal, ubah | 1 (jurnal: 5) |
| `/encyclopedia`, `/catalog/[id]` | Daftar dan detail katalog | 4 |
| `/profile`, `/user/[id]` | Profil sendiri, profil publik | 5 |

## 4. Fungsi lintas anggota
Anggota 1 membuat **stub kosong** semua fungsi ini di PR fondasi (Hari 1) agar tidak ada yang menunggu. Pemilik mengisinya kemudian tanpa mengubah tanda tangan fungsi.

| Fungsi | Pemilik | Dipanggil oleh |
| --- | --- | --- |
| `createDefaultSchedules(userPlantId, catalogId \| null)` di `services/care.ts` | 2 | 1 (setelah tanaman dibuat) |
| `cancelPlantNotifications(userPlantId)` di `services/notifications.ts` | 2 | 1 (saat tanaman dihapus) |
| `syncNotifications()` di `services/notifications.ts` | 2 | 1 (di layout setelah login) |
| `listCatalog(query?)` dan `getCatalogItem(id)` di `services/catalog.ts` | 4 | 1 (`/plant/new` prefill), 4 |
| `listPlantLogs(plantId, limit?)` di `services/care.ts` | 2 | 5 (jurnal tanaman) |
| `uploadImage(bucket, uri): Promise<string>` di `lib/upload.ts` | 1 | 1, 3, 5 |
| `<PostCard post />` di `components/post/` | 3 | 3, 5 (profil publik) |
| `getPost(id)` dan `listPostsByUser(userId, limit?)` di `services/posts.ts` | 3 | 5 (detail & profil publik) |
| `listPlantsByUser(userId)` di `services/plants.ts` | 1 | 5 (profil publik) |
| `<PlantCard plant onPress />` di `components/plant/` | 1 | 1, 5 (profil publik) |
| `<PlantJournal plantId />` di `components/journal/` | 5 | 1 (disematkan di `/plant/[id]`) |
| `signOut()` di `stores/auth.ts` | 1 | 5 (tombol di profil) |

Navigasi antar fitur memakai rute di atas, misalnya `router.push('/post/' + id)` atau `router.push({ pathname: '/plant/new', params: { catalog_id: id } })`. Jangan mengimpor layar milik orang lain.

## 5. Nilai tetap (harus sama dengan `schema.sql`)
| Kolom | Nilai |
| --- | --- |
| `location_type` | `terang`, `teduh` |
| `task_type` | `water`, `fertilize`, `mist`, `repot` |
| `action_type` (log) | `water`, `fertilize`, `mist`, `repot`, `progress_photo`, `note` |
| `label` (posting) | `pamer`, `tanya`, `tips` |
| `light_requirement` | `rendah`, `sedang`, `terang` |
| `humidity_level` | `rendah`, `sedang`, `tinggi` |

## 6. Aturan kode
- **Klien Supabase:** hanya dari `src/lib/supabase.ts`. Komponen tidak memanggil Supabase; semua lewat `services/`.
- **Service:** fungsi `async`, mengembalikan data langsung, dan melempar `Error` dengan pesan Bahasa Indonesia jika gagal. Layar menangkap error dan menampilkan *error state*.
- **Tipe database:** `src/types/database.ts`, dibuat Anggota 1 dengan `npx supabase gen types typescript --project-id <ID> > src/types/database.ts`. Dibuat ulang setiap skema berubah.
- **Unggah foto:** `uploadImage` menyimpan ke `<user_id>/<timestamp>.jpg` di bucket (`plant-photos` atau `avatars`) dan mengembalikan URL publik. Kualitas gambar diatur lewat opsi `quality` pada `expo-image-picker`.
- **Penamaan:** komponen `PascalCase.tsx`, service dan store `camelCase.ts`, identifier Inggris, teks UI Indonesia.
- **Notifikasi:** bungkus dengan `Platform.OS !== 'web'`.
- **Env:** `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local` (tidak di-commit), nama variabel saja di `.env.example`. Setup memakai `npm run setup` agar jalan di Windows juga.
- **Lintas OS:** tim memakai Windows dan Linux/macOS. Jangan menambah perintah shell khusus OS (`cp`, `rm`, `export`, `chmod`) ke `package.json`; buat Node script di `scripts/`. Line ending LF diatur `.gitattributes`, jangan normalisasi manual. Path di kode selalu memakai `/` atau alias `@/…`.
- **CI:** `lint` + `typecheck` di Ubuntu dan `windows-checks` (lint + typecheck) di Windows. Semua wajib hijau sebelum merge.

## 6b. Isi PR fondasi Hari 1 (Anggota 1)
`schema.sql` dijalankan di Supabase, `src/lib/supabase.ts`, `src/lib/upload.ts`, `src/types/database.ts`, komponen UI dasar (Button, Input, Card, Avatar, EmptyState, LoadingView, ErrorView), navigasi tab kosong dengan lima tab, auth store, semua stub di bagian 4, `.env.example`, `AGENTS.md`, dan folder `docs/`. Tooling lintas OS (`scripts/setup.mjs`, `.gitattributes`, `.editorconfig`, `.nvmrc`, CI Windows) sudah disiapkan lebih dulu. Anggota lain mulai bekerja setelah PR ini masuk `main`.

**Status:** sudah dibuat. Fondasi juga menambahkan layar `(auth)/login` dan `(auth)/register` yang benar-benar memanggil Supabase Auth, `persistSession: true` di `src/lib/supabase.ts`, `services/auth.ts`, `services/plants.ts`, serta stub rute `/plant/*`, `/post/*`, `/catalog/[id]`, dan `/user/[id]` agar navigasi lintas fitur tidak 404 selama pengembangan. Stub bertanda `STUB FONDASI` boleh diganti isinya, tetapi **jangan ubah nama berkas, URL rute, atau tanda tangan fungsi** yang tercantum di bagian 4.
