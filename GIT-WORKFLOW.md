# Alur Git dan GitHub

`main` dilindungi: **jangan pernah commit atau push langsung ke `main`**.
Semua perubahan lewat Pull Request (PR), CI (`lint`, `typecheck`,
`windows-checks`) harus hijau, dan butuh minimal 1 approval. Merge selalu
memakai **merge commit** (`--no-ff` atau *Create a merge commit* di GitHub).
**Squash dan rebase dimatikan** agar percabangan setiap fitur tetap terlihat
di Git Graph dan riwayat commit tetap utuh.

## Siklus satu fitur
```bash
git checkout main && git pull origin main      # 1. selalu mulai dari main terbaru
git checkout -b feat/nama-fitur                # 2. satu fitur = satu branch
# ...kerjakan, lalu sebelum commit:
npm run verify                                 # 3. lint + typecheck + build web harus bersih
git add . && git commit -m "feat: tambah form tanaman"
git push -u origin feat/nama-fitur             # 4. push, lalu buka Pull Request di GitHub
```

Setelah PR disetujui dan CI hijau, gabungkan dengan **Create a merge commit**
di GitHub. Alternatifnya dari terminal:

```bash
git checkout main
git pull origin main
git merge --no-ff feat/nama-fitur              # merge commit selalu terbentuk
git push origin main
```

Setelah merge: hapus branch, kembali ke `main`, `git pull`, ambil tugas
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
1. **Branch** per fitur/modul: `feat/...`, `fix/...`, `docs/...`, `chore/...`,
   `ci/...`. Pembagian modul ada di `PLAN.md` §2 dan penamaan modul di
   `CONTRACTS.md` §2.
2. **Commit** memakai awalan `feat:`, `fix:`, `docs:`, `chore:`. Bagi
   perubahan menjadi beberapa commit kecil, rapi, dan deskriptif.
3. **PR kecil** (idealnya di bawah 400 baris). PR besar sulit direview dan
   lambat di-merge. Pecah per layar atau per service.
4. **Merge:** wajib *Create a merge commit* (`git merge --no-ff`). Jika lewat
   PR, pilih **Create a merge commit**, bukan *Squash and merge* atau
   *Rebase and merge*. Jangan pakai *fast-forward* atau `git rebase` saat
   menggabungkan ke `main`. Setelah merge, hapus branch.
5. **Review maksimal 12 jam.** `main` butuh approval, jadi review yang lambat
   menahan semua orang. Minta review di grup begitu PR dibuka.
6. **Konflik:** selesaikan di branch sendiri dengan `git merge main` ke branch
   (bukan `git rebase`), bukan di `main`.
7. **Jangan pernah commit** `.env.local`, kunci, atau folder `dist/`.
8. **Skema database** hanya berubah lewat PR ke `supabase/schema.sql` yang
   disetujui Anggota 1. Jangan ubah tabel langsung di dashboard Supabase.
   Setelah skema berubah, Anggota 1 membuat ulang `src/types/database.ts`.
9. **Perubahan dokumen** (`docs/`, `AGENTS.md`, `SEUMULA_FEATURE_SPECIFICATION.md`)
   juga lewat PR. Dokumen di repo adalah sumber kebenaran; bila bertentangan,
   `SEUMULA_FEATURE_SPECIFICATION.md` yang menang.
10. **Perubahan arah produk** (stack, prioritas MVP, putuskan fitur) wajib
    diperbarui di `SEUMULA_FEATURE_SPECIFICATION.md`, `PRD.md`, `PLAN.md`, dan
    `CONTRACTS.md` **dalam PR yang sama** agar dokumen tidak saling bertentangan.

## Checklist sebelum membuka PR
- [ ] Kriteria penerimaan di file fitur terpenuhi, dicoba di Expo Go
- [ ] Ada *loading*, *empty*, dan *error state*
- [ ] `npm run check` dan `npm run build:web` bersih
- [ ] Tidak menyentuh file milik anggota lain (lihat `CONTRACTS.md`)
- [ ] Tidak menambah perintah shell khusus OS (atau sudah didokumentasikan)
- [ ] Deskripsi PR menyebut fitur, ID kebutuhan (mis. MVP §6 no. 8), dan cara mengujinya

## Checklist reviewer
- [ ] Sesuai file fitur dan `CONTRACTS.md`
- [ ] Tidak ada rahasia atau `console.log` tertinggal
- [ ] Dicoba atau dibaca logikanya, bukan sekadar menekan Approve
- [ ] Perubahan ramah Windows (tidak bergantung pada shell Linux)

## Ritme harian (kerja dari rumah)
Kirim kabar singkat di grup setiap hari, dengan tiga baris: **Kemarin selesai**,
**Hari ini mengerjakan**, **Terhambat oleh**. Jika terhambat karena anggota
lain, sebut namanya langsung. Selesaikan modul satu per satu sesuai urutan di
`PLAN.md` §2; modul 0 (fondasi skema) harus selesai lebih dulu.
