import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Button,
  Card,
  ChipSelect,
  Input,
  PhotoPicker,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { isRemoteImage, uploadImage } from "@/lib/upload";
import type { CreatePlantInput } from "@/services/plants";

export type PlantFormValues = {
  nickname: string;
  species_name: string;
  location_type: "terang" | "teduh" | null;
  photo_url: string | null;
  catalog_id: string | null;
};

type PlantFormProps = {
  initialValues?: Partial<PlantFormValues>;
  catalogName?: string | null;
  submitLabel?: string;
  onSubmit: (input: CreatePlantInput) => Promise<void>;
};

const LOCATION_OPTIONS = [
  { value: "terang" as const, label: "Terang", icon: "sunny-outline" as const },
  { value: "teduh" as const, label: "Teduh", icon: "moon-outline" as const },
];

export function PlantForm({
  initialValues,
  catalogName,
  submitLabel = "Simpan tanaman",
  onSubmit,
}: PlantFormProps) {
  const [nickname, setNickname] = useState(initialValues?.nickname ?? "");
  const [speciesName, setSpeciesName] = useState(
    initialValues?.species_name ?? "",
  );
  const [locationType, setLocationType] = useState<"terang" | "teduh" | null>(
    initialValues?.location_type ?? null,
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(
    initialValues?.photo_url ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit() {
    if (!nickname.trim()) {
      setError("Nama panggilan tanaman wajib diisi.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      let finalPhotoUrl = photoUrl;

      if (finalPhotoUrl && !isRemoteImage(finalPhotoUrl)) {
        finalPhotoUrl = await uploadImage("plant-photos", finalPhotoUrl);
      }

      await onSubmit({
        nickname: nickname.trim(),
        species_name: speciesName.trim() || null,
        location_type: locationType,
        photo_url: finalPhotoUrl,
        catalog_id: initialValues?.catalog_id ?? null,
      });
    } catch (submitError) {
      setError(errorMessage(submitError, "Gagal menyimpan tanaman."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      {catalogName ? (
        <Card tone="muted" style={styles.catalogCard}>
          <View style={styles.catalogRow}>
            <Ionicons name="book-outline" size={18} color={colors.primary} />
            <Text style={styles.catalogText}>
              Data diisi dari katalog: <Text style={styles.catalogName}>{catalogName}</Text>
            </Text>
          </View>
        </Card>
      ) : null}

      <Card style={styles.formCard}>
        <Input
          label="Nama panggilan"
          placeholder="mis. Monstera kesayangan"
          value={nickname}
          onChangeText={setNickname}
          editable={!isSaving}
          hint="Wajib. Nama ini yang tampil di kebun dan tugas harian."
        />

        <Input
          label="Spesies (opsional)"
          placeholder="mis. Monstera deliciosa"
          value={speciesName}
          onChangeText={setSpeciesName}
          editable={!isSaving}
        />

        <ChipSelect
          label="Lokasi (opsional)"
          options={LOCATION_OPTIONS}
          value={locationType}
          onChange={setLocationType}
        />

        <PhotoPicker
          label="Foto tanaman (opsional)"
          value={photoUrl}
          onChange={setPhotoUrl}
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
          title={submitLabel}
          onPress={() => void handleSubmit()}
          loading={isSaving}
          disabled={isSaving}
          fullWidth
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  catalogCard: {
    paddingVertical: spacing.md,
  },
  catalogRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  catalogText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  catalogName: {
    fontWeight: "700",
    color: colors.text,
  },
  formCard: {
    gap: spacing.lg,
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
