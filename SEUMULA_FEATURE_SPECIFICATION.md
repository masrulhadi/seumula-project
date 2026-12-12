# SEUMULA — Spesifikasi Fitur Produk (acuan utama)

> **Dokumen ini adalah sumber kebenaran produk.** Bila ada dokumen lain yang
> bertentangan, dokumen ini yang menang.
>
> Versi: 2.0 · Status: **disetujui tim** · Tanggal: 11 Desember 2026
>
> Berasal dari `SEUMULA_FEATURE_SPECIFICATION.md` v1.0 (draft tim), lalu
> **disesuaikan dengan keputusan tim**: tetap Expo + React Native + Supabase,
> hanya *fitur* yang diambil. Bagian Laravel/Blade/MySQL dari draft tidak
> dipakai dan sudah dipetakan ke padanan teknis kita (§11).

---

## 0. Keputusan yang sudah dikunci

| No | Pertanyaan | Keputusan tim |
| --- | --- | --- |
| 0.1 | Framework | **Expo SDK 58 + React Native + TypeScript**, Expo Router. Laravel **tidak** dipakai. |
| 0.2 | Database & backend | **Supabase** (Postgres, Auth, Storage, RLS) di project yang sama (`sttccgcwkrkfgothpygo`). Tidak ada MySQL. |
| 0.3 | Repo | Repo ini (`masrulhadi/seumula-project`). Tidak ada repo baru. |
| 0.4 | Prioritas | **§6 (MVP) apa adanya**, termasuk admin panel. |
| 0.5 | Plant Stories & Questions | **Tabel terpisah** (`plant_stories`, `questions`, `answers`). |
| 0.6 | Foto & komentar | **Banyak foto** per konten (`post_images`), **komentar satu tingkat** (tanpa balasan berjenjang). |
| 0.7 | Akun & peran | **Publik secara default** + opsi **akun privat** (§4.1). Peran disimpan di kolom `profiles.role` (`user`/`moderator`/`admin`). |
| 0.8 | Care Reminder | **Masuk MVP** (bukan Tahap 2). |
| 0.9 | Notifikasi | **Notifikasi in-app masuk MVP** (tabel `notifications` + layar). Notifikasi lokal HP tetap ada. |
| 0.10 | Reset password | **Masuk MVP**. |
| 0.11 | Akun privat | **Masuk MVP** sebagai toggle di Pengaturan. |
| 0.12 | Google OAuth, Follow, Bookmark, Knowledge Search semantik, seluruh Tahap 3 | **Di luar MVP.** Boleh dikerjakan setelah §6 selesai bila waktu tersisa. |

Catatan tentang alasan 0.1–0.3: draft v1.0 keliru memilih bahasa/framework.
Tim memutuskan tetap di stack yang sudah berjalan. Semua "validasi di server",
"middleware/policy/gate", "hashing password Laravel" dari draft **dipetakan**
ke padanan Supabase di §11.

---

## 1. Ringkasan Produk

**Seumula** adalah platform komunitas dan berbagi pengetahuan bagi pemilik
serta penghobi tanaman. Pengguna membagikan pengalaman merawat tanaman,
bertanya dan membantu anggota lain, mendokumentasikan perkembangan tanaman,
mengelola koleksi pribadi, serta menemukan informasi perawatan tanaman.

Seumula bukan sekadar aplikasi pengingat penyiraman atau media sosial umum.
Nilainya adalah **pengetahuan yang tumbuh dari pengalaman komunitas** dan
disusun agar dapat ditemukan serta digunakan kembali oleh anggota lain.

**Tagline:** _Grow Together, Share Experiences._

### Tiga pilar

1. **Sharing** — berbagi pengalaman, cerita, pertanyaan, foto, dan tips.
2. **Learning** — belajar dari pengalaman anggota lain dan ensiklopedia.
3. **Growing** — merawat koleksi pribadi dan mendokumentasikan pertumbuhannya.

### Prinsip produk

