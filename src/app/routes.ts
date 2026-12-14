import type { RouteObject } from "react-router";
import SiteChrome from "./components/SiteChrome";
import CompanyData from "./components/CompanyData";
import { AboutPage, ContactPage, HomePage, NotFoundPage, PortfolioPage, PrivacyPage, ServicesPage, TechnologiesPage } from "./components/Pages";

import { localizedPaths } from "./i18n";

const components = {
  "/": HomePage, "/o-mnie": AboutPage, "/uslugi": ServicesPage,
  "/portfolio": PortfolioPage, "/technologie": TechnologiesPage,
  "/kontakt": ContactPage, "/polityka-prywatnosci": PrivacyPage, "/dane-firmy": CompanyData,
};
export const routes: RouteObject[] = [{
  Component: SiteChrome,
  children: [
    ...Object.entries(localizedPaths).flatMap(([base, paths]) => paths.map(path => ({ path, Component: components[base as keyof typeof components] }))),
    { path: "*", Component: NotFoundPage },
  ],
}];
