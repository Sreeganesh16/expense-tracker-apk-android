import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CustomButton from "../components/CustomButton";
import { useAppTheme } from "../hooks/useAppTheme";
import { usePermissions } from "../hooks/usePermissions";
import { useTransactions } from "../hooks/useTransactions";

const SettingsScreen = () => {
  const { colors, themeMode } = useAppTheme();
  const insets = useSafeAreaInsets();
  const {
    categories,
    settings,
    addCategory,
    removeCategory,
    updateSettings,
    exportTransactions,
    ingestSms,
    ingestNotification
  } = useTransactions();
  const { smsSupported, notificationListenerSupported } = usePermissions();
  const [newCategory, setNewCategory] = useState("");
  const [sampleSms, setSampleSms] = useState("Rs 249 paid to Swiggy via UPI");
  const [sampleNotification, setSampleNotification] = useState(
    "PhonePe Payment successful Rs 245 paid to Uber Ref 123456789"
  );

  const onAddCategory = async () => {
    if (!newCategory.trim()) return;
    await addCategory(newCategory);
    setNewCategory("");
  };

  const onExport = async () => {
    const csv = exportTransactions();

    if (Platform.OS === "web") {
      Alert.alert("Export ready", "Use the Android app to share the export file directly.");
      return;
    }

    const fileUri = `${FileSystem.cacheDirectory}expense-tracker-export.csv`;
    await FileSystem.writeAsStringAsync(fileUri, csv, {
      encoding: FileSystem.EncodingType.UTF8
    });

    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert("Sharing unavailable", "The export file was created but cannot be shared here.");
      return;
    }

    await Sharing.shareAsync(fileUri, {
      mimeType: "text/csv",
      dialogTitle: "Export budget sheet"
    });
  };

  const runSmsDemo = async () => {
    const result = await ingestSms(sampleSms);
    Alert.alert(
      result ? "Parsed successfully" : "No transaction detected",
      result ? "A transaction was created from the SMS parser." : "Try a clearer bank-style message."
    );
  };

  const runNotificationDemo = async () => {
    const result = await ingestNotification({
      title: "Payment Alert",
      text: sampleNotification,
      appPackage: "com.phonepe.app",
      postedAt: new Date().toISOString()
    });

    Alert.alert(
      result ? "Parsed successfully" : "No transaction detected",
      result
        ? "A transaction was created from the notification parser."
        : "Try a payment or received notification with an amount."
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 12) + 4 }
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Automation, categories, export, and theme.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance</Text>
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>Dark mode</Text>
            <Text style={[styles.rowText, { color: colors.textMuted }]}>
              Switch between light and dark themes.
            </Text>
          </View>
          <Switch
            value={themeMode === "dark"}
            onValueChange={(value) => updateSettings({ themeMode: value ? "dark" : "light" })}
            trackColor={{ true: colors.primaryMuted }}
            thumbColor={themeMode === "dark" ? colors.primary : "#CDD5E1"}
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Automation</Text>
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>SMS parsing</Text>
            <Text style={[styles.rowText, { color: colors.textMuted }]}>
              {smsSupported
                ? "Parse bank and UPI style messages into entries."
                : "Not available on iOS in this Expo scaffold."}
            </Text>
          </View>
          <Switch
            disabled={!smsSupported}
            value={settings.enableSmsAutomation}
            onValueChange={(value) => updateSettings({ enableSmsAutomation: value })}
            trackColor={{ true: colors.primaryMuted }}
            thumbColor={settings.enableSmsAutomation ? colors.primary : "#CDD5E1"}
          />
        </View>
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>Notification parsing</Text>
            <Text style={[styles.rowText, { color: colors.textMuted }]}>
              {notificationListenerSupported
                ? "Parse supported payment app alerts."
                : "Hidden behind platform support for now."}
            </Text>
          </View>
          <Switch
            disabled={!notificationListenerSupported}
            value={settings.enableNotificationAutomation}
            onValueChange={(value) => updateSettings({ enableNotificationAutomation: value })}
            trackColor={{ true: colors.primaryMuted }}
            thumbColor={settings.enableNotificationAutomation ? colors.primary : "#CDD5E1"}
          />
        </View>
        {Platform.OS === "android" ? (
          <>
            <TextInput
              value={sampleSms}
              onChangeText={setSampleSms}
              style={[styles.textArea, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]}
              multiline
              placeholderTextColor={colors.textMuted}
            />
            <CustomButton label="Test SMS parser" onPress={runSmsDemo} variant="secondary" />
            <TextInput
              value={sampleNotification}
              onChangeText={setSampleNotification}
              style={[styles.textArea, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]}
              multiline
              placeholderTextColor={colors.textMuted}
            />
            <CustomButton label="Test notification parser" onPress={runNotificationDemo} variant="secondary" />
          </>
        ) : null}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Categories</Text>
        <TextInput
          value={newCategory}
          onChangeText={setNewCategory}
          placeholder="Add custom category"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]}
        />
        <CustomButton label="Add category" onPress={onAddCategory} />
        <View style={styles.tags}>
          {categories.map((item) => (
            <Text
              key={item}
              onPress={() => {
                if (categories.length === 1) {
                  Alert.alert("Keep one category", "At least one category should remain.");
                  return;
                }
                removeCategory(item);
              }}
              style={[styles.tag, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]}
            >
              {item} x
            </Text>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Data</Text>
        <Text style={[styles.rowText, { color: colors.textMuted }]}>
          Export rows in your budget sheet format with scope included.
        </Text>
        <CustomButton label="Export data" onPress={onExport} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 104
  },
  header: { gap: 6 },
  title: {
    fontSize: 28,
    fontWeight: "800"
  },
  subtitle: {
    lineHeight: 20
  },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    gap: 14
  },
  cardTitle: {
    fontWeight: "800",
    fontSize: 17
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center"
  },
  rowContent: {
    flex: 1,
    gap: 4
  },
  rowTitle: {
    fontWeight: "700"
  },
  rowText: {
    lineHeight: 20
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  textArea: {
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 90,
    textAlignVertical: "top",
    padding: 14
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    overflow: "hidden",
    borderWidth: 1
  }
});

export default SettingsScreen;
