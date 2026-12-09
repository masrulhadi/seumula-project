# Setup Lingkungan (Windows, macOS, Linux)

Panduan ini dipakai semua anggota tim. Perintah utamanya sama di semua OS;
perbedaan hanya di cara memasang Node.js dan menjalankan terminal.

## 1. Prasyarat

| Kebutuhan | Versi / catatan |
| --- | --- |
| Node.js | `22.13+`, `24.3+`, atau `26+` (lihat `engines` di `package.json`) |
| npm | Ikut terpasang bersama Node.js |
| Git | Git for Windows di Windows, Git bawaan macOS/Linux |
| Editor | VS Code (disarankan) + ekstensi Expo Tools dan EditorConfig |
| Akun | Akses ke repo GitHub dan nilai `EXPO_PUBLIC_*` dari maintainer |

Cek versi:

```bash
node -v
npm -v
git --version
```

Jika Node.js terlalu lama, `npm install` akan berhenti karena `engine-strict`
di `.npmrc`. Itu disengaja agar masalah versi ketahuan lebih awal.

## 2. Pasang Node.js

### Windows

Pilihan termudah:

```powershell
winget install OpenJS.NodeJS.LTS
```

Atau unduh installer LTS dari <https://nodejs.org>. Tutup dan buka ulang
terminal setelah instalasi, lalu cek `node -v`.

Jika memakai nvm-windows, pasang Node 22 lalu `nvm use 22`. File `.nvmrc`
berisi `22` sebagai acuan.

### macOS / Linux

Gunakan installer dari <https://nodejs.org>, atau salah satu version manager:

```bash
# nvm (macOS/Linux)
nvm install 22
nvm use 22

# atau fnm
fnm install 22
fnm use 22
```

Homebrew juga bisa dipakai (`brew install node@22`), tetapi pastikan binary
Node 22 benar-benar aktif sebelum menjalankan `npm install`.

## 3. Konfigurasi Git (khusus Windows, disarankan)

Buka PowerShell:

```powershell
git config --global core.longpaths true
git config --global core.autocrlf false
```

- `core.longpaths` menghindari error path terlalu panjang saat `npm install`.
- Repo ini sudah punya `.gitattributes` yang memaksa **LF** untuk file teks.
  Jangan mengubah line ending secara manual; biarkan Git yang mengatur.

Jika `npm` diblokir PowerShell dengan pesan `npm.ps1 cannot be loaded`, jalankan:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Lalu buka terminal baru.

## 4. Clone, install, dan isi environment

Semua OS:

```bash
git clone https://github.com/masrulhadi/seumula-project.git
cd seumula-project
npm install
npm run setup
```

`npm run setup` adalah pengganti `cp` yang aman di Windows:

- membuat `.env.local` dari `.env.example` jika belum ada;
- **tidak menimpa** `.env.local` yang sudah berisi nilai;
- memeriksa dua variabel wajib dan memberi tahu jika masih kosong.

Setelah itu buka `.env.local` dan isi:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Nilai bisa diminta ke maintainer repo. Keduanya adalah kunci **publik**;
yang tidak boleh di-commit adalah file `.env.local` itu sendiri.

Jika ingin menyalin manual:

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

```bash
# macOS / Linux
cp .env.example .env.local
```

## 5. Menyiapkan database (sekali saja)

Database dikelola lewat dashboard Supabase. Satu anggota (Anggota 1) cukup
menjalankan [`supabase/schema.sql`](../supabase/schema.sql) di
**Supabase Dashboard > SQL Editor**. Skema bersifat idempotent, jadi aman
dijalankan ulang.

Anggota lain tidak perlu menjalankan ulang skema; cukup memakai nilai
`EXPO_PUBLIC_*` yang sama. Untuk mengelola database, minta akses dashboard
ke maintainer.

### Mengundang anggota ke Supabase

1. Buka **Supabase Dashboard > Organization > Team** (atau pengaturan
   organisasi), lalu pilih **Invite**.
