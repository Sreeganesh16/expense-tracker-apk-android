const categoryKeywords = {
  Food: ["zomato", "swiggy", "canteen", "restaurant", "cafe", "dominos"],
  Transport: ["uber", "ola", "rapido", "irctc", "metro", "fuel", "petrol"],
  Subscriptions: ["netflix", "spotify", "prime", "apple", "hotstar", "youtube"],
  Savings: ["mutual fund", "sip", "zerodha", "groww", "deposit"],
  Bills: ["electricity", "water", "broadband", "recharge", "postpaid"],
  Shopping: ["amazon", "flipkart", "myntra", "ajio"],
  Health: ["pharmacy", "apollo", "hospital", "clinic"]
};

export const categorizeTransaction = (description = "") => {
  const lowerDesc = description.toLowerCase();

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((keyword) => lowerDesc.includes(keyword))) {
      return category;
    }
  }

  return "Miscellaneous";
};
