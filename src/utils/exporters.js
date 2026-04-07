const formatSheetDate = (value) => {
  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

const normalizeDescription = (value = "") => value.replace(/\s+/g, " ").trim();

const escapeCsv = (value) => {
  const stringValue = String(value ?? "");
  return `"${stringValue.replace(/"/g, '""')}"`;
};

const toSheetRow = (transaction, balance) => {
  const isIncome = transaction.type === "income";
  const amount = Number(transaction.amount || 0).toFixed(2);

  return {
    Month: new Date(transaction.date).getMonth() + 1,
    Date: formatSheetDate(transaction.date),
    Description: normalizeDescription(transaction.note || "Manual Entry"),
    Category: transaction.category || "Miscellaneous",
    Income: isIncome ? amount : "",
    Debit: isIncome ? "" : amount,
    Balance: balance.toFixed(2),
    Type: isIncome ? "Income" : "Debit",
    Scope: transaction.scope || "Personal"
  };
};

export const buildExpenseSheetRows = (transactions = []) => {
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let runningBalance = 0;

  return sorted.map((transaction) => {
    runningBalance += transaction.type === "income"
      ? Number(transaction.amount || 0)
      : -Number(transaction.amount || 0);

    return toSheetRow(transaction, runningBalance);
  });
};

export const buildExpenseSheetCsv = (transactions = []) => {
  const headers = ["Month", "Date", "Description", "Category", "Income", "Debit", "Balance", "Type", "Scope"];
  const rows = buildExpenseSheetRows(transactions);
  const csvLines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) => headers.map((header) => escapeCsv(row[header])).join(","))
  ];

  return csvLines.join("\n");
};
