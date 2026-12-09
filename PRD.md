# Seumula: PRD (sumber kebenaran produk)

Detail teknis bersama ada di `CONTRACTS.md`, detail tiap fitur di `features/`, aturan Git di `GIT-WORKFLOW.md`. Skema data ada di `supabase/schema.sql`.

## 1. Ringkasan
**Seumula** adalah media sosial khusus tanaman hias rumahan. Pengguna memamerkan koleksi, bertanya soal tanaman yang bermasalah, berbagi tips, dan diingatkan jadwal perawatan. Proyek akhir mata kuliah Konsep Pengembangan Aplikasi dan Web. Dikerjakan 5 orang dalam **kurang dari 1 minggu**. Demo utama via **Expo Go**; versi web di Vercel hanya tautan tambahan.

Tiga pilar: **Kebun Saya** (koleksi + pengingat), **Komunitas** (feed, komentar, suka), **Ensiklopedia** (katalog tanaman).

## 2. Keputusan tetap
| Topik | Keputusan |
| --- | --- |
| AI | Tidak dipakai. Diagnosa dijawab komunitas lewat posting berlabel **Tanya** dan **Jawaban Terbaik** |
| Rilis | Demo Expo Go. Build APK/TestFlight hanya jika waktu sisa |
| Login | Email/password. Google OAuth hanya jika semua fitur lain selesai |
| Notifikasi | Lokal (`expo-notifications`), hanya di perangkat, tidak di web |
| Bukan sasaran | AI, follow, chat pribadi, laporan konten, jual-beli, mode offline |

## 3. Pengguna
- **Sari (pemula):** 2–5 tanaman, sering lupa menyiram. Butuh pengingat dan tempat bertanya.
- **Dika (penghobi):** 15+ tanaman. Suka pamer, mencatat riwayat, membantu pemula.

## 4. Fitur dan prioritas
Urutan pengerjaan mengikuti tabel dari atas ke bawah. *Must* wajib ada saat demo; *Should* dikerjakan jika *Must* beres; *Could* hanya jika sempat.

| Fitur | Prioritas | Pemilik | File |
| --- | --- | --- | --- |
| Login/registrasi, Kebun Saya (CRUD) | Must | Anggota 1 | `features/01-auth-garden.md` |
| Pengingat + Tugas Hari Ini + notifikasi | Must | Anggota 2 | `features/02-care-reminders.md` |
| Feed: buat posting, daftar, hapus | Must | Anggota 3 | `features/03-community-feed.md` |
| Ensiklopedia: cari + detail | Must | Anggota 4 | `features/04-encyclopedia.md` |
| Komentar | Must | Anggota 5 | `features/05-comments-profile-journal.md` |
| Suka, Jawaban Terbaik, tautan tanaman di posting | Should | Anggota 3 dan 5 | file fitur masing-masing |
| Profil publik, jurnal tanaman, "Tambah ke Kebun" dari katalog | Should | Anggota 5 dan 4 | file fitur masing-masing |
| Filter feed menurut label, login Google | Could | Anggota 3 dan 1 | file fitur masing-masing |

## 5. Alur utama
1. **Onboarding:** daftar → tambah tanaman pertama (manual atau dari ensiklopedia) → jadwal otomatis → izin notifikasi.
2. **Harian:** notifikasi 08.00 → "Tugas Hari Ini" → *Selesai* → log tercatat, jadwal berikutnya dihitung.
3. **Tanaman bermasalah:** posting berlabel Tanya + foto → komunitas menjawab → penulis menandai Jawaban Terbaik.
4. **Berbagi:** posting Pamer atau Tips → suka dan komentar.

## 6. Data (ringkas)
Satu pengguna punya banyak tanaman; satu tanaman punya banyak jadwal dan log; satu posting punya banyak komentar dan suka. Delapan tabel: `profiles`, `plant_catalog`, `user_plants`, `care_schedules`, `care_logs`, `community_posts`, `post_comments`, `post_likes`. Detail kolom dan aturan akses (RLS) hanya di `supabase/schema.sql`.

## 7. Navigasi
| Tab | Isi |
| --- | --- |
| Beranda | Tugas Hari Ini |
| Komunitas | Feed, buat posting, detail posting + komentar |
| Kebun | Daftar tanaman, detail + jurnal |
| Ensiklopedia | Cari dan detail katalog |
| Profil | Profil sendiri, profil publik pengguna lain |

Login/registrasi berada di luar tab. Daftar rute lengkap ada di `CONTRACTS.md`.

## 8. Rencana 7 hari
| Hari | Target |
| --- | --- |
| 1 | Fondasi (PR Anggota 1): skema, auth, navigasi, komponen UI, unggah foto, tipe database, stub lintas anggota, dokumen ini. Digabung ke `main` |
| 2–4 | Fitur *Must* masing-masing, dengan data nyata Supabase |
| 5 | Fitur *Should*; alur utama 1–4 tersambung |
| 6 | Integrasi, perbaikan bug, *empty/error state*, data demo (akun dan posting contoh). **Tidak ada fitur baru** |
| 7 | Uji di perangkat nyata, latihan demo, deploy Vercel. Laporan/slide dikerjakan setelah demo siap |

Jika waktu mepet di Hari 5: buang *Should* dari bawah ke atas. *Must* tidak boleh dikorbankan.

## 9. Definition of Done
Fitur selesai bila: kriteria penerimaan terpenuhi saat dicoba di Expo Go, ada *loading/empty/error state*, `npm run lint` dan `npm run typecheck` bersih, tidak ada rahasia di kode, PR sudah direview dan digabung ke `main`.

## 10. Risiko utama
| Risiko | Mitigasi |
| --- | --- |
| Waktu sangat singkat | Prioritas MoSCoW, aturan pemotongan, fondasi selesai Hari 1 |
| Hasil gabungan bentrok | Semua orang mengikuti `CONTRACTS.md`; perubahan kontrak lewat PR |
| Notifikasi tidak muncul di Expo Go | Uji sejak Hari 2 di HP; layar Tugas Hari Ini jadi cadangan demo |
| Feed kosong saat demo | Siapkan akun dan posting contoh di Hari 6 |
