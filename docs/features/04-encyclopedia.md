# Fitur 4: Ensiklopedia Tanaman

**Pemilik:** Anggota 4 · **Branch:** `feat/plant-encyclopedia` · **Prioritas:** Must
Baca dulu: `../CONTRACTS.md`. Seluruh anggota boleh membantu mengumpulkan data katalog.

## Tujuan
Rujukan cepat perawatan tanaman hias populer, sekaligus sumber data yang mengisi interval jadwal saat tanaman ditambahkan.

## Rute
`/encyclopedia` (daftar + pencarian), `/catalog/[id]` (detail).

## Kebutuhan
| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| F4.1 | Katalog **15 tanaman** | Data di `supabase/seed.sql`; setiap baris lengkap | Must |
| F4.2 | Pencarian | Cari nama umum atau ilmiah; hasil muncul saat mengetik | Must |
| F4.3 | Halaman detail | Cahaya, frekuensi siram, pupuk, kelembapan, aman untuk hewan peliharaan, panduan singkat | Must |
| F4.4 | Tombol "Tambahkan ke Kebun Saya" | `router.push({ pathname: '/plant/new', params: { catalog_id: id } })`; form (milik Anggota 1) terisi dari katalog | Should |

## Data dan service
Tabel: `plant_catalog` (kolom lengkap ada di `schema.sql`). File: `supabase/seed.sql`, `services/catalog.ts` (`listCatalog(query?)`, `getCatalogItem(id)`).

## Panduan data (`seed.sql`)
- Nilai tetap: `light_requirement` = `rendah|sedang|terang`, `humidity_level` = `rendah|sedang|tinggi`.
- `water_frequency_days` dan `fertilizer_frequency_days` harus bilangan bulat positif; ini langsung dipakai sebagai interval jadwal.
- **Verifikasi data `pet_safe` dan panduan perawatan** dari sumber tepercaya (mis. daftar tanaman ASPCA); jangan menebak. Ini menyangkut keselamatan hewan peliharaan.
- Usulan 15 tanaman: Monstera, Lidah mertua, Sirih gading, Calathea, ZZ plant, Aglaonema, Peace lily, Lidah buaya, Philodendron, Anthurium, Pilea, Spider plant, Karet kebo, Kuping gajah, Kaktus.
- `seed.sql` dibuat agar aman dijalankan berulang (hindari duplikat).

## Dependensi
Anggota 1 membuat form `/plant/new`; Anggota 2 memakai interval dari katalog saat membuat jadwal.

## Checklist selesai
- [ ] 15 tanaman muncul, pencarian dan detail berfungsi
- [ ] Tombol tambah ke kebun membuka form terisi
- [ ] `lint` dan `typecheck` bersih; PR direview