- Pengalaman nyata pengguna adalah inti konten.
- Konten komunitas harus mudah ditemukan kembali, bukan tenggelam di linimasa.
- Informasi ensiklopedia dibedakan dari opini/pengalaman pengguna.
- Pengingat perawatan **dapat disesuaikan pemilik**; tidak ada jadwal universal.
- **Tidak ada tombol/menu dekoratif.** Setiap elemen UI harus punya fungsi nyata
  atau diberi penanda "belum tersedia".

---

## 2. Tujuan dan Sasaran Pengguna

### Tujuan

- Ruang bagi penghobi tanaman untuk berbagi pengalaman.
- Membantu pengguna mendapat jawaban atas masalah perawatan.
- Membantu mengelola koleksi tanaman.
- Menyimpan dokumentasi perkembangan dan riwayat perawatan.
- Menyediakan referensi dasar jenis dan perawatan tanaman.

### Sasaran pengguna

- Pemula yang baru merawat tanaman.
- Penghobi yang ingin berbagi dan belajar.
- Pemilik koleksi yang butuh pencatatan.
- Anggota komunitas yang bertanya, menjawab, dan berdiskusi.

### Persona uji

- **Sari (pemula):** 2–5 tanaman, sering lupa menyiram, butuh pengingat & tempat bertanya.
- **Dika (penghobi):** 15+ tanaman, suka pamer, mencatat riwayat, membantu pemula.

---

## 3. Navigasi Utama

Lima menu, konfigurasi di `src/app/(tabs)/_layout.tsx` (floating tab bar,
`src/components/ui/FloatingTabBar.tsx`).

| Menu | Fungsi utama | Rute |
| --- | --- | --- |
| **Beranda** | Pusat aktivitas: linimasa terbaru, ringkasan pengingat, akses cepat | `/` |
| **Komunitas** | Postingan, cerita, pertanyaan, pencarian, filter | `/community` |
| **Kebun** | Koleksi pribadi + Growth Journey | `/garden` |
| **Ensiklopedia** | Katalog spesies dan panduan perawatan | `/encyclopedia` |
| **Profil** | Identitas, konten, pengaturan, notifikasi | `/profile` |

### 3.1 Beranda

- Ringkasan pengingat perawatan (menunggu hari ini, mendatang).
- Linimasa postingan terbaru komunitas (gabungan posting, cerita, pertanyaan).
- Topik/kategori yang sedang ramai.
- Akses cepat: buat posting, buat cerita, ajukan pertanyaan.
- Catatan: **jangan** menyebut "rekomendasi personal" sampai ada logika nyata.

### 3.2 Komunitas

- Feed dengan pilihan urutan **Terbaru** (wajib) dan **Populer** (tahap 2).
- Tab/segmen: **Semua · Cerita · Pertanyaan · Postingan**.
- Filter kategori dan tag.
- Pencarian kata kunci konten.
- Detail posting/cerita/pertanyaan, komentar, suka, simpan.

### 3.3 Kebun

- Daftar tanaman milik pengguna (cari, filter status, urutkan).
- Tambah/ubah/hapus tanaman.
- Detail tanaman: data, status kondisi, Growth Journey, pengingat.
- Riwayat perawatan.

### 3.4 Ensiklopedia

- Katalog spesies, pencarian, filter kategori.
- Detail spesies: cahaya, air, media tanam, propagasi, panduan, masalah/hama.
- Penanda visual "Referensi/Ensiklopedia" yang berbeda dari konten komunitas.
- Dikelola admin/editor.

### 3.5 Profil

- Foto profil, nama, username, bio.
- Jumlah pengikut/mengikuti **hanya jika fitur Follow dikerjakan** (tahap 2).
  Selama belum, **jangan** tampilkan angka.
- Daftar postingan dan cerita pengguna.
- Koleksi tanaman yang dipilih untuk ditampilkan.
- Pengaturan akun, privasi, preferensi notifikasi, logout.
- Tautan ke daftar notifikasi.

---

## 4. Spesifikasi Fitur

