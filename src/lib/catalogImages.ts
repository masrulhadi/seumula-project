/**
 * Foto katalog yang ikut dibundel bersama aplikasi (assets/catalog).
 *
 * Foto dipakai lebih dulu agar kartu selalu menampilkan gambar nyata meskipun
 * kolom `image_url` di database masih kosong atau CDN foto sedang tidak dapat
 * diakses. Kunci utama adalah nama ilmiah; nama umum dipakai sebagai cadangan.
 */
const BY_SCIENTIFIC_NAME: Record<string, number> = {
  "saintpaulia ionantha": require("../../assets/catalog/saintpaulia-ionantha.jpg"),
  "aglaonema modestum": require("../../assets/catalog/aglaonema-modestum.jpg"),
  "anthurium andraeanum": require("../../assets/catalog/anthurium.jpg"),
  "dypsis lutescens": require("../../assets/catalog/dypsis-lutescens.jpg"),
  "nephrolepis exaltata": require("../../assets/catalog/nephrolepis-exaltata.png"),
  "calathea orbifolia": require("../../assets/catalog/calathea.jpg"),
  "aspidistra elatior": require("../../assets/catalog/aspidistra.jpg"),
  "pilea involucrata": require("../../assets/catalog/pilea-involucrata.jpg"),
  "hoya carnosa": require("../../assets/catalog/hoya.jpg"),
  "schlumbergera bridgesii": require("../../assets/catalog/kaktus-natal.jpg"),
  "ficus elastica": require("../../assets/catalog/karet-kebo.jpg"),
  "howea forsteriana": require("../../assets/catalog/howea-forsteriana.jpg"),
  "alocasia amazonica": require("../../assets/catalog/kuping-gajah.jpg"),
  "aloe vera": require("../../assets/catalog/lidah-buaya.jpg"),
  "sansevieria trifasciata": require("../../assets/catalog/lidah-mertua.jpg"),
  "aeschynanthus radicans": require("../../assets/catalog/aeschynanthus-radicans.jpg"),
  "monstera deliciosa": require("../../assets/catalog/monstera.jpg"),
  "phalaenopsis amabilis": require("../../assets/catalog/phalaenopsis.jpg"),
  "fittonia albivenis": require("../../assets/catalog/fittonia.jpg"),
  "araucaria heterophylla": require("../../assets/catalog/araucaria-heterophylla.jpg"),
  "chamaedorea elegans": require("../../assets/catalog/chamaedorea-elegans.jpg"),
  "spathiphyllum wallisii": require("../../assets/catalog/peace-lily.jpg"),
  "peperomia obtusifolia": require("../../assets/catalog/peperomia.jpg"),
  "philodendron hederaceum": require("../../assets/catalog/philodendron.jpg"),
  "pilea cadierei": require("../../assets/catalog/pilea.jpg"),
  "hypoestes phyllostachya": require("../../assets/catalog/hypoestes-phyllostachya.jpg"),
  "maranta leuconeura": require("../../assets/catalog/maranta.jpg"),
  "epipremnum aureum": require("../../assets/catalog/sirih-gading.jpg"),
  "chlorophytum comosum": require("../../assets/catalog/spider-plant.jpg"),
  "zamioculcas zamiifolia": require("../../assets/catalog/zz-plant.jpg"),
};

const BY_COMMON_NAME: Record<string, number> = {
  "african violet": require("../../assets/catalog/saintpaulia-ionantha.jpg"),
  aglaonema: require("../../assets/catalog/aglaonema-modestum.jpg"),
  anthurium: require("../../assets/catalog/anthurium.jpg"),
  "areca palm": require("../../assets/catalog/dypsis-lutescens.jpg"),
  "boston fern": require("../../assets/catalog/nephrolepis-exaltata.png"),
  calathea: require("../../assets/catalog/calathea.jpg"),
  "cast iron plant": require("../../assets/catalog/aspidistra.jpg"),
  "friendship plant": require("../../assets/catalog/pilea-involucrata.jpg"),
  hoya: require("../../assets/catalog/hoya.jpg"),
  "kaktus natal": require("../../assets/catalog/kaktus-natal.jpg"),
  "karet kebo": require("../../assets/catalog/karet-kebo.jpg"),
  "kentia palm": require("../../assets/catalog/howea-forsteriana.jpg"),
  "kuping gajah": require("../../assets/catalog/kuping-gajah.jpg"),
  "lidah buaya": require("../../assets/catalog/lidah-buaya.jpg"),
  "lidah mertua": require("../../assets/catalog/lidah-mertua.jpg"),
  "lipstick plant": require("../../assets/catalog/aeschynanthus-radicans.jpg"),
  monstera: require("../../assets/catalog/monstera.jpg"),
  "moth orchid": require("../../assets/catalog/phalaenopsis.jpg"),
  "nerve plant": require("../../assets/catalog/fittonia.jpg"),
  "norfolk island pine": require("../../assets/catalog/araucaria-heterophylla.jpg"),
  "parlor palm": require("../../assets/catalog/chamaedorea-elegans.jpg"),
  "peace lily": require("../../assets/catalog/peace-lily.jpg"),
  peperomia: require("../../assets/catalog/peperomia.jpg"),
  philodendron: require("../../assets/catalog/philodendron.jpg"),
  pilea: require("../../assets/catalog/pilea.jpg"),
  "polka dot plant": require("../../assets/catalog/hypoestes-phyllostachya.jpg"),
  "prayer plant": require("../../assets/catalog/maranta.jpg"),
  "sirih gading": require("../../assets/catalog/sirih-gading.jpg"),
  "spider plant": require("../../assets/catalog/spider-plant.jpg"),
  "zz plant": require("../../assets/catalog/zz-plant.jpg"),
};

function normalize(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

/**
 * Mengembalikan aset foto lokal yang cocok dengan tanaman, atau null bila
 * tanaman belum memiliki foto bawaan.
 */
export function catalogImage(item: {
  common_name: string;
  scientific_name?: string | null;
}): number | null {
  return (
    BY_SCIENTIFIC_NAME[normalize(item.scientific_name)] ??
    BY_COMMON_NAME[normalize(item.common_name)] ??
    null
  );
}
