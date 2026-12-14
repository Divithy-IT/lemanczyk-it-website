import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Generate local assets before both Vite dev and production builds.
const artworkTranslations = {
  en: {
    "Aplikacja połączona z API, automatyzacją i serwerem Linux": "Application connected to APIs, automation and a Linux server",
    "Schemat systemu z panelem webowym, przepływem danych i aktywnymi usługami.": "System diagram with a web dashboard, data flows and active services.",
    "Aplikacja webowa i aktywne usługi": "Web application and active services",
    "Panel aplikacji połączony z API, automatyzacją i serwerem.": "Application dashboard connected to APIs, automation and a server.",
    "Automatyzacja": "Automation",
    "Aplikacje · Automatyzacje · API": "Applications · Automation · APIs",
    "Rozwiązania Linux i VPS od programisty Full Stack": "Linux and VPS solutions by a Full Stack developer",
  },
  de: {
    "Aplikacja połączona z API, automatyzacją i serwerem Linux": "Anwendung mit APIs, Automatisierung und einem Linux-Server",
    "Schemat systemu z panelem webowym, przepływem danych i aktywnymi usługami.": "Systemdiagramm mit Webdashboard, Datenflüssen und aktiven Diensten.",
    "Aplikacja webowa i aktywne usługi": "Webanwendung und aktive Dienste",
    "Panel aplikacji połączony z API, automatyzacją i serwerem.": "Anwendungsdashboard mit APIs, Automatisierung und einem Server.",
    "Automatyzacja": "Automatisierung",
    "Aplikacje · Automatyzacje · API": "Anwendungen · Automatisierung · APIs",
    "Rozwiązania Linux i VPS od programisty Full Stack": "Linux und VPS vom Full-Stack-Entwickler",
  },
};

await mkdir("public", { recursive: true });
for (const file of ["hero-system-desktop.svg", "hero-system-mobile.svg", "og-image.svg"]) {
  const source = await readFile(file, "utf8");
  for (const language of ["en", "de"]) {
    let translated = source;
    for (const [original, value] of Object.entries(artworkTranslations[language])) translated = translated.replaceAll(original, value);
    await writeFile(path.join("public", file.replace(".svg", `-${language}.svg`)), translated);
  }
}
