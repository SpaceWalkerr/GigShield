import { createContext, useContext } from "react";

export const SiteLanguageContext = createContext(null);

export function useSiteLanguage() {
  const ctx = useContext(SiteLanguageContext);
  if (!ctx) {
    throw new Error("useSiteLanguage must be used inside <SiteLanguageProvider>");
  }
  return ctx;
}
