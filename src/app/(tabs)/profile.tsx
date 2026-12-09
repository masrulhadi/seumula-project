import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";

import {
  Avatar,
  Button,
  Card,
  Screen,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { useAuthStore } from "@/stores/auth";

export default function ProfileScreen() {
  const session = useAuthStore((state) => state.session);
  const signOut = useAuthStore((state) => state.signOut);

  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const metadata = session?.user.user_metadata as
    | { username?: string }
    | undefined;
  const email = session?.user.email ?? "";
  const username =
    metadata?.username ?? email.split("@")[0] ?? "Pengguna Seumula";

  async function doSignOut() {
    setError(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (signOutError) {
      setError(errorMessage(signOutError, "Gagal keluar. Coba lagi."));
    } finally {
      setIsSigningOut(false);
    }
  }

  function confirmSignOut() {
    if (Platform.OS === "web") {
      if (
        typeof window !== "undefined" &&
        window.confirm("Keluar dari Seumula?")
      ) {
        void doSignOut();
      }
      return;
    }

    Alert.alert("Keluar?", "Kamu akan kembali ke layar masuk.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: () => void doSignOut(),
      },
    ]);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Avatar name={username} size={72} />
        <View style={styles.identity}>
          <Text style={styles.username}>@{username}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
        <View style={styles.badge}>
          <View style={styles.dot} />
          <Text style={styles.badgeText}>Masuk</Text>
        </View>
      </View>

      <Card>
        <Text style={styles.cardTitle}>Akun</Text>
        <View style={styles.row}>
          <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
          <Text style={styles.rowText}>{email}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={colors.textMuted}
          />
          <Text style={styles.rowText}>
            Sesi tersimpan dan diperbarui otomatis.
          </Text>
        </View>
      </Card>

      <Card tone="muted">
        <Text style={styles.noteTitle}>Profil publik segera hadir</Text>
        <Text style={styles.noteText}>
          Ubah username dan avatar, lalu lihat posting serta tanamanmu di
          halaman profil publik. Fitur ini dikerjakan Anggota 5.
        </Text>
      </Card>

      {error ? (
        <View style={styles.errorBox}>
          <Ionicons
            name="alert-circle-outline"
            size={18}
            color={colors.danger}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Button
        title="Keluar"
        variant="danger"
        onPress={confirmSignOut}
        loading={isSigningOut}
        disabled={isSigningOut}
        fullWidth
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  username: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  email: {
    fontSize: 13,
    color: colors.textMuted,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  rowText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },
});