Status memakai: ✅ sudah ada di aplikasi · 🟡 ada sebagian · ❌ belum ada.
Kolom "Catatan" adalah kondisi repo saat dokumen ini ditulis dan harus
diperbarui seiring pengerjaan.

### 4.1 Autentikasi dan Akun Pengguna

- Registrasi akun (`/register`).
- Login dan logout (`/login`).
- **Lupa/reset password** (`/forgot-password`, `/reset-password`). ❌
- Melihat dan mengubah profil (`/profile`).
- Unggah/ganti foto profil (bucket `avatars`).
- Mengubah username, **nama tampilan**, dan **bio**.
- **Akun privat**: toggle di Pengaturan. Akun publik (default) terlihat semua
  pengguna login; akun privat hanya memperlihatkan profil publik & konten
  kepada pengikutnya. Karena Follow baru tahap 2, konten akun privat
  **disembunyikan** dari pengguna lain sampai fitur Follow tersedia.
- Onboarding minat/tingkat pengalaman: **opsional**, boleh dilewati.

Aturan:
- Halaman privat (Kebun, Pengaturan, Notifikasi) hanya untuk pengguna login.
- Validasi input di sisi klien **dan** constraint/RLS di database.
- Password ditangani Supabase Auth (bcrypt); kita tidak menyimpan password.

**Keputusan data baru:** `profiles.bio text`, `profiles.display_name text`,
`profiles.is_private boolean not null default false`, `profiles.role text`.

### 4.2 Feed dan Penemuan Konten

- Feed postingan komunitas. ✅ (label `pamer/tanya/tips`)
- Urutan terbaru. ✅
- Urutan populer. ❌ (tahap 2, perlu definisi metrik)
- Rekomendasi cerita/diskusi. ❌ (tahap 2)
- Topik populer. ❌ (tahap 2)
- Pencarian konten. ❌
- Filter kategori & tag. 🟡 (baru label)

Catatan: untuk MVP, **feed terbaru + filter kategori** cukup.

### 4.3 Postingan Komunitas

- Membuat postingan. ✅
- **Mengubah** postingan milik sendiri. ❌
- Menghapus postingan milik sendiri. ✅
- **Mengunggah banyak foto** (tabel `post_images`). 🟡 (sekarang 1 foto)
- Caption. ✅
- **Kategori** (menggantikan/melengkapi label bebas). 🟡
- **Tag/hashtag** (`tags`, `post_tags`). ❌
- Menyukai postingan, bisa dibatalkan (toggle). ✅
- Komentar. ✅
- Balasan komentar: **tahap 2** (komentar MVP satu tingkat).
- Menyimpan/bookmark: **tahap 2**.
- Membagikan tautan postingan. ❌ (MVP: tombol "Salin tautan" yang benar-benar
  menyalin ke clipboard).
- **Melaporkan konten** (`reports`). ❌

Kategori awal: `plant_care`, `plant_problem`, `plant_collection`,
`gardening_tips`, `plant_propagation`, `success_stories`, `failed_experiments`.

Aturan: hanya pemilik (kecuali moderator/admin) yang boleh ubah/hapus; validasi
tipe & ukuran file foto; like toggle.

### 4.4 Plant Stories — Cerita Pengalaman Tanaman

Format konten terstruktur. ❌ (belum ada)

Data: judul, tanaman terkait, kategori cerita, foto, masalah/kondisi awal,
proses, solusi/tindakan, hasil akhir, tag, status hasil
(`berhasil`, `gagal`, `berlangsung`, `belum_diketahui`).

Interaksi: suka, komentar, simpan (tahap 2), tandai bermanfaat (opsional),
arsipkan cerita milik sendiri.

### 4.5 Ask the Community — Tanya Komunitas

🟡 Saat ini pertanyaan hanya posting berlabel `tanya` + jawaban terbaik.
Di MVP menjadi entitas sendiri.

