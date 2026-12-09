# Fitur 5: Komentar, Profil Publik, dan Jurnal

**Pemilik:** Anggota 5 · **Branch:** `feat/comments-profile-journal` · **Prioritas:** komentar Must, sisanya Should
Baca dulu: `../CONTRACTS.md`. Kerjakan berurutan: komentar → Jawaban Terbaik → profil → jurnal.

## Tujuan
Membuat komunitas hidup (percakapan di posting), memberi identitas publik pada tiap pengguna, dan mencatat riwayat tanaman.

## Rute
`/post/[id]`, `/profile`, `/user/[id]`. Komponen jurnal disematkan di `/plant/[id]` (milik Anggota 1).

## Kebutuhan
| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| F5.1 | Komentar | Layar `/post/[id]` menampilkan posting dan komentar terbaru; hanya pengguna login yang berkomentar; penulis menghapus komentarnya sendiri | Must |
| F5.2 | **Jawaban Terbaik** | Hanya penulis posting berlabel `tanya` yang bisa menandai satu komentar (`best_comment_id`); komentar itu tampil paling atas dengan lencana; bisa diganti atau dibatalkan | Should |
| F5.3 | Profil publik | `/user/[id]` menampilkan avatar, username, daftar tanaman, dan posting pengguna tersebut (pakai `<PostCard>`) | Should |
| F5.4 | Profil sendiri | `/profile`: ubah username dan avatar, tombol Keluar memanggil `signOut()` | Should |
| F5.5 | Jurnal tanaman | `<PlantJournal plantId />`: timeline `care_logs` terbaru di atas (log tugas selesai muncul otomatis); unggah foto progres + catatan; hapus foto sendiri | Should |

## Data dan service
Tabel: `post_comments`, `community_posts.best_comment_id`, `profiles`, `care_logs`.
File: `services/comments.ts` (`listComments`, `addComment`, `deleteComment`, `markBestAnswer(postId, commentId | null)`), `services/profiles.ts` (`getProfile`, `updateProfile`), `services/journal.ts` (`listLogs`, `addProgressPhoto`, `deleteLog`), `components/journal/PlantJournal.tsx`.
Foto progres memakai `action_type = 'progress_photo'` dan `uploadImage('plant-photos', uri)`.

## Dependensi
- `<PostCard>` dari Anggota 3 (target merge Hari 2): bangun komentar lebih dulu agar tidak menunggu; profil publik dikerjakan setelah `PostCard` masuk `main`.
- Log tugas selesai berasal dari Anggota 2; format `action_type` ada di CONTRACTS bagian 5.
- Anggota 1 menyematkan `<PlantJournal>`; tanda tangan komponen jangan berubah.

## Checklist selesai
- [ ] Berkomentar, menghapus komentar, dan menandai Jawaban Terbaik berjalan di Expo Go
- [ ] Profil publik dan jurnal punya *empty/loading/error state*
- [ ] `lint` dan `typecheck` bersih; PR direview
