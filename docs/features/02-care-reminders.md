# Fitur 2: Pengingat Perawatan

**Pemilik:** Anggota 2 · **Branch:** `feat/care-reminders` · **Prioritas:** Must
Baca dulu: `../CONTRACTS.md`.

## Tujuan
Pengguna diingatkan kapan menyiram dan memupuk, dan bisa menandai tugas selesai dengan satu ketukan.

## Rute
`/` (tab Beranda) = layar **Tugas Hari Ini**.

## Kebutuhan
| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F2.1 | Jadwal otomatis saat tanaman dibuat | `createDefaultSchedules` membuat jadwal `water` dan `fertilize`. Interval dari `plant_catalog` jika ada `catalogId`, jika tidak default 7 hari (siram) dan 30 hari (pupuk). `next_due_date` = hari ini + interval |
| F2.2 | Halaman Tugas Hari Ini | Dikelompokkan: Terlambat, Hari Ini, Mendatang; tiap baris menampilkan nama tanaman, jenis tugas, tanggal |
| F2.3 | Tombol *Selesai* | `next_due_date` = hari ini + `interval_days`; satu baris `care_logs` dengan `action_type` sama dengan `task_type`; notifikasi lama dibatalkan, yang baru dijadwalkan |
| F2.4 | Notifikasi lokal pukul 08.00 | Satu notifikasi per tugas jatuh tempo; izin diminta saat pertama; penolakan izin tidak membuat aplikasi error |
| F2.5 | Ubah interval / nonaktifkan jadwal (*Should*) | Perubahan langsung menjadwal ulang notifikasi |

## Data dan service
Tabel: `care_schedules`, `care_logs` (lihat `schema.sql`; satu jadwal unik per tanaman per jenis tugas).
File: `services/care.ts` (`createDefaultSchedules`, `listTasks`, `markTaskDone`, `updateSchedule`), `services/notifications.ts` (`syncNotifications`, `cancelPlantNotifications`), `stores/tasks.ts`.

## Aturan teknis
- iOS membatasi 64 notifikasi terjadwal: jadwalkan hanya tugas yang jatuh tempo dalam **7 hari ke depan**; `syncNotifications()` menghitung ulang setiap aplikasi dibuka.
- Seluruh kode notifikasi dibungkus `Platform.OS !== 'web'`. Di web, layar Tugas Hari Ini tetap berfungsi tanpa notifikasi.
- Uji notifikasi di HP sungguhan sejak Hari 2, jangan menunggu Hari 6.

## Dependensi
Anggota 1 memanggil `createDefaultSchedules`, `cancelPlantNotifications`, dan `syncNotifications` (stub dari PR fondasi; kamu mengisinya tanpa mengubah tanda tangan fungsi). Anggota 5 membaca `care_logs` untuk jurnal.

## Checklist selesai
- [ ] Menambah tanaman membuat jadwal; *Selesai* menggeser tanggal dan membuat log
- [ ] Notifikasi muncul di HP; menolak izin tidak membuat error
- [ ] `lint` dan `typecheck` bersih; PR direview
