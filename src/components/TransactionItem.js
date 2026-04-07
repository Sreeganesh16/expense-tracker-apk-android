import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAppTheme } from "../hooks/useAppTheme";
import { formatCurrency, formatDate } from "../utils/formatters";

const TransactionItem = ({ item, currency, onDelete }) => {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.left}>
        <View
          style={[
            styles.badge,
            { backgroundColor: item.type === "expense" ? colors.accent : colors.success }
          ]}
        />
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.category, { color: colors.text }]}>{item.category}</Text>
            <Text style={[styles.scope, { color: colors.violet, backgroundColor: colors.violetSoft }]}>
              {item.scope || "Personal"}
            </Text>
          </View>
          <Text style={[styles.note, { color: colors.textMuted }]} numberOfLines={1}>
            {item.note || "No note"}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {formatDate(item.date)} • {item.source || "manual"}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text
          style={[
            styles.amount,
            { color: item.type === "expense" ? colors.danger : colors.success }
          ]}
        >
          {item.type === "expense" ? "-" : "+"}
          {formatCurrency(item.amount, currency)}
        </Text>
        <Pressable onPress={() => onDelete(item.id)}>
          <Text style={[styles.delete, { color: colors.primary }]}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1
  },
  left: {
    flex: 1,
    flexDirection: "row",
    gap: 12
  },
  badge: {
    width: 10,
    height: "100%",
    borderRadius: 99
  },
  content: {
    flex: 1,
    gap: 4
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center"
  },
  category: {
    fontSize: 15,
    fontWeight: "700"
  },
  scope: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700"
  },
  note: {
    fontSize: 13
  },
  meta: {
    fontSize: 12
  },
  right: {
    alignItems: "flex-end",
    justifyContent: "space-between"
  },
  amount: {
    fontSize: 15,
    fontWeight: "800"
  },
  delete: {
    fontSize: 12,
    fontWeight: "700"
  }
});

export default TransactionItem;
