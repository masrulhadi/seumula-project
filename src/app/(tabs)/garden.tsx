import { FeaturePlaceholder } from "@/components/ui";

export default function GardenScreen() {
  return (
    <FeaturePlaceholder
      icon="leaf-outline"
      title="Kebun Saya"
      description="Koleksi tanaman rumahanmu, lengkap dengan jadwal perawatan dan riwayat perkembangannya."
      owner="Anggota 1"
      points={[
        "Tambah tanaman dari katalog atau isi manual.",
        "Detail tanaman berisi jadwal, jurnal, dan tombol ubah/hapus.",
        "Foto tanaman diunggah ke Supabase Storage.",
      ]}
    />
  );
}
