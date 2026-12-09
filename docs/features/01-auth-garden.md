# Fitur 1: Autentikasi dan Kebun Saya

**Pemilik:** Anggota 1 (Lead) · **Branch:** `feat/core-auth-garden` · **Prioritas:** Must
Baca dulu: `../CONTRACTS.md`. Anggota 1 juga membuat PR fondasi Hari 1 (isinya di CONTRACTS bagian 6b).

## Tujuan
Pengguna bisa mendaftar, masuk, lalu mengelola koleksi tanamannya. Fitur ini juga fondasi bagi semua anggota lain.

## Rute
`/(auth)/login`, `/(auth)/register`, `/garden`, `/plant/new`, `/plant/[id]`, `/plant/[id]/edit`, layout tab.

## Kebutuhan
| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F1.1 | Registrasi dan login email/password | Sesi bertahan setelah aplikasi ditutup; pesan error jelas; keluar lewat `signOut()` |
| F1.2 | Profil dibuat otomatis | Baris `profiles` terisi setelah daftar (oleh *trigger*); layar profil milik Anggota 5 |
| F1.3 | Tambah tanaman | Nama panggilan wajib; spesies, foto, lokasi (`terang`/`teduh`) opsional; foto lewat `uploadImage`; jika ada `catalog_id`, form terisi dari katalog |
| F1.4 | Lihat, ubah, hapus tanaman | Hapus meminta konfirmasi; jadwal dan log ikut terhapus (otomatis oleh skema); panggil `cancelPlantNotifications` |
| F1.5 | *Empty/loading/error state* | Pengguna baru melihat ajakan menambah tanaman pertama |
| F1.6 | Login Google (*Could*) | Hanya jika semua fitur lain selesai |

## Data dan service
Tabel: `profiles`, `user_plants`. File: `services/auth.ts` (`signUp`, `signIn`, `signOut`), `services/plants.ts` (`listMyPlants`, `getPlant`, `createPlant`, `updatePlant`, `deletePlant`), `stores/auth.ts`.
`createPlant` memanggil `createDefaultSchedules(plantId, catalogId)` milik Anggota 2 setelah baris tanaman tersimpan.

## Dependensi
- Menyematkan `<PlantJournal plantId />` (Anggota 5) di `/plant/[id]`.
- Memanggil `syncNotifications()` (Anggota 2) di layout setelah login.
- Semua anggota menunggu PR fondasi: **targetkan merge di Hari 1**.

## Checklist selesai
- [ ] Alur daftar → tambah tanaman → keluar → masuk lagi berjalan di Expo Go
- [ ] Menghapus tanaman tidak meninggalkan jadwal atau notifikasi
- [ ] `lint` dan `typecheck` bersih; PR direview
