import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { colors, radius, spacing } from "./theme";
import type { IconName } from "./theme";

type InputProps = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string | null;
  isPassword?: boolean;
  leftIcon?: IconName;
  containerStyle?: StyleProp<ViewStyle>;
};

export function Input({
  label,
  hint,
  error,
  isPassword = false,
  leftIcon,
  containerStyle,
  style,
  editable = true,
  ...rest
}: InputProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.field, error ? styles.fieldError : null]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={colors.textSubtle}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          {...rest}
          editable={editable}
          secureTextEntry={isPassword ? !passwordVisible : rest.secureTextEntry}
          placeholderTextColor={colors.textSubtle}
          style={[styles.input, leftIcon ? styles.inputWithIcon : null, style]}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible
                ? "Sembunyikan kata sandi"
                : "Tampilkan kata sandi"
            }
            hitSlop={8}
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.toggle}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  field: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  inputWithIcon: {
    paddingLeft: spacing.sm,
  },
  leftIcon: {
    marginLeft: spacing.lg,
  },
  toggle: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  error: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.danger,
  },
});
