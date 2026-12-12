import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

import {
  Avatar,
  Button,
  Card,
  ErrorView,
  Input,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { isRemoteImage, uploadImage } from "@/lib/upload";
import { normalizeUsername, usernameError } from "@/lib/username";
import { getMyProfile, updateProfile } from "@/services/profiles";
import type { Profile } from "@/types/database";

export default function SettingsScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((data) => {
        if (!active) {
          return;
        }
        setProfile(data);
        setUsername(data.username);
        setDisplayName(data.display_name ?? "");
        setBio(data.bio ?? "");
        setAvatarUri(data.avatar_url);
        setIsPrivate(data.is_private);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat pengaturan."));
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
    const cleanUsername = normalizeUsername(username);
    const invalidUsername = usernameError(cleanUsername);

    if (invalidUsername) {
      setError(invalidUsername);
      return;
    }

    const cleanDisplayName = displayName.trim();

    if (cleanDisplayName.length > 60) {
      setError("Nama tampilan maksimal 60 karakter.");
      return;
    }

    if (bio.trim().length > 300) {
      setError("Bio maksimal 300 karakter.");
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
        username: cleanUsername,
        display_name: cleanDisplayName,
        bio,
        avatar_url: finalAvatar,
        is_private: isPrivate,
      });

      setProfile(updated);
      setUsername(updated.username);
      setDisplayName(updated.display_name ?? "");
      setBio(updated.bio ?? "");
      setAvatarUri(updated.avatar_url);
      setIsPrivate(updated.is_private);
      setSavedMessage("Pengaturan tersimpan.");
    } catch (saveError) {
      setError(errorMessage(saveError, "Gagal menyimpan pengaturan."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar title="Pengaturan akun" backTo="/profile" />

      {isLoading ? (
        <LoadingView message="Memuat pengaturan…" />
      ) : error && !profile ? (
        <ErrorView message={error} onRetry={retry} />
      ) : profile ? (
        <View style={styles.content}>
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Foto profil</Text>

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
              <Avatar
                uri={avatarUri}
                name={displayName || profile.username}
                size={56}
              />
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
          </Card>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Profil</Text>

            <Input
              label="Username"
              placeholder="mis. monstera_mas"
              value={username}
              onChangeText={setUsername}
              editable={!isSaving}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              hint="3-20 karakter, huruf kecil/angka/garis bawah."
            />

            <Input
              label="Nama tampilan"
              placeholder="mis. Masrul Hadi"
              value={displayName}
              onChangeText={setDisplayName}
              editable={!isSaving}
              maxLength={60}
              hint="Opsional. Ditampilkan di profil dan posting."
            />

            <Input
              label="Bio"
              placeholder="Ceritakan sedikit tentang kebunmu"
              value={bio}
              onChangeText={setBio}
              editable={!isSaving}
              multiline
              numberOfLines={4}
              maxLength={300}
              textAlignVertical="top"
              style={styles.multiline}
              hint={`${bio.trim().length}/300 karakter.`}
            />
          </Card>

          <Card style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <Text style={styles.cardTitle}>Akun privat</Text>
                <Text style={styles.switchHint}>
                  Tanaman dan postingmu disembunyikan dari pengguna lain.
                  Profil, nama, dan bio tetap terlihat. Fitur mengikuti belum
                  tersedia, jadi konten tidak bisa dibuka siapa pun selain kamu.
                </Text>
              </View>
              <Switch
                value={isPrivate}
                onValueChange={setIsPrivate}
                disabled={isSaving}
                trackColor={{
                  false: colors.border,
                  true: colors.primarySoft,
                }}
                thumbColor={isPrivate ? colors.primary : colors.surface}
              />
            </View>
          </Card>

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
            title="Simpan pengaturan"
            onPress={() => void saveProfile()}
            loading={isSaving}
            disabled={isSaving || !username.trim()}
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
  multiline: {
    minHeight: 96,
    paddingTop: spacing.md,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  switchText: {
    flex: 1,
    gap: spacing.xs,
  },
  switchHint: {
    fontSize: 12,
    lineHeight: 18,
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
  pressed: {
    opacity: 0.7,
  },
});
