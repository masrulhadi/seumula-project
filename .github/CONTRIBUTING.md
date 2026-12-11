# 🤝 Contributing — Seumula

Dokumen ini adalah **acuan kerja tim** untuk project ini. Ia dibuat agar
kontributor, baik manusia maupun **AI agent**, bekerja dengan konsisten, aman,
dan cepat.

Repo: `seumula-project` — Expo SDK 58 + Expo Router + Supabase + web (Vercel)
+ mobile. Dokumen produk adalah
[`../SEUMULA_FEATURE_SPECIFICATION.md`](../SEUMULA_FEATURE_SPECIFICATION.md)
(sumber kebenaran), ringkasan di [`../PRD.md`](../PRD.md), kontrak teknis di
[`../CONTRACTS.md`](../CONTRACTS.md), rencana pengerjaan di
[`../PLAN.md`](../PLAN.md), alur Git di
[`../GIT-WORKFLOW.md`](../GIT-WORKFLOW.md).

---

## 1. Gambaran singkat

- **Mobile + Web**: satu codebase Expo (React Native 0.88 + react-native-web
  0.21, SDK 58). Stack tidak berubah; arah Laravel di draft spesifikasi awal
  dibatalkan (lihat spesifikasi §0).
- **Routing**: Expo Router (file-based di `src/app/`). Satu file `*.tsx` =
  satu screen/route; `_layout.tsx` = navigator.
- **Data**: Supabase (`@supabase/supabase-js`) — Postgres, Auth, Storage.
  Skema di [`../supabase/schema.sql`](../supabase/schema.sql). Tabel MVP baru
  (`post_images`, `plant_stories`, `questions`, `answers`, `notifications`,
  `reports`, dst.) ditambahkan bertahap sesuai `PLAN.md`.
- **Deploy web**: `npx expo export -p web` → `dist/` → Vercel
  (`vercel.json`). Fallback: Netlify (`netlify.toml` + `public/_redirects`).
- **Lingkungan**: Windows, macOS, dan Linux. CI menjalankan lint/typecheck di
  Ubuntu **dan** Windows.

---

## 2. Persiapan lingkungan