2. Masukkan **email akun Supabase** anggota (bukan username GitHub).
3. Pilih role **Developer** untuk anggota yang perlu SQL Editor, database,
   Auth, atau Storage. Role ini tidak bisa mengubah pengaturan project dan
   billing.
4. Kirim undangan; tautan berlaku **24 jam**. Minta anggota segera menerima.
5. Setelah diterima, pastikan project `sttccgcwkrkfgothpygo` terlihat.

Role *Read-only* dan *No-access* hanya tersedia di plan Team/Enterprise.
Jangan membagikan **service_role key**; aplikasi hanya memakai
publishable/anon key di `.env.local`.

## 6. Menjalankan aplikasi

```bash
npm start        # dev server Expo, pilih platform di terminal
npm run web      # langsung ke browser
npm run android  # emulator/HP Android
npm run ios      # simulator iOS (hanya macOS)
```

- **Web** bisa dites di semua OS.
- **Android** bisa memakai emulator Android Studio atau HP fisik dengan
  aplikasi **Expo Go**.
- **iOS simulator** hanya tersedia di macOS. Pengguna Windows tetap bisa
  menguji di iPhone fisik memakai Expo Go dan scan QR dari `npm start`.
- Jika HP tidak bisa terhubung ke dev server (firewall/jaringan kampus),
  jalankan `npx expo start --tunnel`.

Tekan `a` di terminal Expo untuk membuka Android, `w` untuk web, atau scan QR
memakai Expo Go.

## 7. Sebelum membuka Pull Request

```bash
npm run check      # lint + typecheck
npm run build:web  # memastikan bundle web tetap bisa dibuat
npm run doctor     # diagnosa dependency/config Expo
```

Semua harus bersih. CI GitHub juga menjalankan `lint`, `typecheck`, dan
`windows-checks` (Windows Server) untuk menangkap masalah khusus Windows.

## 8. Masalah umum

| Gejala | Penyebab / solusi |
| --- | --- |
| `npm.ps1 cannot be loaded` | Ubah execution policy seperti bagian 3, buka terminal baru |
| `EBADENGINE` saat `npm install` | Node.js tidak didukung; pasang Node 22.13+/24.3+/26+ |
| `ENOENT` / path terlalu panjang di Windows | Aktifkan `core.longpaths`, pindahkan repo ke path pendek, mis. `C:\dev\seumula-project` |
| Diff berisi seluruh file karena CRLF | Jangan ubah line ending; pastikan `.gitattributes` ikut ter-checkout, lalu `git add --renormalize .` |
| `Supabase belum dikonfigurasi` | `.env.local` belum ada/kosong; jalankan `npm run setup` lalu isi nilainya |
| HP tidak terhubung ke Expo | Pastikan satu jaringan, atau `npx expo start --tunnel` |
| Emulator Android tidak terdeteksi | Jalankan emulator dulu, cek `adb devices`, atau pakai HP fisik + Expo Go |
| `npm run ios` gagal di Windows | Normal; iOS hanya macOS. Gunakan iPhone + Expo Go atau minta anggota macOS menguji |
| Perubahan tidak muncul di web | Hentikan dev server, jalankan ulang `npm run web` |

## 9. Aturan lintas OS untuk kontributor

- Jangan menambahkan perintah shell khusus OS (`cp`, `rm`, `export`, `chmod`,
  `&&` yang rumit) ke `package.json`. Jika butuh skrip, buat Node script di
  `scripts/` seperti `scripts/setup.mjs`.
- Gunakan `npm run setup`, bukan `cp`, untuk menyiapkan environment.
- Jangan mengubah line ending manual. Repo memakai LF lewat `.gitattributes`.
- Import file selalu memakai alias `@/...` atau path relatif dengan `/`;
  jangan menulis pemisah path Windows (`\`) di kode.
- Jika menambah dependensi native, jalankan `npx expo install <package>`
  (bukan `npm install` langsung) agar versinya cocok dengan SDK 58.
