import React, { createContext, useEffect, useMemo, useState } from "react";

import { handleIncomingNotification } from "../services/NotificationParser";
import { parseBankSms } from "../services/SmsParser";
import { StorageService } from "../services/StorageService";
import { categorizeTransaction } from "../utils/autoCategorization";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "../utils/constants";
import { buildExpenseSheetCsv } from "../utils/exporters";

export const AppContext = createContext(null);

const createTransaction = (payload) => ({
  id: payload.id || Date.now().toString(),
  amount: Number(payload.amount),
  category: payload.category,
  note: payload.note || "",
  date: payload.date || new Date().toISOString(),
  type: payload.type || "expense",
  source: payload.source || "manual",
  scope: payload.scope || "Personal"
});

export const AppProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const state = await StorageService.hydrate();
        setTransactions(state.transactions);
        setSettings({ ...DEFAULT_SETTINGS, ...state.settings });
        setCategories(state.categories.length ? state.categories : DEFAULT_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const persistTransactions = async (next) => {
    setTransactions(next);
    await StorageService.saveTransactions(next);
  };

  const hasSimilarAutoTransaction = (candidate) =>
    transactions.some((item) => {
      const sameAmount = Number(item.amount) === Number(candidate.amount);
      const sameType = item.type === candidate.type;
      const sameSource = item.source === candidate.source;
      const sameNote = (item.note || "").toLowerCase() === (candidate.note || "").toLowerCase();
      const itemTime = new Date(item.date).getTime();
      const candidateTime = new Date(candidate.date).getTime();
      const closeInTime = Math.abs(itemTime - candidateTime) <= 5 * 60 * 1000;

      return sameAmount && sameType && sameSource && sameNote && closeInTime;
    });

  const addTransaction = async (transactionPayload) => {
    const category =
      transactionPayload.category ||
      categorizeTransaction(transactionPayload.note || transactionPayload.description || "");

    const newTransaction = createTransaction({
      ...transactionPayload,
      category
    });

    if (
      (transactionPayload.source === "sms" || transactionPayload.source === "notification") &&
      hasSimilarAutoTransaction(newTransaction)
    ) {
      return null;
    }

    const updated = [newTransaction, ...transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    await persistTransactions(updated);
    return newTransaction;
  };

  const updateTransaction = async (id, changes) => {
    const updated = transactions.map((item) =>
      item.id === id ? { ...item, ...changes, amount: Number(changes.amount ?? item.amount) } : item
    );
    await persistTransactions(updated);
  };

  const deleteTransaction = async (id) => {
    const updated = transactions.filter((item) => item.id !== id);
    await persistTransactions(updated);
  };

  const addCategory = async (category) => {
    const next = Array.from(new Set([...categories, category.trim()])).filter(Boolean);
    setCategories(next);
    await StorageService.saveCategories(next);
  };

  const removeCategory = async (category) => {
    const next = categories.filter((item) => item !== category);
    setCategories(next);
    await StorageService.saveCategories(next);
  };

  const updateSettings = async (changes) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    await StorageService.saveSettings(next);
  };

  const ingestSms = async (smsBody) => {
    const parsed = parseBankSms(smsBody);
    if (!parsed) {
      return null;
    }

    return addTransaction(parsed);
  };

  const ingestNotification = async (notificationPayload) => {
    const parsed = handleIncomingNotification(notificationPayload);
    if (!parsed) {
      return null;
    }

    return addTransaction(parsed);
  };

  const exportTransactions = () => buildExpenseSheetCsv(transactions);

  const value = useMemo(
    () => ({
      transactions,
      categories,
      settings,
      loading,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      removeCategory,
      updateSettings,
      exportTransactions,
      ingestSms,
      ingestNotification
    }),
    [transactions, categories, settings, loading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
