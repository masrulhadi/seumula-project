# Spesifikasi Fitur per Modul (pra-v2 — arsip)

> **ARSIP.** Folder ini berisi spesifikasi hasil pemecahan modul pada versi
> awal proyek (sebelum 11 Desember 2026), ketika tiap fitur dibagi ke tingkat
> rinci per anggota.
>
> Acuan produk **saat ini** adalah
> [`../SEUMULA_FEATURE_SPECIFICATION.md`](../SEUMULA_FEATURE_SPECIFICATION.md)
> (v2.0). Rencana pengerjaan ada di [`../PLAN.md`](../PLAN.md), kepemilikan
> berkas dan rute ada di [`../CONTRACTS.md`](../CONTRACTS.md).
>
> Isi berkas di bawah **tetap berguna** sebagai referensi diksi/format datar
> konten untuk modul yang sudah ada, tetapi jangan dijadikan rencana kerja baru:

| Berkas | Modul v2 | Catatan |
| --- | --- | --- |
| `01-auth-garden.md` | Modul 1 (Auth) + Modul 4 (Garden) | Perlu tambah privasi, peran, status kondisi tanaman |
| `02-care-reminders.md` | Modul 4 (Reminder) | Spesifikasi v2 mewajibkan jadwal **diatur pengguna**, bukan interval tetap |
| `03-community-feed.md` | Modul 2 (Community) | Perlu tambah banyak foto, kategori, tag, ubah posting, laporan |
| `04-encyclopedia.md` | Modul 5 (Ensiklopedia) | Perlu tambah famili, asal, media, propagasi, hama; pengelolaan via admin |
| `05-comments-profile-journal.md` | Modul 2 (Komentar) + Modul 3 (Notifikasi) + Modul 4 (Jurnal) | Jawaban terbaik berpindah ke entitas `answers` |

<details>
<summary>Pemetaan kriteria penerimaan lama → spesifikasi v2</summary>

Kriteria penerimaan yang **masih berlaku** (dipakai sebagai uji modul):

- Daftar → tambah tanaman → keluar → masuk lagi berjalan di Expo Go.
- Menghapus tanaman tidak meninggalkan jadwal atau notifikasi.
- Menambah tanaman membuat jadwal; **Selesai** menggeser tanggal dan membuat log.
- Notifikasi muncul di HP; menolak izin tidak membuat error.
- Membuat, melihat, menghapus postingan berjalan; gulir memuat halaman berikutnya.
- Feed punya empty/loading/error state.
- Katalog muncul; pencarian dan detail berfungsi.
- Tombol tambah ke kebun membuka form terisi.
- Berkomentar, menghapus komentar, menandai jawaban membantu berjalan.
- Profil publik dan jurnal punya empty/loading/error state.
- `lint`, `typecheck`, dan `build:web` bersih.

Kriteria yang **berubah** di v2:

- Postingan kini punya **kategori wajib**, bukan hanya label `pamer/tanya/tips`.
- Jawaban terbaik menjadi **field pada pertanyaan** (`questions.best_answer_id`),
  bukan `community_posts.best_comment_id`.
- Jadwal perawatan **dibuat dan diatur pengguna**; tidak lagi otomatis dari
  katalog tanpa bisa diubah.

</details>
