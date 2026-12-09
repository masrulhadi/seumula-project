import { FeaturePlaceholder } from "@/components/ui";

export default function HomeScreen() {
  return (
    <FeaturePlaceholder
      icon="today-outline"
      title="Tugas Hari Ini"
      description="Pengingat menyiram, memupuk, dan merawat tanamanmu akan muncul di sini setiap hari."
      owner="Anggota 2"
      points={[
        "Daftar tugas dikelompokkan: terlambat, hari ini, dan mendatang.",
        "Tombol selesai menggeser jadwal berikutnya dan mencatat riwayat.",
        "Notifikasi lokal muncul di perangkat pada pukul 08.00.",
      ]}
    />
  );
}
