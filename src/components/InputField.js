import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { useAppTheme } from "../hooks/useAppTheme";

const InputField = ({ label, multiline = false, ...props }) => {
  const { colors } = useAppTheme();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        style={[
          styles.input,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          multiline && styles.multiline
        ]}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 8
  },
  label: {
    fontSize: 14,
    fontWeight: "600"
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top"
  }
});

export default InputField;