- Membuat pertanyaan (judul + deskripsi). ❌
- Foto pendukung (banyak). ❌
- Hubungkan dengan tanaman milik pengguna. ❌
- Kategori. ❌
- Jawaban (`answers`). 🟡 (sekarang komentar biasa)
- Balasan jawaban: opsional/tahap 2.
- Menyukai jawaban. ❌
- Menandai jawaban paling membantu. 🟡 (sekarang `best_comment_id`)
- Status pertanyaan: `belum_dijawab`, `sedang_didiskusikan`, `terjawab`, `ditutup`.
- Filter pertanyaan berdasarkan tanaman, kategori, status. ❌

Aturan: pembuat pertanyaan boleh menandai jawaban; jawaban terbaik harus milik
pertanyaan itu (constraint DB).

### 4.6 Kebun Pribadi / Personal Garden

Data tanaman: nama panggilan ✅, spesies ✅, foto ✅, kategori 🟡,
tanggal mulai dimiliki ❌, lokasi penempatan ✅, deskripsi/catatan ❌,
**status kondisi** ❌.

Status kondisi: `sehat`, `butuh_perhatian`, `sedang_dirawat`, `tidak_dimiliki`.

Fitur: tambah ✅, detail ✅, ubah ✅, hapus ✅, cari/filter/urutkan ❌,
catatan & riwayat 🟡.

Aturan: kebun **privat secara default**; hanya pemilik yang mengelola; pengguna
dapat memilih membagikan cerita/perkembangan ke komunitas.

### 4.7 Growth Journey — Dokumentasi Pertumbuhan

- Tanaman terkait, tanggal dokumentasi, foto perkembangan, catatan, kondisi. 🟡
  (`care_logs` dengan `progress_photo` / `note`)
- Tambah catatan perkembangan. ✅
- Lihat kronologis. ✅
- **Bandingkan foto sebelum/sesudah**. ❌
- **Bagikan catatan ke komunitas**. ❌

### 4.8 Ensiklopedia Tanaman

Data: nama umum ✅, nama ilmiah ✅, famili ✅, asal ✅, deskripsi ✅,
kebutuhan cahaya ✅, kebutuhan air ✅, media tanam ✅, propagasi ✅,
panduan perawatan ✅, masalah/hama umum ✅.

Fitur: katalog ✅, cari ✅, filter kategori ✅ (aman hewan, hemat air,
cahaya rendah), detail ✅, panduan ✅.

Aturan: data dikelola admin/editor; bedakan visual dari konten komunitas;
jangan tampilkan klaim sebagai fakta pasti tanpa sumber.

### 4.9 Care Reminder — Pengingat Perawatan

Jenis aktivitas: penyiraman ✅, pemupukan ✅, pemangkasan ❌, repotting ✅,
pembersihan daun ❌ (`mist`), lainnya ❌.

- Membuat pengingat. 🟡 (otomatis dari katalog)
- Hubungkan pengingat dengan tanaman. ✅
- **Tentukan tanggal dan pengulangan sendiri**. ❌ (sekarang interval tetap)
- **Ubah atau hapus pengingat**. ❌
- Tandai tugas selesai. ✅
- Lihat riwayat tugas. ✅

Aturan penting: jadwal **harus bisa disesuaikan pengguna**; pengingat adalah
alat bantu, bukan diagnosis otomatis.

### 4.10 Notifikasi (in-app sesuai keputusan 0.9)

Data: tabel `notifications` (penerima, jenis, rujukan konten, pembaca).

Jenis: postingan disukai, komentar baru, jawaban atas pertanyaan, cerita
mendapat interaksi, pengingat perawatan, informasi sistem. (Follow-berkaitan baru
setelah tahap 2.)

- Daftar notifikasi (layar `/notifications`). ❌
- Menandai sudah dibaca (satu & semua). ❌
- Menghapus notifikasi. ❌
- Preferensi notifikasi (tahap 2). ❌

Notifikasi lokal HP (`expo-notifications`) **tetap berjalan** untuk pengingat
perawatan; notifikasi in-app adalah tambahan di database.

### 4.11 Profil dan Pengaturan

