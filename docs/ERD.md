# ERD Seumula (MVP)

Dokumen ini adalah gambaran ringkas relasi database. Sumber kebenaran tetap
[`supabase/schema.sql`](../supabase/schema.sql); migrasi inkremental ada di
[`supabase/migrations/`](../supabase/migrations/).

Status: 12 Desember 2026, setelah Modul 0 (fondasi skema).

## Diagram

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"

  profiles ||--o{ user_plants : "user_id"
  profiles ||--o{ community_posts : "user_id"
  profiles ||--o{ post_comments : "user_id"
  profiles ||--o{ post_likes : "user_id"
  profiles ||--o{ notifications : "penerima"
  profiles ||--o{ notifications : "aktor"
  profiles ||--o{ reports : "pelapor"

  plant_catalog ||--o{ user_plants : "catalog_id"
  user_plants ||--o{ care_schedules : "user_plant_id"
  user_plants ||--o{ care_logs : "user_plant_id"

  community_posts ||--o{ post_comments : "post_id"
  community_posts ||--o{ post_likes : "post_id"
  community_posts ||--o{ post_images : "post_id"
  community_posts ||--o{ post_tags : "post_id"
  tags ||--o{ post_tags : "tag_id"

  community_posts ||--o| post_comments : "best_comment_id"

  profiles {
    uuid id PK
    text username UK
    text display_name
    text bio
    text avatar_url
    boolean is_private
    text role "user|moderator|admin"
    timestamptz created_at
  }

  post_categories {
    uuid id PK
    text slug UK
    text name
    text description
    int sort_order
  }

  community_posts {
    uuid id PK
    uuid user_id FK
    text label "pamer|tanya|tips"
    text content
    text image_url "lama, tetap ada"
    uuid user_plant_id FK
    uuid best_comment_id FK
  }

  post_images {
    uuid id PK
    uuid post_id FK
    text url
    int position
  }

  tags {
    uuid id PK
    text name UK
  }

  post_tags {
    uuid post_id PK,FK
    uuid tag_id PK,FK
  }

  notifications {
    uuid id PK
    uuid user_id FK "penerima"
    uuid actor_id FK "pelaku"
    text type
    text reference_type
    uuid reference_id
    boolean is_read
    timestamptz read_at
  }

  reports {
    uuid id PK
    uuid reporter_id FK
    text target_type
    uuid target_id
    text reason
    text status
    uuid reviewed_by FK
  }
```

## Keputusan desain

1. **Peran disimpan di `profiles.role`** (`user`, `moderator`, `admin`), bukan
   tabel terpisah. Policy RLS memakai `is_moderator()` / `is_admin()`.
   Pengguna tidak bisa menaikkan perannya sendiri; trigger
   `profiles_protect_role` menolak perubahan peran selain oleh admin.
2. **Kategori adalah data referensi** di `post_categories` dengan slug tetap:
   `plant_care`, `plant_problem`, `plant_collection`, `gardening_tips`,
   `plant_propagation`, `success_stories`, `failed_experiments`.
   Tujuh baris di-seed oleh `schema.sql` (idempoten). Kolom
   `community_posts.category_id` ditambahkan di Modul 2 saat feed memakai
   kategori.
3. **Foto banyak per konten memakai FK terpisah**, bukan polimorfik.
   `post_images.post_id` menunjuk `community_posts`. Saat Modul 3 membuat
   cerita/pertanyaan, tabel gambar khusus dibuat dengan pola yang sama agar FK
   dan `on delete cascade` tetap nyata.
4. **Tag** disimpan di `tags` (nama huruf kecil, unik) dan dihubungkan lewat
   `post_tags`. Trigger `tags_normalize_name` menurunkan huruf otomatis.
5. **Notifikasi in-app** dibuat oleh trigger (`post_likes_notify`,
   `post_comments_notify`) sehingga klien tidak punya izin insert dan tidak
   bisa mengirim notifikasi palsu. `reference_type` + `reference_id` menunjuk
   konten terkait (post/story/question/answer/care_schedule).
6. **Laporan** memakai `target_type` + `target_id` karena dapat menunjuk
   posting, komentar, cerita, pertanyaan, jawaban, atau profil. Pelapor hanya
   melihat laporannya; moderator/admin melihat semua.
7. **Soft delete belum dipakai.** Kolom `deleted_at` ditambahkan saat audit
   moderasi membutuhkannya; MVP menghapus konten secara langsung.
8. **Akun privat**: `profiles.is_private` diterapkan lewat helper
   `can_view_profile_content(owner_id)`. Pemilik dan staf selalu melihat;
   pengguna lain hanya melihat tanaman/posting akun publik. Profil (username,
   avatar, bio) tetap terlihat. Foto posting ikut tersembunyi karena policy
   `post_images` memeriksa visibilitas posting induknya.

## RLS ringkas

| Tabel | Select | Insert | Update | Delete |
| --- | --- | --- | --- | --- |
| `profiles` | semua login | trigger auth | diri sendiri; admin semua | - |
| `user_plants` | konten akun publik; pemilik/staf | pemilik | pemilik | pemilik |
| `community_posts` | konten akun publik; pemilik/staf | penulis | penulis; moderator | penulis; moderator |
| `post_categories` | semua login | admin | admin | admin |
| `post_images` | mengikuti visibilitas posting | pemilik posting / moderator | pemilik posting / moderator | pemilik posting / moderator |
| `tags` | semua login | semua login | admin | admin |
| `post_tags` | semua login | pemilik posting / moderator | - | pemilik posting / moderator |
| `notifications` | penerima | trigger security definer | penerima | penerima |
| `reports` | pelapor / moderator | pelapor sendiri | moderator | admin |

## Uji minimum Modul 0

- `anon` tidak bisa membaca tabel baru (PostgREST 404).
- Pengguna biasa tidak bisa menambah kategori atau mengirim notifikasi palsu.
- Pengguna biasa tidak bisa mengubah `role` menjadi `admin` (`42501`).
- Like/komentar dari akun lain membuat satu baris notifikasi untuk pemilik
  posting (diuji dalam transaksi yang di-rollback).
- `npm run verify` hijau.
