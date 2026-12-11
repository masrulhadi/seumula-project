# PLAN — Sisa Pekerjaan Seumula sampai Selesai

Dokumen ini berisi rencana penyelesaian proyek: apa yang sudah beres, apa yang
masih tersisa, urutan pengerjaannya, dan siapa/APA yang dibutuhkan untuk tiap
butir. Disusun setelah verifikasi ulang kode dan database live pada
11 Desember 2026 — `docs/ImprovementBacklog.md` hasil audit sebelumnya sudah
sebagian usang (lihat §1).

Sumber kebenaran produk tetap `PRD.md`, teknis di `CONTRACTS.md`, skema di
`supabase/schema.sql`, aturan Git di `AGENTS.md` (mengalahkan
`GIT-WORKFLOW.md` bila berbeda).

---

## 0. Definisi "selesai"

Mengikuti `PRD.md` §9. Proyek dinyatakan selesai bila seluruh butir berikut
terpenuhi:

- [ ] Alur utama `PRD.md` §5 (1–4) berjalan saat dicoba di **Expo Go** di HP.
- [ ] Setiap fitur punya *loading / empty / error state*.
- [ ] `npm run lint` dan `npm run typecheck` bersih.
- [ ] `npm run build:web` sukses (dan di-gate CI, lihat Q5).
- [ ] Tidak ada rahasia di kode.
- [ ] Semua PR sudah di-merge ke `main` dengan merge commit.
- [ ] 15 checklist penerimaan di `docs/features/*.md` dicentang.
- [ ] Nomor `B1`–`B5` dan `Q1`–`Q4` di bawah tertutup.
- [ ] Deploy Vercel terbaru berjalan, demo sudah dilatih.

Selama masih ada butir 🔴 di bawah, proyek **belum** siap demo.

---

## 1. Status saat dokumen ini ditulis

