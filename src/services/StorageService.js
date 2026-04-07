import AsyncStorage from "@react-native-async-storage/async-storage";

import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, STORAGE_KEYS } from "../utils/constants";

const parseStoredJson = async (key, fallback) => {
  const value = await AsyncStorage.getItem(key);
  return value ? JSON.parse(value) : fallback;
};

export const StorageService = {
  async hydrate() {
    const [transactions, settings, categories] = await Promise.all([
      parseStoredJson(STORAGE_KEYS.transactions, []),
      parseStoredJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
      parseStoredJson(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)
    ]);

    return { transactions, settings, categories };
  },

  async saveTransactions(transactions) {
    await AsyncStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  },

  async saveSettings(settings) {
    await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  },

  async saveCategories(categories) {
    await AsyncStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }
};
