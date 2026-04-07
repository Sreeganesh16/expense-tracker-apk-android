import { categorizeTransaction } from "../utils/autoCategorization";

const amountPatterns = [
  /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹)/i,
  /amount(?:\s+of)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i
];

const debitRegex = /debited|deducted|spent|paid|sent|purchase|dr\b/i;
const creditRegex = /credited|received|deposited|refund|reversed|cashback|cr\b/i;
const upiRegex = /(?:to|from)\s+([A-Za-z][A-Za-z0-9&.,' -]{2,40})(?:\s+on|\s+via|\s+using|\s+ref|\s+utr|\s*$)/i;
const merchantRegex = /(?:at|to|from)\s+([A-Za-z][A-Za-z0-9&.,' -]{2,40})/i;
const refRegex = /(?:ref(?:erence)?(?: no)?|utr|txn(?: id)?)[\s:.-]*([A-Za-z0-9-]{6,})/i;

const extractAmount = (message) => {
  for (const pattern of amountPatterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      return Number.parseFloat(match[1].replace(/,/g, ""));
    }
  }

  return null;
};

const detectType = (message) => {
  const isDebit = debitRegex.test(message);
  const isCredit = creditRegex.test(message);

  if (isDebit && !isCredit) {
    return "expense";
  }

  if (isCredit && !isDebit) {
    return "income";
  }

  if (isCredit) {
    return "income";
  }

  if (isDebit) {
    return "expense";
  }

  return null;
};

const extractCounterparty = (message) => {
  const upiMatch = message.match(upiRegex);
  if (upiMatch?.[1]) {
    return upiMatch[1].trim();
  }

  const merchantMatch = message.match(merchantRegex);
  if (merchantMatch?.[1]) {
    return merchantMatch[1].trim();
  }

  return "";
};

const buildNote = (message, counterparty) => {
  if (counterparty) {
    return counterparty;
  }

  return message.slice(0, 80);
};

export const parseBankSms = (smsBody = "", receivedAt) => {
  const normalized = smsBody.replace(/\s+/g, " ").trim();
  const amount = extractAmount(normalized);

  if (!amount) {
    return null;
  }

  const type = detectType(normalized);
  if (!type) {
    return null;
  }

  const counterparty = extractCounterparty(normalized);
  const reference = normalized.match(refRegex)?.[1] || "";

  return {
    amount,
    type,
    category: categorizeTransaction(`${counterparty} ${normalized}`),
    note: buildNote(normalized, counterparty),
    date: receivedAt || new Date().toISOString(),
    source: "sms",
    rawText: normalized,
    reference
  };
};