| Aspek | Kondisi |
| --- | --- |
| `main` | `8137dab` (merge PR #19), working tree bersih, tidak ada PR terbuka |
| Fitur inti | Lengkap: auth, Kebun Saya, pengingat, feed, ensiklopedia, komentar, jawaban terbaik, profil publik, jurnal |
| CI | `lint`, `typecheck`, `windows-checks` (tanpa `build:web`) |
| Web | `https://seumula-project.vercel.app` HTTP 200, judul masih `seumula-project` |
| DB live | 8/8 tabel bisa dibaca sebagai `authenticated`; `plant_catalog` **gagal** sebagai `anon` (lihat B1) |
| Perangkat | **Belum pernah** dijalankan di Expo Go (lihat B5) |
| Data demo | Hanya 15 baris katalog; belum ada akun/posting contoh (lihat B2) |
| Google OAuth | Belum ada kode (`signInWithOAuth` = 0 kemunculan) |

### Klaim backlog yang terbukti SUDAH beres

Jangan dikerjakan ulang:

| Backlog | Bukti |
| --- | --- |
| P0-1 (floating nav, bagian kode) | PR #16, `src/components/ui/FloatingTabBar.tsx` |
| P0-3 (padding dobel feed) | `community.tsx:115` + `styles.list` `paddingBottom: 0` |
| P1-1 (filter feed per label — "Could") | `community.tsx:30-34`, chips `Semua/Pamer/Tanya/Tips` |
| Aturan Git + merge commit | PR #18, #19 |

### Klaim backlog yang MASIH terbukti

P0-2 (keyboard tab bar), P0-4, P0-5, P0-6, P0-7, P1-2, P1-3, P1-4, P1-5,
P1-6, P1-7, P1-8, P1-9, P1-10, dan seluruh P2. Detail di bawah.

---

## 2. 🔴 Blokir demo — wajib sebelum latihan demo

### B1. `plant_catalog` tidak bisa dibaca sebelum login

- **Bukti (live, 11 Des 2026):**
  `GET /rest/v1/plant_catalog?select=id&limit=1` dengan anon key → `401`,
  kode `42501`, hint: *Grant the required privileges to the current role with
  `GRANT SELECT ON public.plant_catalog TO anon`*.
- **Akar masalah:** `supabase/schema.sql:248` hanya
  `grant select on public.plant_catalog to authenticated;`, sedangkan policy
  `catalog_select` menargetkan role `anon`. Jadi Ensiklopedia tidak bisa
  dibuka pengunjung yang belum login.
- **Perbaikan:**
  1. Tambah `grant select on public.plant_catalog to anon;` di
     `supabase/schema.sql` (dekat baris 246–254).
  2. Jadikan migrasi tersendiri di `supabase/migrations/` agar project live
     yang sudah ada ikut terperbarui.
  3. Jalankan di project live (`supabase db push` atau SQL Editor).
  4. Verifikasi ulang dengan anon key sampai `200`.
- **Ukuran:** S (1 baris + 1 file migrasi).
- **Branch:** `fix/grant-catalog-anon`.

### B2. Data demo belum ada

- **Fakta:** `supabase/seed.sql` hanya 15 baris `plant_catalog` (idempoten).
  Belum ada akun contoh, posting, komentar, suka, atau tanaman contoh.
- **Risiko:** feed dan profil publik kosong saat demo (`PRD.md` §10 sudah
  menyebut ini sebagai risiko utama).
- **Perbaikan:**
  - Pisahkan fixture di `supabase/demo/` (bukan di `seed.sql`) agar seed
    produksi tetap bersih.
  - Isi minimal: 3 akun demo (mis. Sari, Dika, + 1), 10–15 posting campuran
    `pamer`/`tanya`/`tips`, komentar, satu posting dengan jawaban terbaik,
    beberapa suka, dan tanaman + jadwal per akun.
  - Script harus **repeatable** (idempoten / bisa di-reset).
  - **Jangan commit kredensial.** Akun demo dikelola tim via admin Supabase
    atau script lokal yang membaca `.env`.
- **Ukuran:** M.

### B3. `createPlant` tidak atomik (backlog P0-4)

- **Fakta:** `src/services/plants.ts:106` — insert `user_plants` lalu panggil
  `createDefaultSchedules` tanpa transaksi.
- **Risiko:** jadwal gagal → tanaman sudah tersimpan tapi form bilang gagal →
  retry membuat tanaman ganda.
- **Perbaikan:** RPC Postgres `create_plant_with_schedules` yang melakukan
  insert tanaman + jadwal dalam satu transaksi, dengan validasi pemilik
  (`auth.uid()`). Service memanggil RPC itu, `createDefaultSchedules` tetap
  dipakai untuk alur lain jika ada.
- **Ukuran:** M (SQL + service + type).

### B4. Jawaban terbaik bisa menunjuk komentar posting lain (P0-5)

- **Fakta:** `src/services/comments.ts:119` (`markBestAnswer`) meng-update
  `best_comment_id` tanpa memastikan komentar tersebut milik `postId` yang
  sama. FK di `supabase/schema.sql:96-100` hanya merujuk id komentar.
- **Perbaikan:**
  1. Cek di service: `select post_id from post_comments where id = ...` lalu
     bandingkan sebelum update (jaring pertama, pesan jelas).
  2. Constraint/trigger DB yang menolak `best_comment_id` yang bukan milik
     posting tersebut (jaring kedua, tahan API langsung).
- **Ukuran:** M (SQL + service).

### B5. Uji di Expo Go belum pernah dilakukan

- **Fakta:** `PRD.md` §9 menetapkan DoD = "kriteria penerimaan terpenuhi saat
  dicoba di Expo Go". Ke-15 checklist di `docs/features/*.md` masih `[ ]`.
  Audit sebelumnya juga mencatat "Perangkat / Expo Go: belum dijalankan".
- **Yang harus diuji di HP minimal:**
  1. Daftar → konfirmasi email → masuk → tambah tanaman pertama → jadwal
     otomatis muncul.
  2. Izin notifikasi: diterima *dan* ditolak (tidak boleh error).
  3. Keyboard: form Profil tidak tertutup tab bar (P0-2) — pastikan
     `FloatingTabBar` benar-benar merespons `tabBarHideOnKeyboard`, atau
     tambahkan penanganan eksplisit.
  4. Unggah foto (kamera/galeri) via `expo-image-picker`.
  5. Feed: gulir ke bawah memuat halaman berikutnya.
  6. Posting `Tanya` → komentar dari akun lain → tandai Jawaban Terbaik.
  7. Hapus tanaman → jadwal & notifikasi ikut hilang.
  8. Rotasi layar, ukuran kecil (mis. 320×568), dan state kosong/loading/error.
- **Keluaran:** centang 15 checklist di `docs/features/*.md` lewat PR `docs/`.
- **Ukuran:** M (waktu, bukan kode).

---

## 3. 🟠 Kualitas sebelum rilis

### Q1. Username case-sensitive & pola tidak seragam (P0-6)

- `supabase/schema.sql:17`: `username text not null unique` (case-sensitive)
  → `Sari` dan `sari` bisa berdampingan.
- Register: `src/app/(auth)/register.tsx:10` pola huruf kecil/angka/`_`.
  Profil: `src/app/(tabs)/profile.tsx:27` mengizinkan huruf besar dan titik.
- **Perbaikan:** cek data duplikat dulu, tambah unique index
  `lower(username)`, lalu satukan satu validator (pola + pesan) dipakai di
  register dan profil. Perbarui `CONTRACTS.md` bila aturan berubah.
- **Ukuran:** M.

### Q2. `post/new` menelan error daftar tanaman (P1-1)

- `src/app/post/new.tsx` — `catch` kosong saat `listMyPlants` gagal; layar
  menampilkan "Belum ada tanaman" padahal data gagal dimuat.
- **Perbaikan:** simpan state `error`, tampilkan pesan + tombol coba lagi, dan
  tetap izinkan posting tanpa tanaman setelah error diakui.
- **Ukuran:** S.

### Q3. `updateProfile` bisa gagal setelah DB sukses (P1-8)

- `src/services/profiles.ts` memanggil `supabase.auth.updateUser` tanpa
  try/catch. Jika langkah itu gagal, fungsi melempar padahal profil sudah
  tersimpan.
- **Perbaikan:** jadikan sinkronisasi metadata auth *best-effort* (tangkap
  error, jangan gagalkan seluruh operasi), pastikan layar membaca dari DB
  sebagai sumber kebenaran.
- **Ukuran:** S.

### Q4. Janji notifikasi tanpa cek izin (P1-9)

- `src/app/(tabs)/index.tsx:84` menampilkan "Pengingat lokal dijadwalkan pukul
  08.00..." tanpa mengecek izin/status.
- **Perbaikan:** tampilkan status izin aktual, atau ubah kalimat menjadi
  "pengingat diatur saat aplikasi dibuka". Jendela 7 hari & batas 60 tetap
  keputusan yang diakui (`services/notifications.ts`).
- **Ukuran:** S.

### Q5. CI belum menjalankan `build:web` (P1-2)

- `.github/workflows/ci.yml` hanya `lint`, `typecheck`, `windows-checks`.
- **Perbaikan:** tambah job `build:web` di Ubuntu, jalan pada `pull_request`
  dan push `main`. Bisa digabung dengan `check` agar hemat waktu.
- **Ukuran:** S.

### Q6. Identitas aplikasi & judul web belum final (P1-3)

- `app.json`: `name`/`slug` = `seumula-project`, belum ada
  `android.package` / `ios.bundleIdentifier`.
- Web: `<title>seumula-project</title>` (dicek live).
- **Perbaikan:** tetapkan package/bundle ID sebelum EAS build/release, lalu set
  judul/deskripsi web yang ber-brand. Cek `web.name` / `web.shortName` yang
  didukung SDK terpasang (lihat `https://docs.expo.dev/versions/v<SDK>.0.0/`).
- **Ukuran:** S.

### Q7. Onboarding belum ada (P1-10)

- `PRD.md` §5 alur 1: daftar → tambah tanaman pertama → jadwal otomatis →
  izin notifikasi. Setelah login langsung masuk tab, tanpa panduan.
- **Perbaikan minimal:** panduan sekali jalan (modal) di layar Beranda untuk
  pengguna tanpa tanaman, atau nyatakan eksplisit bahwa demo langsung ke tab.
  Jangan menambah fitur besar.
- **Ukuran:** M.

### Q8. Validasi teks di database tipis (P1-7)

- `community_posts.content` dan `post_comments.content` hanya `not null`
  (`schema.sql:77`, `:89`); batas panjang hanya di service/UI.
- **Perbaikan:** tambah `CHECK (length(btrim(content)) BETWEEN 1 AND n)` dan
  batas setara untuk `notes`. Cek data existing dulu.
- **Ukuran:** S.

### Q9. Profil publik membatasi 20 posting tanpa pagination (P1-5)

- `listPostsByUser` di `src/services/posts.ts` default `limit = 20`, dipanggil
  tanpa limit di `/user/[id]`. Label jumlah bisa menyesatkan.
- **Perbaikan:** pagination/"Lihat semua", atau terima batas 20 secara
  eksplisit dan sesuaikan label.
- **Ukuran:** M.

### Q10. Logika tanggal & notifikasi terduplikasi (P1-4)

- Parsing `YYYY-MM-DD`, jam 08.00, dan hitung selisih hari tersebar di
  `src/services/care.ts` dan `src/services/notifications.ts`.
- **Perbaikan:** ekstrak helper ke `src/lib/date` (parse date-only, tambah hari,
  selisih kalender, pukul 08.00 lokal) dan pakai di keduanya. Pertahankan
  perilaku existing; uji sebelum/sesudah.
- **Ukuran:** M.

---

## 4. 🟡 P2 — cleanup, dokumentasi, perbaikan kecil (bisa satu PR)

Judul PR yang disarankan: `chore/cleanup-backlog-p2`.

- [ ] **Dead code:** `FeaturePlaceholder` dan `RouteStub` — terverifikasi nol
      pemakaian selain definisi & export di `src/components/ui/index.ts`.
      Hapus atau pakai dengan sengaja.
- [ ] **Parameter `query` di `listCatalog`** tidak dipakai layar — pakai atau
      hapus.
- [ ] **Tautan dokumentasi:** `PRD.md:3` menunjuk `features/...`, file ada di
      `docs/features/`. Perbaiki.
- [ ] **A11y label:** `Input` menampilkan label sebagai `Text` tanpa
      menghubungkan ke `TextInput`. Tambah `accessibilityLabel` atau
      `nativeID` + `labelledby`, lalu uji screen reader.
- [ ] **Storage orphans:** mengganti/menghapus foto tidak menghapus objek lama.
      Pertimbangkan hapus *best-effort* setelah DB sukses.
- [ ] **`CareScheduleEditor.tsx:203`** menyarankan "Hapus lalu tambahkan ulang"
      padahal tidak ada UI hapus/tambah jadwal. Ubah kalimat atau tambahkan
      pengelolaan jadwal.
- [ ] **`src/lib/upload.ts:22`:** komentar di baris yang sama dengan fungsi —
      pindahkan ke baris sendiri.

---

## 5. ⚪ Opsional / perlu keputusan terbuka

### K1. RLS `user_plants` terlalu terbuka (P1-6 + backlog §7)

- `schema.sql:173-176`: policy `plants_select` `using (true)` untuk semua user
  authenticated — setiap user login bisa membaca seluruh baris via API.
- **Perlu keputusan produk:** profil publik memang mengekspos semua tanaman,
  atau hanya yang aman dipublikkan? Jika semua → dokumentasikan; jika tidak →
  sempitkan policy atau pakai view khusus profil publik.
- **Status:** menunggu jawaban pemilik produk.

### K2. Google OAuth

- Belum ada kode. Sesuai `PRD.md` §2: hanya jika semua fitur lain selesai.
- **Status:** ditunda sampai 🟠 selesai.

### K3. EAS build / APK

- `PRD.md` §2: "Demo Expo Go. Build APK/TestFlight hanya jika waktu sisa".
- Butuh Q6 (bundle ID) selesai lebih dulu.
- **Status:** opsional.

### K4. Kebijakan approval PR

- Saat ini `main` mewajibkan 1 approval, tetapi pemilik adalah satu-satunya
  reviewer sehingga tidak bisa menyetujui PR sendiri → merge memakai
  `--admin`.
- **Pilihan:** turunkan `required_approving_review_count` ke 0, atau anggap
  `--admin` sebagai kebijakan resmi tim. Perlu keputusan.
- **Status:** menunggu jawaban.

### K5. Token Supabase yang pernah tersalin di chat

- Token akses Supabase (`sbp_...`) sempat ditempel di percakapan. Belum
  dikonfirmasi dicabut.
- **Tindakan:** cabut di <https://supabase.com/dashboard/account/tokens> dan
  buat token baru bila masih dibutuhkan. **Jangan**, simpan token di repo.

---

## 6. Urutan kerja & ukuran

| Urut | Item | Ukuran | Branch | Bergantung pada |
| --- | --- | --- | --- | --- |
| 1 | B1 grant `plant_catalog` | S | `fix/grant-catalog-anon` | izin user |
| 2 | B3 + B4 + Q8 (integritas DB) | M | `fix/integritas-data-kebun-komentar` | 1 |
| 3 | B2 data demo | M | `chore/seed-demo` | 2 |
| 4 | B5 uji Expo Go + centang checklist | M | `docs/checklist-penerimaan` | 3 |
| 5 | Q2 + Q3 + Q4 (perbaikan layar) | S | `fix/error-state-profil-notifikasi` | — |
| 6 | Q1 validator username | M | `fix/username-konsisten` | 2 |
| 7 | Q5 CI build web | S | `ci/build-web` | — |
| 8 | Q6 identitas app & web | S | `chore/identitas-aplikasi` | — |
| 9 | Q7 onboarding | M | `feat/onboarding-singkat` | 4 |
| 10 | Q9 pagination profil publik | M | `feat/pagination-profil` | — |
| 11 | Q10 helper tanggal | M | `chore/helper-tanggal` | 4 |
| 12 | §4 semua P2 | S | `chore/cleanup-backlog-p2` | — |
| 13 | K1 keputusan RLS → implementasi | S/M | `fix/rls-user-plants` | jawaban produk |
| 14 | Deploy Vercel + latihan demo | S | — | 1–12 |

Setiap langkah: buat branch dari `main` terbaru, commit kecil dengan
Conventional Commits, PR, merge dengan **merge commit** (`--no-ff`), hapus
branch head. Bila `main` berubah di tengah jalan, `git merge main` ke dalam
branch sendiri (bukan rebase). Re-run `npm run check` setelah resolve konflik.

---

## 7. Risiko yang perlu dijaga

| Risiko | Mitigasi |
| --- | --- |
| Demo kosong karena tidak ada data | B2 sebelum latihan demo |
| Ensiklopedia gagal sebelum login | B1, verifikasi anon 200 |
| Notifikasi tidak muncul di Expo Go | Uji B5 lebih awal; layar "Tugas Hari Ini" tetap jadi cadangan demo |
| Tab bar tertutup keyboard di HP | Uji B5 poin 3; tambah penanganan eksplisit bila perlu |
| Migrasi SQL merusak data live | Uji migrasi di lokal/DB cabang, cek duplikat sebelum unique index |
| Perubahan tidak teruji di perangkat | PR tidak ditutup hanya karena CI hijau; B5 wajib |

---

## 8. Perubahan dokumen

| Tanggal | Perubahan |
| --- | --- |
| 2026-12-11 | Dibuat dari verifikasi ulang kode + database live; `docs/ImprovementBacklog.md` ditandai sebagian usang |
