import { parseBankSms } from "./SmsParser";

const TARGET_APPS = [
  "com.google.android.apps.nbu.paisa.user",
  "com.phonepe.app",
  "net.one97.paytm",
  "in.org.npci.upiapp",
  "com.google.android.apps.walletnfcrel",
  "com.sbi.upi",
  "com.csam.icici.bank.imobile"
];

export const handleIncomingNotification = (notificationData) => {
  const { title, text, subText, appPackage, postedAt } = notificationData || {};

  if (!TARGET_APPS.includes(appPackage || "")) {
    return null;
  }

  const combinedMessage = [title, text, subText].filter(Boolean).join(" ");
  const parsed = parseBankSms(combinedMessage, postedAt);

  if (!parsed) {
    return null;
  }

  return {
    ...parsed,
    source: "notification"
  };
};
