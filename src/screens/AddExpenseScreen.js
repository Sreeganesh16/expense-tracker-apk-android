import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CustomButton from "../components/CustomButton";
import InputField from "../components/InputField";
import { useAppTheme } from "../hooks/useAppTheme";
import { useTransactions } from "../hooks/useTransactions";
import { formatDate } from "../utils/formatters";

const AddExpenseScreen = ({ navigation }) => {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { addTransaction, categories } = useTransactions();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState("expense");
  const [scope, setScope] = useState("Personal");
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState(categories[0] || "Miscellaneous");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const submit = async () => {
    if (!amount || Number.isNaN(Number(amount))) {
      Alert.alert("Invalid amount", "Please enter a valid number.");
      return;
    }

    await addTransaction({
      amount: Number(amount),
      note,
      type,
      scope,
      date: date.toISOString(),
      category,
      source: "manual"
    });

    navigation.goBack();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 12) + 4 }
      ]}
    >
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.primary }]}>Quick capture</Text>
        <Text style={[styles.title, { color: colors.text }]}>Add a new transaction</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Drop in the essentials and keep your balance updated in seconds.
        </Text>
      </View>

      <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <InputField
          label="Amount"
          keyboardType="numeric"
          placeholder="499.00"
          value={amount}
          onChangeText={setAmount}
        />

        <View style={[styles.segment, { backgroundColor: colors.surfaceMuted }]}>
          {["expense", "income"].map((item) => (
            <Pressable
              key={item}
              onPress={() => setType(item)}
              style={[styles.segmentButton, type === item && { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.segmentLabel, { color: type === item ? colors.text : colors.textMuted }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.categoryWrap}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Category</Text>
          <View style={styles.chips}>
            {categories.map((item) => (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: category === item ? colors.primaryMuted : colors.surfaceMuted,
                    borderColor: category === item ? colors.primary : colors.border
                  }
                ]}
              >
                <Text style={[styles.chipLabel, { color: colors.text }]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.categoryWrap}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Expense scope</Text>
          <View style={[styles.scopeCard, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
            <Text style={[styles.scopeText, { color: colors.textMuted }]}>
              {scope === "Personal" ? "Defaulting to personal spending." : "Marked as household spending."}
            </Text>
            <View style={[styles.segment, { backgroundColor: colors.background }]}>
              {["Personal", "Household"].map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setScope(item)}
                  style={[styles.segmentButton, scope === item && { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Text style={[styles.segmentLabel, { color: scope === item ? colors.text : colors.textMuted }]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <InputField
          label="Note"
          placeholder="Lunch, salary, electricity bill..."
          value={note}
          onChangeText={setNote}
          multiline
        />

        <Pressable onPress={() => setShowDatePicker(true)} style={[styles.dateButton, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Date</Text>
          <Text style={[styles.dateValue, { color: colors.text }]}>{formatDate(date)}</Text>
        </Pressable>

        {showDatePicker ? (
          <DateTimePicker
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            value={date}
            onChange={(_, selectedDate) => {
              setShowDatePicker(Platform.OS === "ios");
              if (selectedDate) setDate(selectedDate);
            }}
          />
        ) : null}

        <CustomButton label="Save transaction" onPress={submit} />
        <CustomButton label="Cancel" onPress={() => navigation.goBack()} variant="secondary" />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 40
  },
  hero: {
    gap: 8
  },
  kicker: {
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  title: {
    fontSize: 28,
    fontWeight: "800"
  },
  subtitle: {
    lineHeight: 22
  },
  formCard: {
    gap: 18,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1
  },
  segment: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 4
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "transparent"
  },
  segmentLabel: {
    fontWeight: "700",
    textTransform: "capitalize"
  },
  categoryWrap: {
    gap: 10
  },
  scopeCard: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1
  },
  scopeText: {
    lineHeight: 20
  },
  fieldLabel: {
    fontWeight: "600"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1
  },
  chipLabel: {},
  dateButton: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 4
  },
  dateValue: {}
});

export default AddExpenseScreen;
