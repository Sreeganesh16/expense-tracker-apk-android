import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppTheme } from "../hooks/useAppTheme";
import { formatCurrency } from "../utils/formatters";

const BalanceCard = ({ summary, currency }) => {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow }]}>
      <Text style={[styles.eyebrow, { color: colors.textMuted }]}>Balance</Text>
      <Text style={[styles.balance, { color: colors.text }]}>{formatCurrency(summary.balance, currency)}</Text>
      <View style={styles.row}>
        <View style={[styles.metric, { backgroundColor: colors.successSoft }]}>
          <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Income</Text>
          <Text style={[styles.metricValue, { color: colors.success }]}>
            {formatCurrency(summary.income, currency)}
          </Text>
        </View>
        <View style={[styles.metric, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Expense</Text>
          <Text style={[styles.metricValue, { color: colors.accent }]}>
            {formatCurrency(summary.expense, currency)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  balance: {
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16
  },
  metric: {
    flex: 1,
    borderRadius: 18,
    padding: 14
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "600"
  },
  metricValue: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "800"
  }
});

export default BalanceCard;
