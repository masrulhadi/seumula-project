# Beranda — dashboard perawatan

Acuan visual: [Dashboard Figma 2:295](https://www.figma.com/design/j9gzN8t0Y1GTPqxAGHkBkP/Untitled?node-id=2-295).
Halaman `/` memakai latar krem, kartu hijau/putih, DM Sans, dan Space Grotesk.
Font dibundel di `assets/fonts/home/` beserta lisensi SIL OFL-nya.

## Data dan perilaku

- Sapaan/avatar dari `getMyProfile`; metadata sesi menjadi fallback nama.
- Total tanaman dari `listMyPlants`. Tiga statistik jadwal dari `listTasks`:
  hari ini, terlambat, dan mendatang (seluruh jadwal aktif setelah hari ini).
- Kartu perhatian muncul hanya jika ada jadwal terlambat, bukan diagnosis tanaman.
- Statistik jadwal membuka filter tugas terkait pada halaman yang sama.
- Tugas diurutkan oleh service; empat pertama ditampilkan dengan opsi melihat semua.
  Hanya tugas hari ini/terlambat yang dapat ditandai selesai. Aksi memanggil
  `markTaskDone`, lalu mengambil ulang jadwal agar hitungan dan tanggal berikutnya sinkron.
- Koleksi menampilkan maksimal enam tanaman terbaru milik pengguna, foto pengguna,
  spesies, penempatan terang/teduh, dan jadwal terdekat. Tanaman tanpa foto memakai
  ilustrasi. Kartu membuka detail tanaman; tautan Semua membuka Kebun.
- Ritme perawatan adalah proporsi **jadwal aktif** per status, bukan persentase
  hidrasi, kesehatan, atau pekerjaan yang sudah selesai.
- Tips harian dipilih dari `plant_catalog.care_guide` berdasarkan tanggal lokal;
  tautan membuka detail ensiklopedia. Ini referensi katalog, bukan rekomendasi personal.
- Komunitas menampilkan tiga posting terbaru. Kartu membuka detail tempat pengguna
  bisa berinteraksi; tombol buat posting membuka form yang sudah ada.
- Kelima menu navigasi tetap memakai rute proyek yang sudah tersedia.

`useHomeData` memuat bagian-bagian secara paralel melalui service yang ada,
menangani retry per bagian, dan mengabaikan respons lama setelah blur/unmount.
Data akun sebelumnya tidak ditampilkan setelah sesi berpindah pengguna. Tombol
refresh dan pull-to-refresh memuat ulang seluruh bagian.
Pada perangkat native, keterangan pengingat mengikuti izin notifikasi saat ini.

## Keadaan tampilan

Angka belum tersedia ditulis `—`; kegagalan memuat tidak diperlakukan sebagai nol.
Saat refresh, data sebelumnya masih dapat dibaca. Akun baru mendapat ajakan
menambah tanaman dan menjelajahi ensiklopedia. Feed kosong memberi tombol buat
posting. Setiap sumber data yang gagal memiliki pesan dan tombol coba lagi.

Desain seluler memakai dua kolom statistik dan carousel tanaman. Pada lebar
900 px ke atas, statistik memakai empat kolom, dengan tugas/koleksi/komunitas
di kolom utama dan ringkasan/tips di samping. Header dan konten dibatasi 1120 px.
Padding bawah mengikuti `useFloatingTabBarSpace`.
Kapsul navigasi bersama disejajarkan ke tengah pada layar lebar; item dan rutenya
tetap memakai navigator yang sama.

## Pemeriksaan manual

1. Buka akun tanpa tanaman: sapaan, angka nol yang terverifikasi, ajakan tambah
   tanaman, referensi dan komunitas tampil; semua CTA membuka tujuan yang benar.
2. Dengan data uji, cek jadwal terlambat/hari ini/mendatang dan filter statistik.
3. Tandai tugas selesai: cegah ketukan ganda, tampilkan proses dan hasil; tugas
   berpindah ke mendatang dan statistik berubah tanpa reload halaman.
4. Gagalkan masing-masing sumber data: bagian lainnya tetap tampil, retry
   memulihkan bagian tersebut. Refresh ulang setelah mengubah profil/tanaman.
5. Periksa 320, 390, 768, dan 1440 px: tidak ada overflow horizontal halaman;
   carousel bisa digeser, teks panjang terbaca, elemen terakhir di atas tab bar.
6. Jalankan `npm run check` dan `npm run build:web`. Uji perangkat Expo Go
    diperlukan untuk mengonfirmasi safe area, font, dan interaksi sentuh native.

## Validasi 12 Desember 2026

- `npm run check` dan `npm run build:web` lulus setelah sinkronisasi `main`.
- Browser Chromium: akun demo live, shortcut profil, dan lebar 320/390/768/1440 px
  lulus tanpa overflow horizontal atau error runtime.
- Kueri feed menyebut FK `post_comments_post_id_fkey` agar hitungan komentar
  tidak ambigu dengan relasi jawaban terbaik; kueri diverifikasi pada data live.
- Data fixture: penyelesaian tugas menulis satu pembaruan dan satu log;
  statistik serta jadwal berubah. Kegagalan aksi menampilkan error, sedangkan
  kegagalan refresh setelah aksi berhasil mempertahankan jadwal yang diperbarui.
- Shortcut detail tanaman, ensiklopedia, posting komunitas, dan tambah tanaman
  lulus; akun kosong serta retry bagian yang gagal sudah diperiksa.
- Fixture tidak menulis data tanaman atau posting ke database live.
- Uji sentuh/safe area pada perangkat native belum tersedia.
