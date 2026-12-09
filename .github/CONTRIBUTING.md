# 🤝 Contributing — Seumula Project

Dokumen ini adalah **acuan utama (guideline) kerja tim** untuk project ini.
Ia dibuat agar kontributor, baik manusia maupun **AI agent**, berkontribusi
dengan konsisten, aman, dan cepat.

Repo: `seumula-project` — Expo SDK 58 + Expo Router + Supabase + web (Vercel) + mobile.

---

## 1. Gambaran singkat

- **Mobile + Web**: keduanya dari satu codebase Expo (React Native 0.88 + react-native-web 0.21, SDK 58).
- **Routing**: Expo Router (file-based di `src/app/`). Satu file `*.tsx` = satu screen/route.
- **Data**: Supabase (`@supabase/supabase-js`), tabel `public.kopi`.
- **Deploy web**: `npx expo export -p web` → `dist/` → Vercel (`vercel.json`). Fallback deploy: Netlify (`netlify.toml` + `public/_redirects`).

---

## 2. Persiapan lingkungan (untuk setiap kontributor baru)

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
npm install
cp .env.example .env.local   # lalu isi EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm start                     # pilih platform: web / android / ios
```

- **Node.js**: 22+ (Vercel memakai 26.x).
- **npm** (bun tidak dipakai di project ini).
- **Supabase**: jalankan `supabase/schema.sql` di Supabase SQL Editor bila DB belum ada (sudah tertera di README).

---

## 3. Checklist wajib sebelum ada kontribusi selesai

Sebelum menutup task / membuka PR, **AI agent WAJIB** memastikan semua ini hijau:

```bash
npm run lint        # eslint (eslint-config-expo)
npm run typecheck   # tsc --noEmit
npm run build:web   # expo export -p web (bundle harus sukses)
```

Jika ada perubahan kode, pastikan:
- `[ ] npm run lint` ✅
- `[ ] npm run typecheck` ✅
- `[ ] npm run build:web` ✅
- `[ ] Supabase schema berubah → diperbarui di supabase/schema.sql (idempotent) + dokumentasi README`

Jika gagal, **jangan** commit/merge; beri tahu kontributor dengan detail error.

---

## 4. Kontrak kode (konvensi & platform)

1. **Strict TypeScript** (strict mode). Hindari `any` kecuali benar-benar perlu.
2. **Path alias**: gunakan `@/…` untuk kode di `src/` (mis. `@/lib/supabase`), dan `@/assets/…` untuk aset. Jangan pakai relative path lintas `src/…`/`lib/…` yang berantakan.
3. **Env var**: prefix **harus** `EXPO_PUBLIC_`, akses **static** lewat dot notation: `process.env.EXPO_PUBLIC_SUPABASE_URL`. Hindari `process.env['X']` / destructuring.
4. **Supabase**: pakai `supabase` client dari `src/lib/supabase.ts`. Tabel `public.kopi`: `id` (bigint identity), `nama`, `asal_daerah`, `harga`, `created_at`. Auth flags sudah default: `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false`.
5. **Web + Mobile**: setiap komponen UI harus **work di web maupun mobile**. Gunakan:
   - `Platform.OS === "web"` untuk API browser (`window.confirm`, dll).
   - `SafeAreaView` dari `react-native-safe-area-context` (provider ada di Expo Root).
   - `RefreshControl`, `ScrollView`, `Pressable`, dsb. (semua compatible RN-web).
6. **GOTCHA Expo SDK 58**:
   - `app.json` web `output` harus `"single"`.
   - Router berbasis file di `src/app/`; typed routes aktif — jangan ubah route path sembarangan.
   - React Compiler aktif — jangan buat pattern aneh hanya untuk memuatkannya.
   - Jangan edit `ios/` / `android/` manual (Continuous Native Generation: konfigurasi di `app.json`).
7. **Hindari**: commit `.env.local`, kunci secret/service-role, atau `dist/`.

---

## 5. Data Supabase & skema

- Sumber kebenaran skema: **`supabase/schema.sql`**.
- Format wajib: tabel + `enable row level security` + policy + `grant` + seed — semua **idempotent** (`if not exists`, `drop policy if exists`, insert ber-guard).
- Setelah ubah skema: jalankan via Supabase SQL Editor, lalu hapus catatan/gotcha di app sesuai.

---

## 6. Workflow Git & Pull Request

- Branch: `feat/…`, `fix/…`, `chore/…`, `ci/…`, `docs/…`.
- Branch base: `main` (rilis).
- Workflow:
  1. `git checkout -b feat/nama-fitur`
  2. Kerjakan, pastikan checklist §3 hijau.
  3. `git add -A && git commit -m "…"`
  4. `git push -u origin feat/nama-fitur`
  5. Buka PR ke `main`. CI (typecheck+lint) harus **hijau**, minimal **1 approval**.
  6. Jangan push langsung ke `main` (branch protection mengunci ini).
- Commit message convention: `feat:`, `fix:`, `chore:`, `ci:`, `docs:`.

---

## 7. Checklist khusus untuk AI agent sebelum menjawab/selesai task

- ✅ Lalu lint/typecheck/build hijau.
- ✅ Menghormati environment variables & tidak memperkenalkan secret baru.
- ✅ Tidak mengubah `vercel.json`/`netlify.toml`/`app.json` tanpa instruksi eksplisit.
- ✅ Tidak menulis kode yang menyentuh auth/peran RLS tanpa arsitektur yang jelas.
- ✅ Konfirmasi aksi yang mengubah state luar repo (DB, Vercel env, GitHub settings) dijelaskan dengan jelas.

---

## 8. Hal yang HARUS DIELAKKAN (anti-regret)

- ❌ Tidak commit `.env.local`, `dist/`, kunci secret/service-role.
- ❌ Tidak mengaktifkan kembali auth/RLS/kebijakan tanpa requirement.
- ❌ Tidak mengubah skema Supabase di luar `supabase/schema.sql`.
- ❌ Tidak mengedit `ios/` / `android/` manual.
- ❌ Tidak mematikan guardrail CI/lint/typecheck.
- ❌ Tidak membuka PR dengan CI gagal atau typecheck error.
