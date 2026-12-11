# Seumula: PRD (ringkasan produk)

**Sumber kebenaran produk adalah [`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md)**
(spesifikasi fitur v2.0, disetujui tim). Dokumen ini hanya ringkasan yang
diringkas dari sana — bila bertentangan, spesifikasi yang menang.

Detail teknis bersama ada di `CONTRACTS.md`, rencana pengerjaan di `PLAN.md`,
skema data di `supabase/schema.sql`, aturan Git di `AGENTS.md`.

## 1. Ringkasan

**Seumula** adalah platform komunitas dan berbagi pengetahuan bagi pemilik
serta penghobi tanaman. Pengguna memamerkan koleksi, bertanya soal tanaman
bermasalah, berbagi tips, mencatat perkembangan, dan diingatkan perawatan.
Tagline: _Grow Together, Share Experiences._

Proyek akhir mata kuliah Konsep Pengembangan Aplikasi dan Web dan Mobile,
dikerjakan 5 orang. Demo utama via **Expo Go**; web di Vercel sebagai pelengkap.

Tiga pilar: **Sharing** (berbagi), **Learning** (belajar), **Growing**
(merawat & mendokumentasikan).

> Sebelumnya tim sempat mempertimbangkan Laravel. **Tidak dipakai.**
> Stack terkunci: Expo + React Native + Supabase (lihat spesifikasi §0).

## 2. Keputusan tetap

| Topik | Keputusan |
| --- | --- |
| Framework | Expo SDK 58 + React Native + TypeScript + Expo Router |
| Backend | Supabase (Postgres, Auth, Storage, RLS) |
| AI | Tidak dipakai di MVP; diagnosis dijawab komunitas |
| Rilis | Demo Expo Go; build APK/TestFlight hanya jika waktu sisa |
| Login | Email/password + reset password. Google OAuth di luar MVP |
| Notifikasi | Lokal HP (pengingat) **dan** in-app di database |
| Reminder | Masuk MVP dan **dapat diatur pengguna** |
| Akun | Publik default + opsi akun privat |
| Peran | `user` / `moderator` / `admin` di `profiles.role`, ditegakkan RLS |
| Bukan sasaran | AI, follow, chat, jual-beli, mode offline (tahap 2/3) |

## 3. Pengguna

- **Sari (pemula):** 2–5 tanaman, sering lupa menyiram. Butuh pengingat dan tempat bertanya.
- **Dika (penghobi):** 15+ tanaman. Suka pamer, mencatat riwayat, membantu pemula.

## 4. Fitur dan pemilik

Prioritas: **MVP** = wajib demo. Detail tiap fitur di bagian §4 spesifikasi.

| Fitur | Prioritas | Modul | Pemilik |
| --- | --- | --- | --- |
| Auth, reset password, profil, privasi, peran | MVP | Auth | Anggota 1 |
| Kebun Saya (CRUD, status kondisi) | MVP | Personal Garden | Anggota 4 |
| Growth Journey + Reminder | MVP | Personal Garden | Anggota 4 |
| Feed, posting, banyak foto, kategori, tag, komentar, suka | MVP | Community | Anggota 2 |
| Plant Stories | MVP | Stories & Questions | Anggota 3 |
| Ask the Community (pertanyaan + jawaban + status) | MVP | Stories & Questions | Anggota 3 |
| Notifikasi in-app | MVP | Stories & Questions | Anggota 3 |
| Ensiklopedia + Admin panel + moderasi | MVP | Encyclopedia & Admin | Anggota 5 |
| Follow, bookmark, feed populer, komentar berjenjang | Tahap 2 | — | — |
| AI, identifikasi foto, tukar tanaman, badge | Tahap 3 | — | — |

## 5. Alur utama

A. **Berbagi** — login → Komunitas → Buat Cerita → isi kondisi/proses/hasil →
tampil di feed → dibaca, disukai, dikomentari.

B. **Bertanya** — buat pertanyaan → `belum_dijawab` → jawaban masuk →
`sedang_didiskusikan` → penulis menandai jawaban membantu → `terjawab`.

C. **Mengelola tanaman** — Kebun → tambah tanaman → detail → catatan
pertumbuhan → atur pengingat sendiri.

D. **Menemukan** — Ensiklopedia → cari → detail spesies → panduan perawatan.

E. **Akun** — Profil → Pengaturan (bio, avatar, privasi) → notifikasi → logout.

## 6. Data (ringkas)

Tabel lama yang tetap: `profiles`, `plant_catalog` (→ ensiklopedia),
`user_plants`, `care_schedules`, `care_logs`, `community_posts`,
`post_comments`, `post_likes`.

Tabel baru MVP: `post_images`, `post_categories`, `tags`, `post_tags`,
`plant_stories`, `questions`, `answers`, `notifications`, `reports`.

Tahap 2: `follows`, `bookmarks`.

Detail kolom, FK, dan RLS **hanya** di `supabase/schema.sql`.

## 7. Navigasi

Lima menu: **Beranda**, **Komunitas**, **Kebun**, **Ensiklopedia**, **Profil**.
Login/registrasi di luar tab. Rute lengkap di `CONTRACTS.md`.

## 8. Definition of Done

Fitur dianggap selesai bila:

- Kriteria penerimaan di spesifikasi §12 terpenuhi saat dicoba di **Expo Go**.
- Ada *loading*, *empty*, dan *error state*.
- Validasi berjalan di klien **dan** constraint/RLS di database.
- `npm run lint` dan `npm run typecheck` bersih.
- `npm run build:web` sukses.
- Tidak ada rahasia di kode.
- PR sudah direview dan digabung ke `main` dengan merge commit.
- `CONTRACTS.md` diperbarui bila ada perubahan kontrak/rute.

## 9. Risiko utama

| Risiko | Mitigasi |
| --- | --- |
| Perubahan arah (Expo → Laravel → balik) memakan waktu | Stack dikunci di spesifikasi §0; perubahan arah wajib lewat PR dokumen |
| Penggabungan bentrok | Ikuti `CONTRACTS.md`; perubahan kontrak lewat PR |
| Notifikasi tidak muncul di Expo Go | Uji sejak awal; layar Tugas Hari Ini jadi cadangan demo |
| Feed kosong saat demo | Seed demo (`supabase/demo/`) disiapkan sebelum latihan demo |
| Skema membengkak sekaligus | Satu PR skema per modul, disertai ERD |
