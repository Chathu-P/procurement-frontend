import { useContext } from "react";
import { ThemeModeContext } from "./themeModeInstance";

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
