import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppTheme } from "../hooks/useAppTheme";
import { useTransactions } from "../hooks/useTransactions";
import { formatCurrency, formatShortMonth } from "../utils/formatters";

const PERIOD_OPTIONS = ["7D", "30D", "Month", "Year"];
const FLOW_OPTIONS = ["All", "Expense", "Income"];

const isInPeriod = (dateValue, period) => {
  const date = new Date(dateValue);
  const now = new Date();
  const msInDay = 24 * 60 * 60 * 1000;

  if (period === "7D") return now.getTime() - date.getTime() <= 7 * msInDay;
  if (period === "30D") return now.getTime() - date.getTime() <= 30 * msInDay;
  if (period === "Month") {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
  return date.getFullYear() === now.getFullYear();
};

const AnalyticsScreen = () => {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { transactions, settings } = useTransactions();
  const [period, setPeriod] = useState("30D");
  const [flow, setFlow] = useState("Expense");

  const analytics = useMemo(() => {
    const filtered = transactions
      .filter((item) => isInPeriod(item.date, period))
      .filter((item) => (flow === "All" ? true : item.type === flow.toLowerCase()))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const total = filtered.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const average = filtered.length ? total / filtered.length : 0;

    const groupedByDay = filtered.reduce((acc, item) => {
      const key = formatShortMonth(item.date);
      acc[key] = (acc[key] || 0) + Number(item.amount || 0);
      return acc;
    }, {});

    const chart = Object.entries(groupedByDay).slice(-7).map(([label, value]) => ({ label, value }));
    const chartMax = Math.max(...chart.map((item) => item.value), 1);

    const categories = filtered.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
      return acc;
    }, {});

    const categoryBreakdown = Object.entries(categories)
      .map(([category, value]) => ({
        category,
        value,
        percent: total ? Math.round((value / total) * 100) : 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const now = new Date();
    const monthlyExpenseCategories = transactions
      .filter((item) => item.type === "expense")
      .filter((item) => {
        const date = new Date(item.date);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
        return acc;
      }, {});

    const monthlyCategoryBars = Object.entries(monthlyExpenseCategories)
      .map(([category, value]) => ({ category, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    const monthlyCategoryMax = Math.max(...monthlyCategoryBars.map((item) => item.value), 1);

    return {
      filtered,
      total,
      average,
      chart,
      chartMax,
      categoryBreakdown,
      monthlyCategoryBars,
      monthlyCategoryMax
    };
  }, [transactions, period, flow]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 12) + 4 }
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Filter your data and scan trends quickly.
        </Text>
      </View>

      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: colors.text }]}>Period</Text>
        <View style={styles.filterRow}>
          {PERIOD_OPTIONS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: period === item ? colors.primaryMuted : colors.surface,
                  borderColor: period === item ? colors.primary : colors.border
                }
              ]}
            >
              <Text style={[styles.filterText, { color: period === item ? colors.primary : colors.textMuted }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: colors.text }]}>Type</Text>
        <View style={styles.filterRow}>
          {FLOW_OPTIONS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFlow(item)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: flow === item ? colors.primaryMuted : colors.surface,
                  borderColor: flow === item ? colors.primary : colors.border
                }
              ]}
            >
              <Text style={[styles.filterText, { color: flow === item ? colors.primary : colors.textMuted }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={[styles.metricCard, { backgroundColor: colors.primaryMuted }]}>
          <Text style={[styles.metricTitle, { color: colors.textMuted }]}>Total</Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>{formatCurrency(analytics.total, settings.currency)}</Text>
        </View>
        <View style={[styles.metricCard, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.metricTitle, { color: colors.textMuted }]}>Average</Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>{formatCurrency(analytics.average, settings.currency)}</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Trend</Text>
        {analytics.chart.length ? (
          <>
            <View style={styles.chart}>
              {analytics.chart.map((item, index) => (
                <View key={`${item.label}-${index}`} style={styles.chartColumn}>
                  <View style={[styles.chartTrack, { backgroundColor: colors.surfaceMuted }]}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${Math.max((item.value / analytics.chartMax) * 100, 8)}%`,
                          backgroundColor: index % 2 === 0 ? colors.primary : colors.accent
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.chartLabel, { color: colors.textMuted }]}>{item.label}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.caption, { color: colors.textMuted }]}>
              {analytics.filtered.length} transactions in this view
            </Text>
          </>
        ) : (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>No data for the selected filters yet.</Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Top categories</Text>
        {analytics.categoryBreakdown.length ? (
          <View style={styles.categoryList}>
            {analytics.categoryBreakdown.map((item, index) => (
              <View key={item.category} style={styles.categoryRow}>
                <View style={styles.categoryHeader}>
                  <Text style={[styles.categoryTitle, { color: colors.text }]}>{item.category}</Text>
                  <Text style={[styles.categoryAmount, { color: colors.textMuted }]}>
                    {formatCurrency(item.value, settings.currency)}
                  </Text>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(item.percent, 6)}%`,
                        backgroundColor: index % 2 === 0 ? colors.violet : colors.success
                      }
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No category totals available for this filter set.
          </Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>This month by category</Text>
        {analytics.monthlyCategoryBars.length ? (
          <View style={styles.monthlyBars}>
            {analytics.monthlyCategoryBars.map((item, index) => (
              <View key={item.category} style={styles.monthlyBarRow}>
                <View style={styles.monthlyBarHeader}>
                  <Text style={[styles.categoryTitle, { color: colors.text }]} numberOfLines={1}>
                    {item.category}
                  </Text>
                  <Text style={[styles.categoryAmount, { color: colors.textMuted }]}>
                    {formatCurrency(item.value, settings.currency)}
                  </Text>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max((item.value / analytics.monthlyCategoryMax) * 100, 6)}%`,
                        backgroundColor: index % 2 === 0 ? colors.primary : colors.accent
                      }
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No expense data recorded for this month yet.
          </Text>
        )}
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
  filterGroup: { gap: 8 },
  filterLabel: {
    fontWeight: "700"
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1
  },
  filterText: {
    fontWeight: "700"
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12
  },
  metricCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16
  },
  metricTitle: {
    fontWeight: "700",
    fontSize: 12
  },
  metricValue: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: "800"
  },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    gap: 14
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800"
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    height: 180
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    gap: 8
  },
  chartTrack: {
    width: "100%",
    height: 140,
    justifyContent: "flex-end",
    borderRadius: 14,
    overflow: "hidden"
  },
  chartBar: {
    width: "100%",
    borderRadius: 14
  },
  chartLabel: {
    fontSize: 11,
    fontWeight: "600"
  },
  caption: {
    fontSize: 12
  },
  categoryList: {
    gap: 12
  },
  monthlyBars: {
    gap: 12
  },
  monthlyBarRow: {
    gap: 8
  },
  monthlyBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10
  },
  categoryRow: {
    gap: 8
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10
  },
  categoryTitle: {
    fontWeight: "700"
  },
  categoryAmount: {
    fontWeight: "700"
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 999
  },
  emptyText: {
    lineHeight: 20
  }
});

export default AnalyticsScreen;
