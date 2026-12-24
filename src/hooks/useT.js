import { useCallback } from "react";
import { selectLabel } from "../utils/i18n";
import { useSiteLanguage } from "../utils/siteLanguageContext";

/** t("English", "हिन्दी", "Hinglish") in the language the rider picked. */
export function useT() {
  const { languageMode } = useSiteLanguage();
  return useCallback(
    (english, hindi, hinglish) => selectLabel(languageMode, english, hindi, hinglish),
    [languageMode],
  );
}
