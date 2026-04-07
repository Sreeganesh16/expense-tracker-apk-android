import { useContext, useMemo } from "react";

import { AppContext } from "../context/AppContext";

export const useTransactions = () => {
  const context = useContext(AppContext);

  const summary = useMemo(() => {
    const income = context.transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expense = context.transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      income,
      expense,
      balance: income - expense
    };
  }, [context.transactions]);

  return {
    ...context,
    summary
  };
};