- Lihat profil sendiri dan orang lain. ✅
- Lihat postingan + cerita pengguna. 🟡
- Jumlah pengikut/mengikuti. ❌ (ikuti tahap 2)
- Ikuti/berhenti mengikuti. ❌ (tahap 2)
- Atur bio & foto profil. 🟡
- **Atur privasi (akun privat)**. ❌
- Preferensi notifikasi. ❌ (tahap 2)
- Logout. ✅

### 4.12 Admin dan Moderasi

- Dashboard ringkasan. ❌
- Mengelola pengguna (lihat, ubah peran, nonaktifkan). ❌
- Mengelola postingan/komentar (hapus, sembunyikan). ❌
- Mengelola cerita & pertanyaan. ❌
- Mengelola kategori & tag. ❌
- Mengelola ensiklopedia. ❌
- Laporan konten (`reports`) & tindak lanjut. ❌
- Statistik dasar. ❌

Peran: **user**, **moderator**, **admin** di `profiles.role`.

Aturan: hak akses **wajib** dicek di backend (RLS policy `is_moderator()` /
`is_admin()` di Postgres), bukan hanya menyembunyikan tombol di UI.

---

## 5. Fitur di Luar MVP

### 5.1 Tahap 2 — setelah MVP stabil

- Balasan komentar berjenjang.
- Bookmark/simpan konten.
- Follow pengguna (membuka nama pengikut di profil).
- Feed populer (definisikan metrik dulu).
- Pencarian pengetahuan lintas tipe konten (kata kunci dulu).
- Preferensi notifikasi.
- Grup komunitas/koleksi tersimpan.

### 5.2 Tahap 3 — lanjutan

AI, identifikasi tanaman dari foto, identifikasi penyakit, tukar tanaman,
penemuan berbasis lokasi, kontributor ahli, sistem rekomendasi, badge &
tantangan komunitas.

### 5.3 Di luar cakupan (tidak direncanakan)

Google OAuth, chat pribadi, jual-beli, mode offline penuh.

**Catatan ruang lingkup:** jangan mengorbankan stabilitas fitur inti demi
mengejar fitur lanjutan.

---

## 6. Prioritas Pengembangan — MVP

12 butir ini **wajib** sebelum demo. Urutan pengerjaan mengikuti tabel.

| # | Fitur | Kondisi sekarang | Modul |
| --- | --- | --- | --- |
| 1 | Registrasi, login, logout | ✅ | Auth |
| 2 | Profil dasar (bio, nama, avatar, **privasi**) | 🟡 | Auth |
| 3 | Feed komunitas (terbaru, pencarian, filter) | 🟡 | Community |
| 4 | CRUD postingan (+ **ubah**) | 🟡 | Community |
| 5 | Unggah foto postingan (banyak foto) | 🟡 | Community |
| 6 | Like dan komentar | ✅ | Community |
| 7 | Kategori postingan | 🟡 | Community |
| 8 | Plant Stories versi dasar | ❌ | Stories & Questions |
| 9 | Ask the Community dasar (pertanyaan + jawaban) | 🟡 | Stories & Questions |
| 10 | Kebun pribadi dasar (CRUD + status kondisi) | 🟡 | Garden |
| 11 | Ensiklopedia dasar (daftar + detail spesies) | ✅ | Encyclopedia |
| 12 | Admin dasar (kategori/ensiklopedia + moderasi) | ❌ | Encyclopedia & Admin |

Tambahan yang ikut MVP karena keputusan 0.8–0.11:
**Care Reminder yang bisa diatur pengguna**, **notifikasi in-app**, dan
**reset password**.

---

## 7. Gambaran Entitas dan Relasi Database

Rancangan konseptual; skema final di `supabase/schema.sql` (idempoten).

