# Fitur 3: Feed Komunitas

**Pemilik:** Anggota 3 · **Branch:** `feat/community-feed` · **Prioritas:** Must (inti produk)
Baca dulu: `../CONTRACTS.md`.

## Tujuan
Seumula adalah media sosial tanaman. Fitur ini adalah beranda sosialnya: pengguna memposting foto dan teks dengan label, lalu orang lain melihat dan bereaksi.

## Rute
`/community` (feed), `/post/new` (buat posting). Detail posting `/post/[id]` milik Anggota 5.

## Kebutuhan
| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| F3.1 | Buat posting | Teks wajib; foto opsional (`uploadImage`); label wajib: `pamer`, `tanya`, atau `tips` | Must |
| F3.2 | Feed | Terbaru di atas; 20 posting per halaman (*pagination* dengan `range`); tiap kartu menampilkan foto, penulis, label, jumlah komentar dan suka; ketuk kartu membuka `/post/[id]` | Must |
| F3.3 | Hapus posting sendiri | Hanya milik sendiri; konfirmasi; komentar ikut terhapus (otomatis) | Must |
| F3.4 | Suka / batal suka | Satu suka per pengguna per posting; jumlah dan status "sudah suka" langsung berubah | Should |
| F3.5 | Tautkan tanaman ke posting | Pilih dari tanaman sendiri; kartu tanaman tampil di posting | Should |
| F3.6 | Filter menurut label | Tab Semua / Pamer / Tanya / Tips | Could |

## Data dan service
Tabel: `community_posts`, `post_likes` (jumlah komentar dibaca dari `post_comments`).
File: `services/posts.ts` (`listPosts`, `createPost`, `deletePost`, `toggleLike`), `stores/feed.ts`, `components/post/PostCard.tsx`.
Hitung komentar dan suka lewat query (contoh: `select('*, profiles(username, avatar_url), post_comments(count), post_likes(count)')`), jangan menyimpan angka sebagai kolom.

## Dependensi
- `<PostCard>` dipakai Anggota 5 di profil publik: buat dengan props jelas dan targetkan merge di Hari 2.
- Tidak mengimpor layar `/post/[id]`; cukup `router.push('/post/' + id)`.

## Checklist selesai
- [ ] Membuat, melihat, dan menghapus posting berjalan; gulir ke bawah memuat halaman berikutnya
- [ ] Feed punya *empty/loading/error state*
- [ ] `lint` dan `typecheck` bersih; PR direview
