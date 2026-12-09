import { Stack } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const colors = {
  background: "#F3F7F2",
  card: "#FFFFFF",
  border: "#DDE8DF",
  primary: "#2F6B4F",
  accent: "#7FA88B",
  text: "#1F2A24",
  muted: "#5F6F66",
  badge: "#E8F2EA",
};

const pilar = [
  {
    title: "Kebun Saya",
    description:
      "Koleksi tanaman rumahan, jadwal siram dan pupuk, plus riwayat perawatan.",
  },
  {
    title: "Komunitas",
    description:
      "Feed foto dan cerita, label Pamer / Tanya / Tips, komentar, dan suka.",
  },
  {
    title: "Ensiklopedia",
    description:
      "Katalog tanaman hias populer sebagai rujukan cahaya, air, dan pupuk.",
  },
];

export default function Index() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>SEUMULA</Text>
          <Text style={styles.title}>
            Kebun, komunitas, dan ensiklopedia tanaman.
          </Text>
          <Text style={styles.subtitle}>
            Media sosial khusus tanaman hias rumahan. Fondasi aplikasi sedang
            disiapkan; layar-layar fitur akan menyusul lewat PR masing-masing
            anggota.
          </Text>
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>STATUS LINGKUNGAN</Text>
          <Text style={styles.statusTitle}>Siap untuk mulai bekerja</Text>
          <View style={styles.checklist}>
            <Text style={styles.checkItem}>
              ✓ Environment lokal: `npm run setup`
            </Text>
            <Text style={styles.checkItem}>
              ✓ Database: `supabase/schema.sql`
            </Text>
            <Text style={styles.checkItem}>
              ✓ CI: lint + typecheck di Linux dan Windows
            </Text>
            <Text style={styles.checkItem}>
              → Berikutnya: PR fondasi Hari 1 (auth, tab, komponen UI dasar)
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          {pilar.map((item) => (
            <View key={item.title} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.badge}>Segera</Text>
              </View>
              <Text style={styles.cardText}>{item.description}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Dokumen tim</Text>
          <Text style={styles.footerText}>
            PRD: `PRD.md` · Kontrak: `CONTRACTS.md` · Alur Git:
            `GIT-WORKFLOW.md`
          </Text>
          <Text style={styles.footerText}>
            Setup Windows/macOS/Linux: `docs/SETUP.md`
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
    paddingTop: 32,
    paddingBottom: 48,
    gap: 18,
  },
  header: {
    gap: 8,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.accent,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    maxWidth: 620,
    fontSize: 15,
    lineHeight: 23,
    color: colors.muted,
  },
  statusCard: {
    gap: 10,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    color: colors.accent,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  checklist: {
    gap: 6,
    marginTop: 2,
  },
  checkItem: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
  },
  grid: {
    gap: 12,
  },
  card: {
    gap: 8,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  badge: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.badge,
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
  },
  footerCard: {
    gap: 6,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
  },
});
