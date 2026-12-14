import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Avatar,
  Button,
  Card,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { errorMessage } from "@/lib/errors";
import { getMyProfile } from "@/services/profiles";
import { useAuthStore } from "@/stores/auth";
import type { Profile } from "@/types/database";

function roleLabel(role: string): string | null {
  if (role === "admin") {
    return "Admin";
  }
  if (role === "moderator") {
    return "Moderator";
  }
  return null;
}

export default function ProfileScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const session = useAuthStore((state) => state.session);
  const signOut = useAuthStore((state) => state.signOut);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const email = session?.user.email ?? "";
  const displayName = profile?.display_name?.trim() || profile?.username || "";
  const staffLabel = profile ? roleLabel(profile.role) : null;

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat profil."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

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

  async function confirmSignOut() {
    const confirmed = await confirmAction(
      "Keluar?",
      "Kamu akan kembali ke layar masuk.",
      "Keluar",
    );

    if (confirmed) {
      void doSignOut();
    }
  }

  return (
    <Screen bottomInset={tabBarSpace}>
      {isLoading ? (
        <LoadingView message="Memuat profil…" />
      ) : error && !profile ? (
        <ErrorView message={error} onRetry={retry} />
      ) : profile ? (
        <View style={styles.content}>
          <View style={styles.header}>
            <Avatar uri={profile.avatar_url} name={displayName} size={72} />
            <View style={styles.identity}>
              <Text style={styles.displayName}>{displayName}</Text>
              <Text style={styles.username}>@{profile.username}</Text>
              <Text style={styles.email}>{email}</Text>
            </View>
          </View>

          <View style={styles.badges}>
            {staffLabel ? (
              <View style={styles.badge}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={13}
                  color={colors.primary}
                />
                <Text style={styles.badgeText}>{staffLabel}</Text>
              </View>
            ) : null}
            <View style={styles.badge}>
              <Ionicons
                name={profile.is_private ? "lock-closed-outline" : "globe-outline"}
                size={13}
                color={colors.primary}
              />
              <Text style={styles.badgeText}>
                {profile.is_private ? "Akun privat" : "Akun publik"}
              </Text>
            </View>
          </View>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Bio</Text>
            <Text style={profile.bio ? styles.bio : styles.bioEmpty}>
              {profile.bio ??
                "Belum ada bio. Tambahkan lewat Pengaturan akun."}
            </Text>
          </Card>

          <Button
            title="Pengaturan akun"
            onPress={() => router.push("/settings" as Href)}
            fullWidth
          />

          <Button
            title="Lihat profil publik"
            variant="secondary"
            onPress={() => router.push(`/user/${profile.id}`)}
            fullWidth
          />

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
            onPress={() => void confirmSignOut()}
            loading={isSigningOut}
            disabled={isSigningOut}
            fullWidth
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  displayName: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  username: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  email: {
    fontSize: 13,
    color: colors.textSubtle,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  card: {
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  bio: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
  },
  bioEmpty: {
    fontSize: 14,
    lineHeight: 21,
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
