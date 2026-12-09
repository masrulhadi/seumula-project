import { FeaturePlaceholder } from "@/components/ui";

export default function EncyclopediaScreen() {
  return (
    <FeaturePlaceholder
      icon="book-outline"
      title="Ensiklopedia"
      description="Rujukan cepat kebutuhan cahaya, air, pupuk, dan kelembapan untuk tanaman hias populer."
      owner="Anggota 4"
      points={[
        "Katalog 15 tanaman dengan pencarian nama umum atau ilmiah.",
        "Detail perawatan termasuk status aman untuk hewan peliharaan.",
        "Tombol tambahkan ke kebun yang mengisi form tanaman otomatis.",
      ]}
    />
  );
}
