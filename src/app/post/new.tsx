import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Button,
  Card,
  ChipSelect,
  Input,
  PhotoPicker,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
  type ChipOption,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { isRemoteImage, uploadImage } from "@/lib/upload";
import { listMyPlants } from "@/services/plants";
import { createPost, type PostLabel } from "@/services/posts";
import type { UserPlant } from "@/types/database";

const LABELS: ChipOption<PostLabel>[] = [
  { value: "pamer", label: "Pamer", icon: "sparkles-outline" },
  { value: "tanya", label: "Tanya", icon: "help-circle-outline" },
  { value: "tips", label: "Tips", icon: "bulb-outline" },
];

const NO_PLANT = "none";

export default function NewPostScreen() {
  const router = useRouter();

  const [content, setContent] = useState("");
  const [label, setLabel] = useState<PostLabel | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [plantId, setPlantId] = useState<string>(NO_PLANT);

  const [plants, setPlants] = useState<UserPlant[]>([]);
  const [isLoadingPlants, setIsLoadingPlants] = useState(true);
  const [plantsError, setPlantsError] = useState<string | null>(null);
  const [plantsReloadKey, setPlantsReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    listMyPlants()
      .then((data) => {
        if (active) {
          setPlants(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setPlantsError(
            errorMessage(loadError, "Gagal memuat daftar tanaman."),
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingPlants(false);
        }
      });

    return () => {
      active = false;
    };
  }, [plantsReloadKey]);

  function retryPlants() {
    setPlantsError(null);
    setIsLoadingPlants(true);
    setPlantsReloadKey((key) => key + 1);
  }

  const plantOptions: ChipOption<string>[] = [
    { value: NO_PLANT, label: "Tanpa tanaman", icon: "leaf-outline" },
    ...plants.map((plant) => ({
      value: plant.id,
      label: plant.nickname,
      icon: "flower-outline" as const,
    })),
  ];

  async function handleSubmit() {
    if (!label) {
      setError("Pilih label posting: Pamer, Tanya, atau Tips.");
      return;
    }

    if (!content.trim()) {
      setError("Tulis isi posting terlebih dahulu.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      let finalPhoto = photoUrl;

      if (finalPhoto && !isRemoteImage(finalPhoto)) {
        finalPhoto = await uploadImage("plant-photos", finalPhoto);
      }

      await createPost({
        content,
        label,
        image_url: finalPhoto,
        user_plant_id: plantId === NO_PLANT ? null : plantId,
      });

      router.replace("/community");
    } catch (submitError) {
      setError(errorMessage(submitError, "Gagal membuat posting."));
      setIsSaving(false);
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title="Buat Posting"
        subtitle="Bagikan cerita tanamanmu"
        backTo="/community"
      />

      <Card style={styles.form}>
        <ChipSelect
          label="Label"
          options={LABELS}
          value={label}
          onChange={setLabel}
        />

        <Input
          label="Cerita"
          placeholder="Ceritakan kondisi tanamanmu, ajukan pertanyaan, atau bagikan tips…"
          value={content}
          onChangeText={setContent}
          editable={!isSaving}
          multiline
          maxLength={1000}
          numberOfLines={6}
          style={styles.textArea}
          hint={`${content.length}/1000 karakter`}
        />

        <PhotoPicker
          label="Foto (opsional)"
          value={photoUrl}
          onChange={setPhotoUrl}
          aspect={[4, 3]}
          hint="JPG atau PNG. Foto diunggah saat kamu memposting."
        />

        <ChipSelect
          label="Tautkan tanaman (opsional)"
          options={plantOptions}
          value={plantId}
          onChange={setPlantId}
        />

        {isLoadingPlants ? (
          <Text style={styles.muted}>Memuat daftar tanaman…</Text>
        ) : plantsError ? (
          <View style={styles.plantsError}>
            <Text style={styles.muted}>
              {plantsError} Posting tetap bisa dibuat tanpa tautan.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Muat ulang daftar tanaman"
              hitSlop={8}
              onPress={retryPlants}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.retryText}>Coba lagi</Text>
            </Pressable>
          </View>
        ) : plants.length === 0 ? (
          <Text style={styles.muted}>
            Belum ada tanaman di kebun. Posting tetap bisa dibuat tanpa tautan.
          </Text>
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
          title="Posting sekarang"
          onPress={() => void handleSubmit()}
          loading={isSaving}
          disabled={isSaving}
          fullWidth
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  textArea: {
    minHeight: 140,
    textAlignVertical: "top",
    paddingTop: spacing.md,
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
  muted: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  plantsError: {
    gap: spacing.xs,
  },
  retryText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
