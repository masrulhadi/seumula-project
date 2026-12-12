# PLAN — Rencana Pengerjaan Seumula sampai MVP selesai

Dokumen ini adalah rencana eksekusi. Acuan **apa** yang dibangun ada di
[`SEUMULA_FEATURE_SPECIFICATION.md`](./SEUMULA_FEATURE_SPECIFICATION.md); di
sini dijelaskan **urutannya, siapanya, dan cara mengujinya**.

Versi: 2.0 · 11 Desember 2026 · menggantikan rencana v1 (Expo-only).

---

## 0. Dasar keputusan

- Stack terkunci: **Expo + React Native + Supabase** (spesifikasi §0). Laravel
  tidak dipakai.
- MVP mengikuti **spesifikasi §6 apa adanya, termasuk admin panel**.
- Tambahan MVP: reminder yang bisa diatur, notifikasi in-app, reset password,
  akun privat.
- Di luar MVP: Google OAuth, follow, bookmark, feed populer, komentar berjenjang,
  Knowledge Search semantik, seluruh Tahap 3.

---

## 1. Status repositori saat ini

| Aspek | Kondisi |
| --- | --- |
| `main` | `d8cf0cb` (PR #20 merge), working tree bersih |
| Tabel | 8 tabel lama: `profiles`, `plant_catalog`, `user_plants`, `care_schedules`, `care_logs`, `community_posts`, `post_comments`, `post_likes` |
| Kode | Auth, Kebun, Pengingat (jadwal tetap), Feed (filter label), Ensiklopedia, Komentar, Jawaban terbaik, Profil, Jurnal, floating tab bar |
| Skema MVP belum ada | `post_images`, `post_categories`, `tags`, `post_tags`, `plant_stories`, `questions`, `answers`, `notifications`, `reports` |
| Kolom baru belum ada | `profiles.bio/display_name/is_private/role`, `user_plants.condition_status/description/acquired_at` |
| CI | `lint`, `typecheck`, `windows-checks` (tanpa `build:web`) |
| Perangkat | Belum pernah diuji di Expo Go |
| Data demo | 30 baris katalog dengan profil spesies |

### 1.1 Defect yang harus ditutup sebelum fitur baru

Ditemukan lewat verifikasi langsung ke database live dan kode.

| ID | Masalah | Bukti | Ukuran | Status |
| --- | --- | --- | --- | --- |
| D1 | `plant_catalog` tidak bisa dibaca role `anon` (401) | `schema.sql` hanya `grant select ... to authenticated`, policy `catalog_select` juga hanya untuk `authenticated` | S | ✅ 12 Des: grant + policy `catalog_select_anon`, migrasi `20261212000000_grant_catalog_anon.sql` sudah dijalankan di project live (anon → 200) |
| D2 | `createPlant` tidak atomik (tanaman bisa tersimpan tanpa jadwal) | `src/services/plants.ts` insert lalu `createDefaultSchedules` tanpa transaksi | M | ✅ 12 Des: RPC `create_plant_with_schedules` membuat tanaman + jadwal dalam satu transaksi |
| D3 | `best_comment_id` bisa menunjuk komentar posting lain | `src/services/comments.ts` + FK di `schema.sql` | M | ✅ 12 Des: trigger `posts_validate_best_comment` + pesan error jelas |
| D4 | Username case-sensitive; pola berbeda antara register & profil | `schema.sql`, `register.tsx`, `profile.tsx` | M | ✅ 12 Des: indeks unik `lower(username)`, CHECK `^[a-z0-9_]{3,20}$`, trigger normalisasi, validator disatukan |
| D5 | CI tidak menjalankan `build:web` | `.github/workflows/ci.yml` | S | ✅ 12 Des: job `build-web` ditambahkan |
| D6 | Judul web & identitas aplikasi masih slug | `app.json`, `<title>` Vercel | S | ✅ 12 Des: nama `Seumula`, scheme `seumula` |
| D7 | `post/new` menelan error daftar tanaman | `src/app/post/new.tsx` | S | ✅ 12 Des: state error + tombol "Coba lagi" |
| D8 | `updateProfile` bisa gagal setelah DB sukses | `src/services/profiles.ts` | S | ✅ 12 Des: sinkronisasi metadata auth best-effort |
| D9 | Janji "dijadwalkan 08.00" tanpa cek izin | `src/app/(tabs)/index.tsx` | S | ✅ 12 Des: teks mengikuti status izin nyata |

D1–D9 sudah ditutup (D7–D9 bersama PR terpisah sebelumnya). Sisa pekerjaan
Modul 0 adalah skema inti di bawah.

---

## 2. Urutan modul

Aturan umum: satu modul = satu atau beberapa branch, tiap PR < 400 baris,
review sebelum lanjut. Modul berikutnya boleh dimulai setelah tabel modul ini
masuk `main`, tidak perlu menunggu UI selesai.

### Modul 0 — Fondasi skema & gate (Anggota 1)

- [x] Fix D1 (grant anon), D2 (RPC `create_plant_with_schedules`), D3
      (constraint/trigger `best_comment_id` sesuai `post_id`).
- [x] Fix D4 (unique index `lower(username)` + satu validator bersama).
- [x] Fix D5 (job `build:web` di CI) & D6 (identitas app/web).
- [x] Skema inti: `post_images`, `post_categories` (+ 7 kategori awal),
      `tags`, `post_tags`, `notifications`, `reports`.
- [x] Fungsi RLS `is_moderator()`, `is_admin()` + policy panel admin.
- [x] Kolom `profiles`: `bio`, `display_name`, `is_private`, `role`.
- [x] `src/lib/guard.tsx` (`getMyRole`, `<AdminGuard />`).
- [x] `<ContentBadge />` di `components/ui/`.
- [x] Regenerasi `src/types/database.ts`.
- [x] `docs/ERD.md`.

**Uji:** migrasi dijalankan di project live; anon read `plant_catalog` → 200;
anon/user tidak bisa menulis tabel baru; `npm run verify` hijau di Windows.

### Modul 1 — Auth, Profil, Privasi, Peran (Anggota 1)

- [x] `/forgot-password` dan `/reset-password` (Supabase `resetPasswordForEmail`
      + deep link `seumula://`, flow implicit; token/kode dari email ditukar
      menjadi sesi pemulihan). **Wajib diisi di Supabase Dashboard:
      Redirect URL** (`seumula://reset-password` dan URL web
      `/reset-password`).
- [x] `/settings`: bio, nama tampilan, avatar, toggle **akun privat**.
- [x] RLS membaca `is_private`: tanaman, posting, dan foto posting akun privat
      tidak dikembalikan ke pengguna lain (helper
      `can_view_profile_content(owner_id)`); moderator/admin tetap bisa
      meninjau.
- [x] Perbarui D8 (metadata auth best-effort).

**Uji:** email reset sampai atur ulang; gambar profil tersimpan; akun privat
tidak terlihat di `/user/[id]` akun lain.

### Modul 2 — Community (Anggota 2)

- [ ] Skema foto: `post_images`; ubah `services/posts.ts` ke satu posting →
      banyak foto (perhatikan migrasi data lama `image_url`).
- [ ] `post_categories` dipakai di feed, filter, form.
- [ ] CRUD lengkap: **ubah posting** (`/post/[id]/edit`).
- [ ] Tag: `tags`, `post_tags`, input hashtag di form, filter tag.
- [ ] Pencarian kata kunci feed.
- [ ] "Salin tautan" (clipboard) pada detail posting.
- [ ] Laporan konten: tombol di detail → `reports` (target `post`).
- [ ] `pushNotification` dipanggil saat like/komentar.

**Uji:** buat posting 3 foto → tampil carousel → ubah → hapus; filter kategori &
tag; akun lain tidak bisa mengubah posting orang.

### Modul 3 — Stories & Questions & Notifikasi (Anggota 3)

- [ ] Skema `plant_stories`, `questions`, `answers`.
- [ ] `/story/new` dan `/story/[id]` (judul, tanaman, kondisi, proses, hasil,
      status hasil, foto, tag, suka, komentar).
- [ ] `/question/new` dan `/question/[id]` (judul, deskripsi, tanaman,
      kategori, foto, jawaban, tanda "membantu" → `best_answer_id`).
- [ ] Transisi status pertanyaan otomatis: `belum_dijawab` →
      `sedang_didiskusikan` → `terjawab` → `ditutup`.
- [ ] `/notifications`: daftar, tandai dibaca, hapus, badge jumlah belum dibaca.
- [ ] Laporan konten untuk story/question/answer.

**Uji:** status berubah sesuai aturan; `best_answer_id` ditolak bila bukan milik
pertanyaan tersebut; notifikasi muncul untuk penjawab saat jawabannya ditandai.

### Modul 4 — Personal Garden, Growth Journey, Reminder (Anggota 4)

- [ ] Kolom `user_plants`: `condition_status`, `description`, `acquired_at`,
      `category`.
- [ ] `/garden`: cari, filter status, urutkan.
- [ ] `/reminder/new` & `/reminder/[id]`: pilih jenis (`water`, `fertilize`,
      `prune`, `repot`, `mist`, `other`), tanggal mulai, pengulangan — **user
      menentukan sendiri**, termasuk menghapus. Hapus kalimat "hapus lalu
      tambahkan ulang".
- [ ] Growth Journey: bandingkan foto sebelum/sesudah; bagikan log ke komunitas.
- [ ] Beranda: pengingat hari ini + linimasa terbaru (`<PostCard>` dari modul 2).
- [ ] Tutup D9 (status izin notifikasi dinamis).

**Uji:** pengingat buatan pengguna memicu notifikasi lokal di HP; menghapus
tanaman menghapus jadwal & notifikasi.

### Modul 5 — Ensiklopedia & Admin (Anggota 5)

- [x] Kolom `plant_catalog`: `family`, `origin`, `description`, `soil_mix`,
      `propagation`, `common_issues`.
- [x] Ensiklopedia: filter cepat (aman hewan, hemat air, cahaya rendah) dan
      penanda "Referensi" pada detail.
- [x] Seed data spesies diperluas menjadi 30, **tanpa mengarang klaim medis**.
- [ ] `/(admin)`: dashboard ringkasan, kategori, pengelolaan ensiklopedia,
      laporan, pengguna (ubah peran).
- [ ] RLS admin diperketat: hapus/sembunyikan konten oleh moderator/admin.

**Uji:** akun `user` tidak bisa membuka `/admin`; `moderator` bisa menindak
laporan; `admin` bisa mengelola kategori.

### Modul 6 — Data demo, QA perangkat, rilis

- [ ] `supabase/demo/`: 3 akun, ≥10 posting, cerita, pertanyaan + jawaban,
      tanaman + pengingat. Idempoten, **tanpa kredensial di repo**.
- [ ] Uji Expo Go: alur A–E, izin notifikasi (terima & tolak), keyboard tidak
      tertutup tab bar, rotasi, 320×568, state kosong/loading/error.
- [ ] Centang seluruh §12 spesifikasi; perbarui `docs/features/*.md`.
- [ ] Deploy ulang Vercel.
- [ ] Hapus `docs/ImprovementBacklog.md` yang sudah digantikan `PLAN.md`, atau
      tandai arsip.

---

## 3. Pengerjaan paralel

| Minggu | Anggota 1 | Anggota 2 | Anggota 3 | Anggota 4 | Anggota 5 |
| --- | --- | --- | --- | --- | --- |
| 1 | Modul 0 | tunggu skema → siapkan UI | tunggu skema → wireframe | tunggu skema | tambah seed katalog |
| 2 | Modul 1 | Modul 2 | Modul 3 | Modul 4 | Modul 5 |
| 3 | bantu QA | Modul 6 (demo) | QA | Modul 6 (demo) | Modul 6 (admin demo) |

Modul 0 adalah **penghambat** — usahakan selesai dalam 2 hari kerja dan
di-merge sebelum anggota lain menulis kode yang menyentuh tabel baru. Jika
belum, anggota lain boleh menyiapkan UI dengan data mock.

---

## 4. Risiko

| Risiko | Mitigasi |
| --- | --- |
| Skema membengkak sekaligus | Modul 0 hanya tabel fondasi; tabel story/question menyusul di modulnya |
| Migrasi merusak data live | Semua `idempotent`, backup sebelum migrasi, uji di lokal |
| Perubahan data foto tunggal → banyak foto | Migrasi `image_url` ke baris `post_images`, lalu kolom lama tetap dipertahankan sementara |
| Akun privat butuh Follow yang baru tahap 2 | Konten privat **disembunyikan**, bukan dibatasi ke follower |
| Notifikasi in-app spam | Batasi satu notifikasi per aksi per penerima; hapus saat konten dihapus (FK cascade) |
| Waktu habis | Urutan modul 0 → 2 → 3 → 1 → 4 → 5 → 6; admin boleh minimal bila terpaksa, tapi **tidak dipotong tanpa kesepakatan** |

---

## 5. Perubahan dokumen

| Tanggal | Perubahan |
| --- | --- |
| 2026-12-11 | v1: rencana Expo-only (D1–D9, Q1–Q10) |
| 2026-12-11 | v2: menyelaraskan dengan spesifikasi fitur v2.0; Laravel dibatalkan; modul 0–6 |
