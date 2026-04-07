import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BalanceCard from "../components/BalanceCard";
import CustomButton from "../components/CustomButton";
import TransactionItem from "../components/TransactionItem";
import { useAppTheme } from "../hooks/useAppTheme";
import { useTransactions } from "../hooks/useTransactions";

const HomeScreen = ({ navigation }) => {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { loading, transactions, summary, settings, deleteTransaction } = useTransactions();
  const openAddExpense = () => navigation.getParent()?.navigate("AddExpense");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + 4 }
        ]}
        data={transactions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.hero}>
              <View style={styles.heroCopy}>
                <Text style={[styles.title, { color: colors.text }]}>Expense Tracker</Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                  Clear totals, fast entry, and less clutter.
                </Text>
              </View>
              <CustomButton label="Add transaction" onPress={openAddExpense} />
            </View>

            <BalanceCard summary={summary} currency={settings.currency} />

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent activity</Text>
              <Text style={[styles.sectionMeta, { color: colors.textMuted }]}>
                {transactions.length} {transactions.length === 1 ? "entry" : "entries"}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TransactionItem
            item={item}
            currency={settings.currency}
            onDelete={deleteTransaction}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No transactions yet</Text>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Add your first expense or income to start tracking.
              </Text>
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    paddingBottom: 104
  },
  header: {
    gap: 16,
    marginBottom: 16
  },
  hero: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12
  },
  heroCopy: {
    flex: 1,
    gap: 6
  },
  title: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800"
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800"
  },
  sectionMeta: {
    fontSize: 13
  },
  empty: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800"
  },
  emptyText: {
    marginTop: 6,
    lineHeight: 20
  },
  separator: {
    height: 10
  }
});

export default HomeScreen;
