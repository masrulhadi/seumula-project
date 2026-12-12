/**
 * Foto katalog yang ikut dibundel bersama aplikasi (assets/catalog).
 * Dipakai lebih dulu agar kartu tetap menampilkan foto meskipun `image_url`
 * di database belum terisi atau CDN Wikimedia tidak dapat diakses.
 */const CATALOG_IMAGES: Record<string, number> = {
  "Aglaonema": require("../../assets/catalog/aglaonema.jpg"),
  "Anthurium": require("../../assets/catalog/anthurium.jpg"),
  "Aspidistra": require("../../assets/catalog/aspidistra.jpg"),
  "Calathea": require("../../assets/catalog/calathea.jpg"),
  "Dracaena": require("../../assets/catalog/dracaena.jpg"),
  "Echeveria": require("../../assets/catalog/echeveria.png"),
  "Ficus Lyrata": require("../../assets/catalog/ficus-lyrata.jpg"),
  "Fittonia": require("../../assets/catalog/fittonia.jpg"),
  "Haworthia": require("../../assets/catalog/haworthia.jpg"),
  "Hoya": require("../../assets/catalog/hoya.jpg"),
  "Jade Plant": require("../../assets/catalog/jade-plant.jpg"),
  "Kaktus Bintang": require("../../assets/catalog/kaktus-bintang.jpg"),
  "Kaktus Natal": require("../../assets/catalog/kaktus-natal.jpg"),
  "Kalanchoe": require("../../assets/catalog/kalanchoe.jpg"),
  "Karet Kebo": require("../../assets/catalog/karet-kebo.jpg"),
  "Kuping Gajah": require("../../assets/catalog/kuping-gajah.jpg"),
  "Lidah Buaya": require("../../assets/catalog/lidah-buaya.jpg"),
  "Lidah Mertua": require("../../assets/catalog/lidah-mertua.jpg"),
  "Maranta": require("../../assets/catalog/maranta.jpg"),
  "Monstera": require("../../assets/catalog/monstera.jpg"),
  "Peace Lily": require("../../assets/catalog/peace-lily.jpg"),
  "Peperomia": require("../../assets/catalog/peperomia.jpg"),
  "Phalaenopsis": require("../../assets/catalog/phalaenopsis.jpg"),
  "Philodendron": require("../../assets/catalog/philodendron.jpg"),
  "Pilea": require("../../assets/catalog/pilea.jpg"),
  "Sirih Gading": require("../../assets/catalog/sirih-gading.jpg"),
  "Spider Plant": require("../../assets/catalog/spider-plant.jpg"),
  "Syngonium": require("../../assets/catalog/syngonium.jpg"),
  "Tradescantia": require("../../assets/catalog/tradescantia.jpg"),
  "ZZ Plant": require("../../assets/catalog/zz-plant.jpg"),
};

export function catalogImage(commonName: string): number | null {
  return CATALOG_IMAGES[commonName] ?? null;
}
