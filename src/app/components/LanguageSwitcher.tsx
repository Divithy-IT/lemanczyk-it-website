import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { basePath, languages, localizedPath, useI18n } from "../i18n";

const names = { pl: "Polski", en: "English", de: "Deutsch" };
export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { language, t } = useI18n();
  const location = useLocation();
  const [hash, setHash] = useState("");
  useEffect(() => setHash(location.hash), [location.hash]);
  const currentPage = basePath(location.pathname) ?? "/";
  return <nav className={`language-switcher${dark ? " language-switcher-dark" : ""}`} aria-label={t("Zmień język")}>
    {languages.map(code => <a key={code} href={localizedPath(currentPage, code) + hash} hrefLang={code} lang={code} title={names[code]} aria-label={names[code]} aria-current={code === language ? "true" : undefined} className={`language-button${code === language ? " language-button-active" : ""}`}>{code.toUpperCase()}</a>)}
  </nav>;
}
