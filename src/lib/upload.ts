import { File } from "expo-file-system";
import { Platform } from "react-native";

import { supabase } from "@/lib/supabase";

export type UploadBucket = "plant-photos" | "avatars";

const MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
};

function extensionFromUri(uri: string): string {
  const clean = uri.split("?")[0]?.split("#")[0] ?? "";
  const extension = clean.split(".").pop()?.toLowerCase() ?? "";
  return extension in MIME_TYPES ? extension : "jpg";
}

async function readFile(uri: string): Promise<ArrayBuffer> {  // expo-file-system tidak mendukung web; di web ambil blob dari object URL.
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    return response.arrayBuffer();
  }

  const file = new File(uri);
  return file.arrayBuffer();
}

/**
 * Unggah foto ke Supabase Storage dan kembalikan URL publiknya.
 *
 * Jalur berkas selalu `<user_id>/<timestamp>.<ext>` agar cocok dengan policy
 * storage di `supabase/schema.sql` (pengguna hanya boleh menulis foldernya
 * sendiri).
 */
export async function uploadImage(
  bucket: UploadBucket,
  uri: string,
): Promise<string> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Kamu harus masuk dulu sebelum mengunggah foto.");
  }

  const extension = extensionFromUri(uri);
  const path = `${user.id}/${Date.now()}.${extension}`;

  let body: ArrayBuffer;
  try {
    body = await readFile(uri);
  } catch {
    throw new Error("Foto tidak bisa dibaca. Coba pilih foto lain.");
  }

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, body, {
      contentType: MIME_TYPES[extension] ?? "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    throw new Error("Gagal mengunggah foto. Periksa koneksi lalu coba lagi.");
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/** True jika foto sudah berupa URL Supabase (bukan file lokal yang perlu diunggah). */
export function isRemoteImage(uri: string | null | undefined): boolean {
  return Boolean(uri && /^https?:\/\//i.test(uri));
}
