import { Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../lib/supabase";

type KopiId = number | string;

type Kopi = {
  id: KopiId;
  nama: string;
  asal_daerah: string;
  harga: number;
  created_at: string;
};

const colors = {
  background: "#F7F3EE",
  card: "#FFFFFF",
  border: "#E7DED4",
  primary: "#6F4E37",
  accent: "#B08968",
  text: "#2B2118",
  muted: "#7A6A5C",
  danger: "#B3261E",
  input: "#FBF8F4",
};

const NAMA_BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatRupiah(value: number) {
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function formatTanggal(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return `${date.getDate()} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

export default function Index() {
  const [daftarKopi, setDaftarKopi] = useState<Kopi[]>([]);
  const [nama, setNama] = useState("");
  const [asalDaerah, setAsalDaerah] = useState("");
  const [harga, setHarga] = useState("");
  const [editingId, setEditingId] = useState<KopiId | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanInfo, setPesanInfo] = useState<string | null>(null);
  const [kataKunci, setKataKunci] = useState("");

  const fetchKopi = useCallback(async () => {
    const { data, error } = await supabase
      .from("kopi")
      .select("id, nama, asal_daerah, harga, created_at")
      .order("created_at", { ascending: false });

    return { data: (data ?? []) as Kopi[], error };
  }, []);

  const ambilData = useCallback(
    async (mode: "awal" | "refresh" = "awal") => {
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setPesanError(null);

      const { data, error } = await fetchKopi();

      if (error) {
        setPesanError(`Gagal memuat data: ${error.message}`);
      } else {
        setDaftarKopi(data);
      }

      if (mode === "refresh") {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    },
    [fetchKopi],
  );

  useEffect(() => {
    let aktif = true;

    void fetchKopi().then(({ data, error }) => {
      if (!aktif) return;

      if (error) {
        setPesanError(`Gagal memuat data: ${error.message}`);
      } else {
        setDaftarKopi(data);
      }
      setLoading(false);
    });

    return () => {
      aktif = false;
    };
  }, [fetchKopi]);

  const kunci = kataKunci.trim().toLocaleLowerCase("id-ID");
  const daftarTersaring = useMemo(
    () =>
      kunci
        ? daftarKopi.filter((item) =>
            `${item.nama} ${item.asal_daerah}`
              .toLocaleLowerCase("id-ID")
              .includes(kunci),
          )
        : daftarKopi,
    [daftarKopi, kunci],
  );

  function resetForm() {
    setNama("");
    setAsalDaerah("");
    setHarga("");
    setEditingId(null);
  }

  function mulaiEdit(item: Kopi) {
    setEditingId(item.id);
    setNama(item.nama);
    setAsalDaerah(item.asal_daerah);
    setHarga(String(item.harga));
    setPesanError(null);
    setPesanInfo(null);
  }

  async function simpan() {
    const namaBersih = nama.trim();
    const asalBersih = asalDaerah.trim();
    const hargaAngka = Number(harga.replace(/\D/g, ""));

    if (!namaBersih || !asalBersih) {
      setPesanError("Nama kopi dan asal daerah wajib diisi.");
      return;
    }
    if (!Number.isFinite(hargaAngka) || hargaAngka <= 0) {
      setPesanError("Harga harus berupa angka lebih dari 0.");
      return;
    }

    setSaving(true);
    setPesanError(null);
    setPesanInfo(null);

    const payload = {
      nama: namaBersih,
      asal_daerah: asalBersih,
      harga: hargaAngka,
    };

    const { error } = editingId
      ? await supabase.from("kopi").update(payload).eq("id", editingId)
      : await supabase.from("kopi").insert(payload);

    if (error) {
      setPesanError(`Gagal menyimpan: ${error.message}`);
    } else {
      setPesanInfo(
        editingId
          ? "Data kopi berhasil diperbarui."
          : "Kopi baru berhasil ditambahkan.",
      );
      resetForm();
      await ambilData();
    }

    setSaving(false);
  }

  async function hapus(id: KopiId, namaKopi: string) {
    setPesanError(null);
    setPesanInfo(null);

    const { error } = await supabase.from("kopi").delete().eq("id", id);

    if (error) {
      setPesanError(`Gagal menghapus: ${error.message}`);
      return;
    }

    if (editingId === id) {
      resetForm();
    }
    setPesanInfo(`"${namaKopi}" berhasil dihapus.`);
    await ambilData();
  }

  function konfirmasiHapus(item: Kopi) {
    if (Platform.OS === "web") {
      const setuju = window.confirm(`Hapus "${item.nama}" dari katalog?`);
      if (setuju) {
        void hapus(item.id, item.nama);
      }
      return;
    }

    Alert.alert("Hapus Kopi", `Yakin ingin menghapus "${item.nama}"?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => void hapus(item.id, item.nama),
      },
    ]);
  }

  const tombolNonaktif = saving || loading;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void ambilData("refresh")}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>SEUMULA · KATALOG</Text>
          <Text style={styles.title}>Kopi Aceh</Text>
          <Text style={styles.subtitle}>
            Kelola koleksi kopi Aceh langsung dari web atau mobile.
          </Text>
        </View>

        {pesanError ? (
          <View style={[styles.banner, styles.bannerError]}>
            <Text style={styles.bannerTextError}>{pesanError}</Text>
          </View>
        ) : null}
        {pesanInfo ? (
          <View style={[styles.banner, styles.bannerInfo]}>
            <Text style={styles.bannerTextInfo}>{pesanInfo}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {editingId ? "Perbarui Kopi" : "Tambah Kopi"}
          </Text>

          <Text style={styles.label}>Nama kopi</Text>
          <TextInput
            style={styles.input}
            value={nama}
            onChangeText={setNama}
            placeholder="Contoh: Kopi Gayo"
            placeholderTextColor="#A69687"
            autoCapitalize="words"
            editable={!saving}
          />

          <Text style={styles.label}>Asal daerah</Text>
          <TextInput
            style={styles.input}
            value={asalDaerah}
            onChangeText={setAsalDaerah}
            placeholder="Contoh: Aceh Tengah"
            placeholderTextColor="#A69687"
            autoCapitalize="words"
            editable={!saving}
          />

          <Text style={styles.label}>Harga (Rp)</Text>
          <TextInput
            style={styles.input}
            value={harga}
            onChangeText={(text) => setHarga(text.replace(/\D/g, ""))}
            placeholder="45000"
            placeholderTextColor="#A69687"
            keyboardType="number-pad"
            inputMode="numeric"
            editable={!saving}
          />

          <View style={styles.formActions}>
            <Pressable
              style={({ pressed }) => [
                styles.buttonPrimary,
                (pressed || tombolNonaktif) && styles.buttonPressed,
              ]}
              onPress={() => void simpan()}
              disabled={tombolNonaktif}
              accessibilityRole="button"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonPrimaryText}>
                  {editingId ? "Simpan Perubahan" : "Tambah Kopi"}
                </Text>
              )}
            </Pressable>

            {editingId ? (
              <Pressable
                style={({ pressed }) => [
                  styles.buttonSecondary,
                  pressed && styles.buttonPressed,
                ]}
                onPress={resetForm}
                disabled={saving}
                accessibilityRole="button"
              >
                <Text style={styles.buttonSecondaryText}>Batal</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Daftar Kopi</Text>
            <Text style={styles.sectionCount}>
              {daftarTersaring.length} dari {daftarKopi.length} item
            </Text>
          </View>
        </View>

        <TextInput
          style={styles.input}
          value={kataKunci}
          onChangeText={setKataKunci}
          placeholder="Cari nama atau asal daerah…"
          placeholderTextColor="#A69687"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
          accessibilityLabel="Cari kopi"
        />

        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Memuat data kopi…</Text>
          </View>
        ) : daftarKopi.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada kopi</Text>
            <Text style={styles.emptyText}>
              Tambahkan kopi pertama lewat formulir di atas.
            </Text>
          </View>
        ) : daftarTersaring.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Tidak ada hasil</Text>
            <Text style={styles.emptyText}>
              Tidak ada kopi yang cocok dengan “{kataKunci}”.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {daftarTersaring.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemTitleWrap}>
                    <Text style={styles.itemTitle}>{item.nama}</Text>
                    <Text style={styles.itemOrigin}>{item.asal_daerah}</Text>
                  </View>
                  <Text style={styles.itemPrice}>
                    {formatRupiah(item.harga)}
                  </Text>
                </View>

                <View style={styles.itemFooter}>
                  <Text style={styles.itemDate}>
                    Ditambahkan {formatTanggal(item.created_at)}
                  </Text>
                  <View style={styles.itemActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.chip,
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={() => mulaiEdit(item)}
                      disabled={saving}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [
                        styles.chip,
                        styles.chipDanger,
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={() => konfirmasiHapus(item)}
                      disabled={saving}
                      accessibilityRole="button"
                    >
                      <Text style={[styles.chipText, styles.chipDangerText]}>
                        Hapus
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Data tersimpan di Supabase · tabel public.kopi
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 880,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 16,
  },
  header: {
    gap: 6,
    marginBottom: 4,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: colors.accent,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    maxWidth: 600,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  banner: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  bannerError: {
    backgroundColor: "#FDECEA",
    borderColor: "#F3C4C0",
  },
  bannerInfo: {
    backgroundColor: "#EEF6EC",
    borderColor: "#CBE3C6",
  },
  bannerTextError: {
    fontSize: 14,
    color: colors.danger,
  },
  bannerTextInfo: {
    fontSize: 14,
    color: "#2F6B2A",
  },
  card: {
    padding: 18,
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardTitle: {
    marginBottom: 4,
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  label: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    fontSize: 16,
    color: colors.text,
  },
  formActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  buttonPrimary: {
    flexGrow: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  buttonPrimaryText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  buttonSecondary: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  buttonSecondaryText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.muted,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  sectionCount: {
    fontSize: 13,
    color: colors.muted,
  },
  list: {
    gap: 12,
  },
  itemCard: {
    padding: 16,
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  itemTitleWrap: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },
  itemOrigin: {
    fontSize: 13,
    color: colors.muted,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primary,
  },
  itemFooter: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  itemDate: {
    fontSize: 12,
    color: colors.muted,
  },
  itemActions: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
  },
  chipDanger: {
    borderColor: "#F0C9C5",
    backgroundColor: "#FDECEA",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  chipDangerText: {
    color: colors.danger,
  },
  emptyCard: {
    alignItems: "center",
    gap: 6,
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 28,
  },
  loadingText: {
    fontSize: 14,
    color: colors.muted,
  },
  footer: {
    alignItems: "center",
    paddingTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: colors.muted,
  },
});
