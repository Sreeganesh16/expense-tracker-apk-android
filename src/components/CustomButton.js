import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { useAppTheme } from "../hooks/useAppTheme";

const CustomButton = ({ label, onPress, variant = "primary", disabled = false }) => {
  const { colors } = useAppTheme();
  const secondary = variant === "secondary";

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary
          ? { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
          : { backgroundColor: colors.primary },
        disabled && styles.disabled
      ]}
    >
      <Text style={[styles.label, { color: secondary ? colors.text : colors.white }]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1
  },
  disabled: {
    opacity: 0.5
  },
  label: {
    fontWeight: "700",
    fontSize: 15
  }
});

export default CustomButton;
