import { Platform } from "react-native";

export const usePermissions = () => {
  const isAndroid = Platform.OS === "android";

  return {
    isAndroid,
    smsSupported: isAndroid,
    notificationListenerSupported: isAndroid,
    requestAutomationPermissions: async () => ({
      sms: isAndroid,
      notifications: isAndroid
    })
  };
};