| Entitas | Status di repo | Kegunaan |
| --- | --- | --- |
| `profiles` | ✅ (perlu kolom baru) | Akun + profil + peran + privasi |
| `post_categories` | ❌ | Kategori posting/cerita/pertanyaan |
| `posts` | ✅ (`community_posts`) | Postingan komunitas |
| `post_images` | ❌ | Banyak foto per konten |
| `likes` | ✅ (`post_likes`) | Suka konten |
| `comments` | ✅ (`post_comments`) | Komentar posting |
| `follows` | ❌ (tahap 2) | Relasi mengikuti |
| `bookmarks` | ❌ (tahap 2) | Konten tersimpan |
| `plant_stories` | ❌ | Cerita terstruktur |
| `questions` | ❌ | Pertanyaan komunitas |
| `answers` | ❌ | Jawaban pertanyaan |
| `plants` | ✅ (`user_plants`) | Koleksi tanaman |
| `plant_species` | ✅ (`plant_catalog`) | Referensi ensiklopedia |
| `growth_logs` | ✅ (`care_logs`) | Dokumentasi perkembangan |
| `care_reminders` | ✅ (`care_schedules`) | Jadwal pengingat |
| `care_logs` | ✅ | Riwayat aktivitas |
| `notifications` | ❌ | Notifikasi in-app |
| `reports` | ❌ | Laporan konten/akun |
| `tags`, `post_tags` | ❌ | Pengelompokan |

### Relasi inti

- `profiles` 1—* `posts`, `plant_stories`, `questions`, `plants`, `comments`,
  `answers`, `likes`.
- `posts`/`plant_stories`/`questions` 1—* `post_images` (polimorfik via
  `owner_type` + `owner_id`, atau kolom FK terpisah — **diputuskan di PR skema**).
- `questions` 1—* `answers`; `questions.best_answer_id` hanya boleh menunjuk
  jawaban milik pertanyaan yang sama.
- `plants` 1—* `care_reminders`, `care_logs`, `growth_logs` (log).
- `plant_species` 1—* `plants` (opsional).
- Semua konten 1—* `likes`, `comments`; `reports` merujuk konten mana pun.

### Catatan desain

- Tentukan FK, `on delete`, indeks pencarian sebelum migration.
- **Soft delete** untuk konten yang perlu audit (`deleted_at`).
- Buat ERD sebelum menulis skema final; simpan di `docs/ERD.md`.
- Jangan membuat semua tabel sekaligus sebelum alur disepakati.

---

## 8. Pembagian Tugas dan Integrasi

Pemilik modul ada di `CONTRACTS.md` §2. Ringkasnya:

| Anggota | Modul | Isi |
| --- | --- | --- |
| 1 | Auth, User, Profile, Role | Auth, reset password, profil, privasi, peran, `lib/`, `components/ui/` |
| 2 | Community | Postingan, banyak foto, kategori, tag, like, komentar, pencarian |
| 3 | Stories & Questions | Plant Stories, pertanyaan, jawaban, status, notifikasi in-app |
| 4 | Personal Garden | CRUD tanaman, status kondisi, Growth Journey, reminder yang bisa diatur |
| 5 | Encyclopedia & Admin | Data spesies, katalog, admin panel, moderasi, laporan, integrasi |

Aturan kolaborasi:
- Satu repo, satu `main` dilindungi, semua lewat PR.
- Sepakati nama tabel/kolom/rute/direktori sebelum implementasi (`CONTRACTS.md`).
- Jangan ubah struktur tabel milik modul lain tanpa koordinasi.
- Setiap modul wajib punya validasi (service + constraint) dan otorisasi (RLS).
- Setiap anggota wajib menguji alur modulnya, minimal di web + Expo Go.
- Integrasi bertahap; jangan menunggu semua modul selesai.
- Siapkan seed dummy yang konsisten (`supabase/seed.sql` + `supabase/demo/`).

---

## 9. Alur Pengguna Utama

### Alur A — Berbagi pengalaman (Plant Story)

1. Login.
2. Buka Komunitas → pilih **Buat Cerita**.
3. Isi judul, tanaman, kondisi/masalah, proses, hasil, foto.
4. Sistem validasi (server + klien) dan menyimpan.
5. Cerita tampil di feed/daftar cerita dengan penanda visual berbeda.
6. Anggota lain membaca, menyukai, berkomentar.

### Alur B — Bertanya kepada komunitas

