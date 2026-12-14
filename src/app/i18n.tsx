import { useLocation, Link as RouterLink, NavLink as RouterNavLink, type LinkProps, type NavLinkProps } from "react-router";
import translations from "./translations.json";

export const languages = ["pl", "en", "de"] as const;
export type Language = typeof languages[number];
export const localizedPaths = {
  "/": ["/", "/en/", "/de/"],
  "/o-mnie": ["/o-mnie", "/en/about", "/de/ueber-mich"],
  "/uslugi": ["/uslugi", "/en/services", "/de/leistungen"],
  "/portfolio": ["/portfolio", "/en/portfolio", "/de/portfolio"],
  "/technologie": ["/technologie", "/en/technologies", "/de/technologien"],
  "/kontakt": ["/kontakt", "/en/contact", "/de/kontakt"],
  "/polityka-prywatnosci": ["/polityka-prywatnosci", "/en/privacy-policy", "/de/datenschutz"],
  "/dane-firmy": ["/dane-firmy", "/en/company-details", "/de/unternehmensangaben"],
} as const;
export const localeCodes = { pl: "pl_PL", en: "en_GB", de: "de_DE" };
const dictionary: Record<string, string[]> = translations;
export function languageFor(pathname: string): Language {
  return /^\/en(?:\/|$)/.test(pathname) ? "en" : /^\/de(?:\/|$)/.test(pathname) ? "de" : "pl";
}
export function basePath(pathname: string): string | undefined {
  return Object.entries(localizedPaths).find(([, paths]) => paths.some(path => path.replace(/\/$/, "") === pathname.replace(/\/$/, "")))?.[0];
}
export function localizedPath(value: string, language: Language): string {
  const match = value.match(/^([^?#]*)(.*)$/)!;
  const paths = localizedPaths[basePath(match[1]) as keyof typeof localizedPaths];
  return paths ? paths[languages.indexOf(language)] + match[2] : value;
}
export function translate(value: string, language: Language): string {
  return language === "pl" ? value : dictionary[value]?.[language === "en" ? 0 : 1] ?? value;
}
export function localizeData<T>(value: T, language: Language): T {
  if (typeof value === "string") {
    const origin = "https://lemanczyk-it.pl";
    if (value.startsWith(origin + "/")) return (origin + localizedPath(value.slice(origin.length), language)) as T;
    return translate(value, language) as T;
  }
  if (Array.isArray(value)) return value.map(item => localizeData(item, language)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localizeData(item, language)])) as T;
  return value;
}
export function useI18n() {
  const { pathname } = useLocation();
  const language = languageFor(pathname);
  return { language, t: (value: string) => translate(value, language), localize: <T,>(value: T) => localizeData(value, language), path: (value: string) => localizedPath(value, language) };
}
export function Link({ to, ...props }: LinkProps) {
  const { path } = useI18n();
  return <RouterLink {...props} to={typeof to === "string" ? path(to) : { ...to, pathname: to.pathname ? path(to.pathname) : undefined }} />;
}
export function NavLink({ to, ...props }: NavLinkProps) {
  const { path } = useI18n();
  return <RouterNavLink {...props} end={typeof to === "string" && basePath(to) === "/" ? true : props.end} to={typeof to === "string" ? path(to) : { ...to, pathname: to.pathname ? path(to.pathname) : undefined }} />;
}
