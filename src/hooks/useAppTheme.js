import { useContext, useMemo } from "react";

import { AppContext } from "../context/AppContext";
import { getThemeColors } from "../utils/constants";

export const useAppTheme = () => {
  const context = useContext(AppContext);
  const themeMode = context?.settings?.themeMode || "light";

  const colors = useMemo(() => getThemeColors(themeMode), [themeMode]);

  return {
    themeMode,
    colors
  };
};