1. Login.
2. Buat pertanyaan.
3. Isi judul, deskripsi, kategori, foto, tanaman (opsional).
4. Status awal `belum_dijawab`.
5. Anggota lain mengirim jawaban (status → `sedang_didiskusikan`).
6. Pembuat menandai jawaban membantu.
7. Status → `terjawab` dan notifikasi ke penjawab.

### Alur C — Mengelola tanaman pribadi

1. Buka Kebun.
2. Tambah tanaman (manual atau dari Ensiklopedia).
3. Sistem menyimpan sebagai milik pengguna.
4. Buka detail tanaman.
5. Tambah catatan/dokumentasi pertumbuhan.
6. **Atur pengingat** (jenis, tanggal, pengulangan) sendiri.

### Alur D — Menemukan informasi

1. Buka Ensiklopedia.
2. Cari nama tanaman.
3. Lihat hasil.
4. Buka detail spesies.
5. Baca informasi dan panduan perawatan.

### Alur E — Mengelola akun

1. Buka Profil → Pengaturan.
2. Ubah bio/nama/avatar, atau jadikan akun privat.
3. Buka daftar notifikasi, tandai dibaca/hapus.
4. Logout.

---

## 10. Prinsip UI/UX

- Rapi, responsif, mudah dipahami; desktop dan mobile.
- Lima menu navigasi utama dengan status aktif yang jelas.
- Navigasi **tidak boleh menutupi** konten/tombol bawah; sediakan ruang
  safe-area (lihat `useFloatingTabBarSpace`).
- Area sentuh nyaman di perangkat mobile.
- Form punya label, validasi, dan pesan kesalahan jelas.
- Selalu ada loading, empty, success, error state.
- Bedakan visual: **Postingan**, **Plant Story**, **Pertanyaan**, dan
  **Ensiklopedia**.
- Tidak menampilkan tombol tanpa fungsi, kecuali diberi penanda "belum tersedia".
- Dilarang mengklaim rekomendasi personal/AI yang belum ada.

---

## 11. Persyaratan Teknis (padanan Supabase)

| Persyaratan draft (Laravel) | Padanan kita |
| --- | --- |
| MVC | Layar (`src/app`) → store (`src/stores`) → service (`src/services`) → Supabase |
| Validasi server | Constraint CHECK, trigger, fungsi RPC di Postgres + validasi service |
| Middleware/policy/gate | RLS policy + fungsi `is_moderator()`, `is_admin()`; helper role di service |
| Hashing password Laravel | Supabase Auth (bcrypt, `auth.users`) |
| Upload tervalidasi | Validasi `expo-image-picker` + batas ukuran/tipe + bucket policy |
| Migrasi | `supabase/schema.sql` idempoten + `supabase/migrations/` untuk perubahan inkremental |

### Persyaratan fungsional minimum

- Login/logout berfungsi.
- CRUD inti berjalan dan tersimpan.
- Relasi antar tabel benar.
- Pengguna tidak dapat mengakses/mengubah data privat pengguna lain.
- Validasi berjalan (klien + DB).
- Upload gambar divalidasi.
- Peran dan hak akses diterapkan (RLS).
- Navigasi dan tombol utama menjalankan aksi nyata.

### Nonfungsional

- Responsif desktop & mobile.
- Kode mudah dipahami dan dirawat.
- Tidak ada error tak tertangani ke pengguna.
- Data tidak hilang saat reload.
- Query efisien untuk skala proyek (indeks pada kolom relasi/pencarian).
- README berisi instruksi instalasi dan menjalankan.

---

## 12. Kriteria Penerimaan MVP

