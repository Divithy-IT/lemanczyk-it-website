import { useI18n } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { Github, Mail, Menu, Phone, X } from "lucide-react";
import { Outlet, useLocation } from "react-router";
import { NavLink } from "../i18n";
import { company, navigation as rawNavigation } from "../siteData";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { AnchorNavigation } from "./AnchorNavigation";
export function Header() {
  const { t, localize } = useI18n();
  const navigation = localize(rawNavigation);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const closeOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("pointerdown", closeOutside);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);
  return <header ref={headerRef} className="site-header sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <a className="skip-link" href="#main-content">{t("Przejdź do treści")}</a>
      <div className="site-container flex h-20 items-center justify-between gap-4">
        <NavLink to="/" className="flex items-center gap-3 font-['Sora',system-ui,sans-serif] text-xl font-bold" aria-label={t("Lemanczyk-IT — strona główna")}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">&lt;/&gt;</span>
          <span>Lemanczyk<span className="text-blue-600">-IT</span></span>
        </NavLink>
        <nav className="hidden items-center gap-1 lg:flex" aria-label={t("Główna nawigacja")}>
          {navigation.map(([to, label]) => <NavLink key={to} to={to} className={({
          isActive
        }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>{label}</NavLink>)}
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
        <div className="mobile-menu-controls">
          <button className="icon-button mobile-menu-button" type="button" aria-label={open ? t("Zamknij menu") : t("Otwórz menu")} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        </div>
      </div>
      <nav id="mobile-menu" className={`mobile-menu ${open ? "mobile-menu-open" : ""} border-t border-slate-200 bg-white px-5 py-5`} aria-label={t("Nawigacja mobilna")} aria-hidden={!open}>
        {navigation.map(([to, label]) => <NavLink key={to} to={to} className="rounded-xl px-4 py-3 font-semibold hover:bg-blue-50">{label}</NavLink>)}
      </nav>
    </header>;
}
export function Footer() {
  const { t, localize } = useI18n();
  const navigation = localize(rawNavigation);
  return <footer className="border-t border-slate-800 bg-slate-950 py-14 text-slate-300">
      <div className="site-container grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-['Sora',system-ui,sans-serif] text-2xl font-bold text-white">Lemanczyk<span className="text-blue-400">-IT</span></p>
          <p className="mt-4 max-w-md leading-relaxed">{t("Programista Full Stack z Bydgoszczy. Jednorazowe wsparcie i długoterminowa współpraca B2B przy aplikacjach, e-commerce, integracjach API i automatyzacjach.")}</p>
          <p className="mt-4 text-sm">{company.name}<br />{company.address}<br />{t("NIP:")}{" "}{company.nip}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">{t("Nawigacja")}</h2>
          <div className="mt-4 grid gap-2">
            {navigation.map(([to, label]) => <NavLink key={to} to={to} className="hover:text-white">{label}</NavLink>)}
            <NavLink to="/dane-firmy" className="hover:text-white">{t("Dane firmy")}</NavLink>
            <NavLink to="/polityka-prywatnosci" className="hover:text-white">{t("Polityka prywatności")}</NavLink>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">{t("Kontakt")}</h2>
          <div className="mt-4 grid gap-3">
            <a href={`mailto:${company.email}`} className="flex items-center gap-2 hover:text-white"><Mail size={18} />{company.email}</a>
            <a href={`tel:${company.phoneHref}`} className="flex items-center gap-2 hover:text-white"><Phone size={18} />{company.phone}</a>
            <a href={company.github} className="flex items-center gap-2 hover:text-white" target="_blank" rel="noreferrer"><Github size={18} />GitHub</a>
          </div>
        </div>
      </div>
      <div className="site-container mt-10 border-t border-slate-800 pt-6 text-sm">
        <div className="footer-bottom-row"><p>© {new Date().getFullYear()}{" "}{t("Lemanczyk-IT. Wszelkie prawa zastrzeżone.")}</p><LanguageSwitcher dark /></div>
        <p className="mt-2 text-slate-400">{t("Serwis jest rozwijany z wykorzystaniem narzędzi AI wspierających programowanie i redakcję. Publikowane treści oraz zmiany są weryfikowane i zatwierdzane przez autora.")}</p>
      </div>
    </footer>;
}
export default function SiteChrome() {
  return <><Header /><div className="site-header-spacer" aria-hidden="true" /><AnchorNavigation /><Outlet /><Footer /></>;
}