Panduan lengkap per OS: [`../docs/SETUP.md`](../docs/SETUP.md).

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
npm install
npm run setup   # membuat .env.local dari .env.example; aman di semua OS
npm start       # pilih web / android / ios
```

- **Node.js**: `22.13+`, `24.3+`, atau `26+` (lihat `engines` di
  `package.json`). `npm install` akan menolak versi yang tidak didukung.
- **npm** (bun tidak dipakai di project ini).
- **Windows**: aktifkan `git config --global core.longpaths true`. Jangan
  memakai `cp`; gunakan `npm run setup`. iOS simulator hanya macOS.
- **Supabase**: jalankan `supabase/schema.sql` di SQL Editor bila database
  belum disiapkan (biasanya hanya Anggota 1). Detail di README.

---

## 3. Checklist wajib sebelum task selesai

Sebelum menutup task / membuka PR, pastikan semua ini hijau:

```bash
npm run check      # lint + typecheck
npm run build:web  # expo export -p web
npm run doctor     # opsional: diagnosa dependency/config Expo
```

Jika ada perubahan kode, pastikan:

- [ ] `npm run lint` ✅
- [ ] `npm run typecheck` ✅
- [ ] `npm run build:web` ✅
- [ ] Sudah dicoba di platform yang relevan (web dan/atau Expo Go)
- [ ] Perubahan skema/data Supabase masuk lewat `supabase/schema.sql`
      (idempotent) + dokumentasi README
- [ ] Fitur sesuai `SEUMULA_FEATURE_SPECIFICATION.md` §6 (MVP) atau §5.1
      (tahap 2); bukan fitur di luar lingkup
- [ ] Tidak ada secret / `.env.local` yang ikut ter-commit

Jika gagal, **jangan** commit/merge; beri tahu kontributor dengan detail error.

---

## 4. Kontrak kode (konvensi & platform)

1. **Strict TypeScript**. Hindari `any` kecuali benar-benar perlu.2. **Path alias**: gunakan `@/…` untuk kode di `src/` (mis.
   `@/lib/supabase`), dan `@/assets/…` untuk aset.
3. **Env var**: prefix **harus** `EXPO_PUBLIC_`, akses **static** lewat dot
   notation: `process.env.EXPO_PUBLIC_SUPABASE_URL`. Hindari
   `process.env['X']` / destructuring.
4. **Supabase**: pakai client dari `src/lib/supabase.ts`; komponen tidak
   memanggil Supabase langsung, semua lewat `src/services/`. Auth/session
   mengikuti spesifikasi §4.1; jangan mengubah flag auth tanpa PR ke
   Anggota 1.
5. **Web + Mobile**: setiap komponen UI harus **work di web maupun mobile**.
   Gunakan `Platform.OS === "web"` untuk API browser, `SafeAreaView` dari
   `react-native-safe-area-context`, dan komponen RN-web yang kompatibel.
6. **Lintas OS**:
   - Jangan menambahkan perintah shell khusus OS (`cp`, `rm`, `export`,
     `chmod`) ke `package.json`. Buat Node script di `scripts/`.
   - Line ending memakai LF lewat `.gitattributes`; jangan normalisasi manual.
   - Import memakai `/`, bukan pemisah path Windows (`\`).
7. **GOTCHA Expo SDK 58**:
   - `app.json` web `output` harus `"single"`.
   - Router berbasis file di `src/app/`; typed routes aktif — jangan ubah
     route path sembarangan.
   - React Compiler aktif — jangan buat pattern aneh hanya untuk memuatkannya.
   - Jangan edit `ios/` / `android/` manual (Continuous Native Generation:
     konfigurasi di `app.json`).
8. **Hindari**: commit `.env.local`, kunci secret/service-role, atau `dist/`.

Struktur folder dan kepemilikan file ada di `CONTRACTS.md` §1–§2. Jangan
mengubah file milik anggota lain tanpa izin/pemiliknya.

---

## 5. Data Supabase & skema

- Sumber kebenaran skema: **`supabase/schema.sql`**.
- Format wajib: tabel + `enable row level security` + policy + `grant` +
  storage + seed — semua **idempotent** (`if not exists`, `drop policy if
  exists`, insert ber-guard).
- Tabel saat ini: `profiles`, `plant_catalog`, `user_plants`, `care_schedules`,
  `care_logs`, `community_posts`, `post_comments`, `post_likes`. Tabel MVP
  berikutnya dan siapa yang mengusulkan ada di `PLAN.md` modul 0–5.
- Setelah ubah skema: jalankan via Supabase SQL Editor, lalu Anggota 1
  membuat ulang `src/types/database.ts`. Jangan mengubah tabel langsung di
  dashboard tanpa memperbarui `schema.sql`.
- Otorisasi **wajib** lewat RLS (`is_moderator()`, `is_admin()`), bukan hanya
  menyembunyikan tombol. Peran pengguna ada di `profiles.role`.

---

## 6. Workflow Git & Pull Request

- Branch: `feat/…`, `fix/…`, `chore/…`, `ci/…`, `docs/…`.
- Branch base: `main` (rilis).
- Workflow:
  1. `git checkout main && git pull origin main`
  2. `git checkout -b feat/nama-fitur`
  3. Kerjakan, pastikan checklist §3 hijau.
  4. `git add -A && git commit -m "…"`
  5. `git push -u origin feat/nama-fitur`
  6. Buka PR ke `main`. CI (`lint`, `typecheck`, `windows-checks`) harus
     **hijau**, minimal **1 approval**.
  7. Merge memakai **Create a merge commit** (`git merge --no-ff`), lalu hapus
     branch. Jangan pakai Squash and merge atau Rebase and merge.
- Jangan push langsung ke `main` (branch protection mengunci ini).
- Commit message convention: `feat:`, `fix:`, `chore:`, `ci:`, `docs:`.

---

## 7. Checklist khusus untuk AI agent

- ✅ Lint/typecheck/build hijau (`npm run check`, `npm run build:web`).
- ✅ Menghormati environment variables & tidak memperkenalkan secret baru.
- ✅ Tidak mengubah `vercel.json`/`netlify.toml`/`app.json` tanpa instruksi
  eksplisit.
- ✅ Tidak menulis kode yang menyentuh auth/peran RLS tanpa arsitektur yang
  jelas.
- ✅ Konfirmasi aksi yang mengubah state luar repo (DB, Vercel env, GitHub
  settings) dijelaskan dengan jelas.
- ✅ Perubahan lintas platform diuji/dijelaskan; jangan mengandalkan shell
  Linux saja.

---

## 8. Hal yang HARUS DIELAKKAN (anti-regret)

- ❌ Tidak commit `.env.local`, `dist/`, kunci secret/service-role.
- ❌ Tidak mengaktifkan kembali auth/RLS/kebijakan tanpa requirement.
- ❌ Tidak mengubah skema Supabase di luar `supabase/schema.sql`.
- ❌ Tidak mengedit `ios/` / `android/` manual.
- ❌ Tidak menambah tombol/menu yang belum punya aksi (spesifikasi §10).
- ❌ Tidak mematikan guardrail CI/lint/typecheck.
- ❌ Tidak membuka PR dengan CI gagal atau typecheck error.
- ❌ Tidak menambah skrip `package.json` yang hanya jalan di Linux/macOS.