- [ ] Registrasi, login, logout berfungsi.
- [ ] Reset password berfungsi (kirim email → atur ulang).
- [ ] Lihat dan ubah profil dasar (bio, nama, avatar).
- [ ] Toggle **akun privat** berfungsi: konten tidak terlihat pengguna lain.
- [ ] CRUD postingan milik sendiri (termasuk **ubah**).
- [ ] Unggah **banyak foto** postingan.
- [ ] Suka dan komentar (satu tingkat).
- [ ] Postingan punya kategori.
- [ ] Plant Story dapat dibuat, dilihat, disukai, dikomentari.
- [ ] Pertanyaan dapat dibuat; anggota lain menjawab; status berubah.
- [ ] Kebun: tambah, lihat, ubah, hapus tanaman + status kondisi.
- [ ] Pengingat dapat diatur pengguna (jenis, tanggal, pengulangan) dan dihapus.
- [ ] Ensiklopedia: daftar dan detail spesies.
- [ ] Notifikasi in-app: daftar, tandai dibaca, hapus.
- [ ] Admin: mengelola kategori & ensiklopedia; moderasi (laporan, hapus konten).
- [ ] Hak akses mencegah pengguna mengubah data pengguna lain.
- [ ] Tampilan dapat digunakan di desktop dan mobile.
- [ ] ERD, README, dan data demo tersedia.
- [ ] `npm run verify` hijau dan dicoba di Expo Go.

---

## 13. Panduan Khusus untuk AI Agent

1. **Periksa proyek dulu.** Baca `src/app`, `src/services`, `supabase/schema.sql`,
   `CONTRACTS.md`, dan dokumen ini sebelum mengubah apa pun.
2. **Jangan anggap proyek kosong.** Pertahankan yang sudah benar (sekitar 60%
   fondasi sudah ada).
3. **Ikuti arsitektur yang ada.** Layar → store → service → Supabase; RLS untuk
   otorisasi; typed routes Expo Router.
4. **Jangan buat fitur palsu.** Setiap tombol/form/menu harus punya aksi nyata.
5. **Jaga konsistensi database.** Periksa `schema.sql` sebelum tabel/kolom baru;
   semua perubahan lewat PR idempoten.
6. **Hindari duplikasi.** Pakai ulang `components/ui`, `lib/`, dan service yang ada.
7. **Keamanan.** RLS, validasi, bucket policy, dan sanitasi teks.
8. **Bertahap.** Satu modul per PR; uji sebelum lanjut.
9. **Jangan ubah modul anggota lain sepihak.** Jelaskan dampak dan minta
   persetujuan (`CONTRACTS.md`).
10. **Dependensi baru butuh alasan** (manfaat + konsekuensi) di deskripsi PR.
11. **Sediakan hasil yang bisa diuji.** Langkah menjalankan skema, seed, dan uji.
12. **Dokumentasikan perubahan.** Perbarui README/dokumen modul.

### Format laporan setiap pekerjaan

- **Tujuan:** apa yang dikerjakan.
- **File berubah:** dibuat/diubah.
- **Implementasi:** ringkasan cara kerja.
- **Database:** skema, RLS, seeder yang berubah.
- **Pengujian:** langkah dan hasil.
- **Catatan:** batasan, asumsi, lanjutan.

### Batasan Agent

- Jangan mengimplementasikan seluruh fitur sekaligus.
- Jangan menghapus data/file tanpa alasan dan persetujuan.
- Jangan mengganti framework/arsitektur utama tanpa persetujuan (Expo + Supabase
  sudah dikunci, lihat §0).
- Jangan mengarang isi ensiklopedia sebagai fakta terverifikasi.
- Jangan menganggap fitur di luar §6 sebagai kebutuhan MVP.
- Jika requirement bertentangan, jelaskan konflik dan ajukan satu pertanyaan
  klarifikasi sebelum perubahan besar.

---

## 14. Catatan Penutup

Fokus utama Seumula: **pengguna berbagi pengalaman tentang tanaman, anggota
lain belajar darinya, dan pengetahuan itu dapat ditemukan kembali.**

Kebun, Growth Journey, Ensiklopedia, dan Reminder mendukung pengalaman utama
tersebut. Untuk praktikum, utamakan fitur inti yang stabil, saling terhubung,
punya data nyata di database, dan bisa didemonstrasikan awal sampai akhir.

Perubahan ruang lingkup harus disepakati tim, lalu **dicatat di dokumen ini**
dan disebarkan ke `PRD.md`, `CONTRACTS.md`, dan `PLAN.md` dalam PR yang sama.
