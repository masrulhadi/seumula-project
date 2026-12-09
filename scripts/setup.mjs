/* global console, process */
// Setup lingkungan lokal yang sama untuk Windows, macOS, dan Linux.
// Jalankan: npm run setup
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const examplePath = resolve(root, ".env.example");
const localPath = resolve(root, ".env.local");
const requiredKeys = [
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
];

const [major, minor] = process.versions.node.split(".").map(Number);
const nodeSupported =
  (major === 22 && minor >= 13) ||
  (major === 24 && minor >= 3) ||
  major === 26 ||
  major >= 27;

console.log("Seumula - setup lingkungan lokal\n");

if (!nodeSupported) {
  console.log(
    `[!] Node.js ${process.versions.node} tidak didukung Expo SDK 58. ` +
      "Gunakan Node 22.13+, 24.3+, atau 26+.",
  );
}

if (!existsSync(examplePath)) {
  console.error("[!] .env.example tidak ditemukan. Jalankan dari root repo.");
  process.exit(1);
}

if (existsSync(localPath)) {
  console.log("[ok] .env.local sudah ada; tidak ditimpa.");
} else {
  copyFileSync(examplePath, localPath);
  console.log("[ok] .env.local dibuat dari .env.example.");
}

const values = new Map();
for (const rawLine of readFileSync(localPath, "utf8").split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) continue;
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (!match) continue;
  const value = match[2].trim().replace(/^(['"])(.*)\1$/, "$2");
  values.set(match[1], value);
}

const missing = requiredKeys.filter((key) => !values.get(key));
if (missing.length > 0) {
  console.log("\n[!] Lengkapi nilai berikut di .env.local:");
  for (const key of missing) console.log(`    ${key}=...`);
  console.log("\nAmbil dari Supabase Dashboard > Project Settings > API.");
  console.log("Jangan commit .env.local (sudah diabaikan Git).");
  process.exitCode = 1;
} else {
  console.log("[ok] Variabel Supabase wajib sudah terisi.");
  console.log("\nLangkah berikutnya:");
  console.log("  npm start        # pilih platform");
  console.log("  npm run web      # browser");
  console.log("  npm run check    # lint + typecheck");
}
