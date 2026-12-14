import { createContext, useContext, useEffect } from "react";
import { basePath, languages, localeCodes, localizedPath, useI18n, type Language } from "../i18n";

export type SeoMetadata = { title: string; description: string; path: string; schema?: Record<string, unknown> | Record<string, unknown>[]; robots?: string; language?: Language; alternates?: { language: string; href: string }[] };
export const SeoContext = createContext<{ current: SeoMetadata | null } | null>(null);

export function Seo({ title, description, path: sourcePath, schema, robots = "index,follow,max-image-preview:large" }: SeoMetadata) {
  const { language, t, localize, path: pagePath } = useI18n();
  const path = sourcePath === "/404" && language !== "pl" ? `/${language}/404` : pagePath(sourcePath);
  title = t(title);
  description = t(description);
  const origin = "https://lemanczyk-it.pl";
  const knownPage = basePath(path);
  const alternates = knownPage ? [...languages.map(code => ({ language: code, href: origin + localizedPath(knownPage, code) })), { language: "x-default", href: origin + knownPage }] : [];
  schema = schema ? localize(schema) : undefined;
  if (schema) {
    const addLanguage = (item: Record<string, unknown>) => ["WebSite", "WebPage", "CreativeWork"].includes(String(item["@type"])) ? { ...item, inLanguage: language } : item;
    schema = Array.isArray(schema) ? schema.map(addLanguage) : addLanguage(schema);
  }
  const metadata = useContext(SeoContext);
  if (metadata) metadata.current = { title, description, path, schema, robots, language, alternates };
  useEffect(() => {
    const canonical = origin + path;
    document.title = title;
    document.documentElement.lang = language;
    const setMeta = (selector: string, attr: string, value: string) => {
      let node = document.head.querySelector<HTMLMetaElement>(selector);
      if (!node) {
        node = document.createElement("meta");
        const [name, key] = attr.split("=");
        node.setAttribute(name, key);
        document.head.appendChild(node);
      }
      node.setAttribute("content", value);
    };
    setMeta('meta[name="description"]', "name=description", description);
    setMeta('meta[name="robots"]', "name=robots", robots);
    setMeta('meta[property="og:title"]', "property=og:title", title);
    setMeta('meta[property="og:description"]', "property=og:description", description);
    setMeta('meta[property="og:url"]', "property=og:url", canonical);
    setMeta('meta[property="og:locale"]', "property=og:locale", localeCodes[language]);
    setMeta('meta[property="og:image"]', "property=og:image", `${origin}/og-image${language === "pl" ? "" : `-${language}`}.svg`);
    setMeta('meta[name="twitter:title"]', "name=twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name=twitter:description", description);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonical;
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(node => node.remove());
    for (const alternate of alternates) {
      const node = document.createElement("link");
      node.rel = "alternate"; node.hreflang = alternate.language; node.href = alternate.href;
      document.head.appendChild(node);
    }
    document.getElementById("page-schema")?.remove();
    if (schema) {
      const script = document.createElement("script");
      script.id = "page-schema"; script.type = "application/ld+json";
      script.text = JSON.stringify(schema); document.head.appendChild(script);
    }
  }, [title, description, path, schema, robots, language]);
  return null;
}
