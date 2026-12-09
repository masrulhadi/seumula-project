# Alur Git dan GitHub

`main` dilindungi: tidak ada push langsung. Semua perubahan lewat Pull Request
(PR), CI (`lint`, `typecheck`, `windows-checks`) harus hijau, dan butuh
**minimal 1 approval**. Merge memakai **Squash and merge**; merge commit dan
rebase dimatikan di repo agar riwayat tetap rapi.

## Siklus satu fitur
```bash
git checkout main && git pull origin main      # 1. selalu mulai dari main terbaru
git checkout -b feat/nama-fitur                # 2. satu fitur = satu branch
# ...kerjakan, lalu sebelum commit:
npm run check                                  # 3. lint + typecheck harus bersih
git add . && git commit -m "feat: tambah form tanaman"
git push -u origin feat/nama-fitur             # 4. push, lalu buka Pull Request di GitHub
```
Setelah PR di-merge: hapus branch, kembali ke `main`, `git pull`, ambil tugas
berikutnya.

## Lingkungan lintas OS
Tim memakai Windows dan Linux/macOS, jadi:

- Setup environment: `npm run setup` (bukan `cp .env.example .env.local`).
- Jangan menambah perintah shell khusus OS ke `package.json`; buat Node script
  di `scripts/`.
- Line ending LF diatur `.gitattributes`; jangan normalisasi manual.
- Windows: `git config --global core.longpaths true`.
- CI `windows-checks` wajib hijau, bukan hanya CI Linux.

Panduan lengkap: [`docs/SETUP.md`](./docs/SETUP.md).

## Aturan
1. **Branch** (satu per anggota di awal): `feat/core-auth-garden`,
   `feat/care-reminders`, `feat/community-feed`, `feat/plant-encyclopedia`,
   `feat/comments-profile-journal`. Perbaikan: `fix/...`, dokumen: `docs/...`,
   tooling: `chore/...` atau `ci/...`.
2. **Commit** memakai awalan `feat:`, `fix:`, `docs:`, `chore:`. Commit kecil
   dan sering.
3. **PR kecil** (idealnya di bawah 400 baris). PR besar sulit direview dan
   lambat di-merge. Pecah per layar atau per service.
4. **Merge:** gunakan *Squash and merge*, lalu hapus branch.
5. **Review maksimal 12 jam.** `main` butuh approval, jadi review yang lambat
   menahan semua orang. Minta review di grup begitu PR dibuka.
6. **Konflik:** selesaikan di branch sendiri (`git rebase main`), bukan di
   `main`.
7. **Jangan pernah commit** `.env.local`, kunci, atau folder `dist/`.
8. **Skema database** hanya berubah lewat PR ke `supabase/schema.sql` yang
   disetujui Anggota 1. Jangan ubah tabel langsung di dashboard Supabase.
   Setelah skema berubah, Anggota 1 membuat ulang `src/types/database.ts`.
9. **Perubahan dokumen** (`docs/`, `AGENTS.md`) juga lewat PR. Dokumen di repo
   adalah sumber kebenaran.

## Checklist sebelum membuka PR
- [ ] Kriteria penerimaan di file fitur terpenuhi, dicoba di Expo Go
- [ ] Ada *loading*, *empty*, dan *error state*
- [ ] `npm run check` dan `npm run build:web` bersih
- [ ] Tidak menyentuh file milik anggota lain (lihat `CONTRACTS.md`)
- [ ] Tidak menambah perintah shell khusus OS (atau sudah didokumentasikan)
- [ ] Deskripsi PR menyebut fitur, ID kebutuhan (mis. F3.1), dan cara mengujinya

## Checklist reviewer
- [ ] Sesuai file fitur dan `CONTRACTS.md`
- [ ] Tidak ada rahasia atau `console.log` tertinggal
- [ ] Dicoba atau dibaca logikanya, bukan sekadar menekan Approve
- [ ] Perubahan ramah Windows (tidak bergantung pada shell Linux)

## Ritme harian (kerja dari rumah)
Kirim kabar singkat di grup setiap hari, dengan tiga baris: **Kemarin selesai**,
**Hari ini mengerjakan**, **Terhambat oleh**. Jika terhambat karena anggota
lain, sebut namanya langsung. Hari 6 tidak ada fitur baru, hanya perbaikan.
