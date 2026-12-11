import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Avatar,
  Button,
  Card,
  ErrorView,
  Input,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { errorMessage } from "@/lib/errors";
import { isRemoteImage, uploadImage } from "@/lib/upload";
import { getMyProfile, updateProfile } from "@/services/profiles";
import { useAuthStore } from "@/stores/auth";
import type { Profile } from "@/types/database";

const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;

export default function ProfileScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const session = useAuthStore((state) => state.session);
  const signOut = useAuthStore((state) => state.signOut);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [username, setUsername] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const email = session?.user.email ?? "";

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
          setUsername(data.username);
          setAvatarUri(data.avatar_url);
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

  async function pickAvatar() {
    setSavedMessage(null);
    setError(null);

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError("Izin akses galeri diperlukan untuk memilih avatar.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        if (asset?.uri) {
          setAvatarUri(asset.uri);
        }
      }
    } catch {
      setError("Gagal membuka galeri. Coba lagi.");
    }
  }

  async function saveProfile() {
    const clean = username.trim();

    if (clean.length < 3 || clean.length > 20) {
      setError("Username harus 3–20 karakter.");
      return;
    }

    if (!USERNAME_PATTERN.test(clean)) {
      setError("Username hanya boleh huruf, angka, titik, dan garis bawah.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setSavedMessage(null);

    try {
      let finalAvatar = avatarUri;

      if (finalAvatar && !isRemoteImage(finalAvatar)) {
        finalAvatar = await uploadImage("avatars", finalAvatar);
      }

      const updated = await updateProfile({
        username: clean,
        avatar_url: finalAvatar,
      });

      setProfile(updated);
      setUsername(updated.username);
      setAvatarUri(updated.avatar_url);
      setSavedMessage("Profil tersimpan.");
    } catch (saveError) {
      setError(errorMessage(saveError, "Gagal menyimpan profil."));
    } finally {
      setIsSaving(false);
    }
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
            <Avatar
              uri={avatarUri}
              name={profile.username}
              size={72}
            />
            <View style={styles.identity}>
              <Text style={styles.username}>@{profile.username}</Text>
              <Text style={styles.email}>{email}</Text>
            </View>
            <View style={styles.badge}>
              <View style={styles.dot} />
              <Text style={styles.badgeText}>Masuk</Text>
            </View>
          </View>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Edit profil</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ganti avatar"
              onPress={() => void pickAvatar()}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.avatarRow,
                pressed && styles.pressed,
              ]}
            >
              <Avatar uri={avatarUri} name={profile.username} size={56} />
              <View style={styles.avatarText}>
                <Text style={styles.avatarLabel}>Ganti avatar</Text>
                <Text style={styles.avatarHint}>
                  Ketuk untuk memilih dari galeri. Unggah saat menyimpan.
                </Text>
              </View>
              <Ionicons
                name="image-outline"
                size={20}
                color={colors.primary}
              />
            </Pressable>

            <Input
              label="Username"
              placeholder="mis. monstera_mas"
              value={username}
              onChangeText={setUsername}
              editable={!isSaving}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              hint="3–20 karakter, huruf/angka/titik/garis bawah."
            />

            {savedMessage ? (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.successText}>{savedMessage}</Text>
              </View>
            ) : null}

            <Button
              title="Simpan profil"
              onPress={() => void saveProfile()}
              loading={isSaving}
              disabled={isSaving || !username.trim()}
              fullWidth
            />
          </Card>

          <Card style={styles.card}>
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
  card: {
    gap: spacing.md,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  avatarText: {
    flex: 1,
    gap: 2,
  },
  avatarLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  avatarHint: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.7,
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
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    color: colors.primary,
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
