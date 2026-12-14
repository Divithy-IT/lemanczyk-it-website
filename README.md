# Lemanczyk-IT Website

Profesjonalna strona ofertowa Lemanczyk-IT, zbudowana z naciskiem na wydajność, dostępność, SEO i bezpieczną obsługę kontaktu. Wersja produkcyjna działa pod adresem [lemanczyk-it.pl](https://lemanczyk-it.pl).

## Podgląd

| Desktop | Mobile |
| --- | --- |
| ![Strona główna Lemanczyk-IT na desktopie](docs/images/home-desktop.png) | ![Strona główna Lemanczyk-IT na telefonie](docs/images/home-mobile.png) |

## Najważniejsze funkcje

- osobne, indeksowalne podstrony oferty, portfolio, technologii i kontaktu;
- responsywna nawigacja ze sticky headerem i pełną obsługą klawiatury;
- dedykowane warianty ilustracji hero dla desktopu i mobile;
- portfolio z bezpiecznymi linkami do publicznych realizacji i profili;
- formularz kontaktowy z walidacją backendową, Cloudflare Turnstile, honeypotem i limitem jednej skutecznej wiadomości na 180 sekund;
- uwierzytelniona wysyłka SMTP z konfiguracją poza repozytorium;
- statyczne dokumenty HTML dla robotów oraz strona 404.

## Podstrony

`/`, `/o-mnie`, `/uslugi`, `/portfolio`, `/technologie`, `/kontakt`, `/polityka-prywatnosci` oraz `/dane-firmy`.

## Wersje językowe

Strona wizytówkowa ma osiem podstron w każdym z trzech języków: polskim pod `/`, angielskim pod `/en/` i niemieckim pod `/de/` (24 indeksowalne adresy). Panele gier, Twitch Drops i moduł prywatnego transferu nie są częścią lokalizacji.

| Zakładka | Polski | English | Deutsch |
| --- | --- | --- | --- |
| Start | `/` | `/en/` | `/de/` |
| O mnie | `/o-mnie` | `/en/about` | `/de/ueber-mich` |
| Usługi | `/uslugi` | `/en/services` | `/de/leistungen` |
| Portfolio | `/portfolio` | `/en/portfolio` | `/de/portfolio` |
| Technologie | `/technologie` | `/en/technologies` | `/de/technologien` |
| Kontakt | `/kontakt` | `/en/contact` | `/de/kontakt` |
| Prywatność | `/polityka-prywatnosci` | `/en/privacy-policy` | `/de/datenschutz` |
| Dane firmy | `/dane-firmy` | `/en/company-details` | `/de/unternehmensangaben` |

Przełączniki PL/EN/DE w nagłówku i stopce mają okrągłe wyróżnienie aktywnego języka. Linkują do odpowiednika aktualnej podstrony; po uruchomieniu JavaScriptu zachowują również fragment URL. Nie stosujemy automatycznego przekierowania według lokalizacji ani przeglądarki.

`src/app/translations.json` zawiera angielskie i niemieckie odpowiedniki polskich treści. Nowy tekst wymaga wpisu w słowniku i użycia `t()` w komponencie albo pola w lokalizowanych danych. `src/app/i18n.tsx` jest wspólną mapą tras dla React, przełączników, canonical, hreflang i generatora HTML. Tłumaczenia obejmują formularz, jego komunikaty, CAPTCHA, dostępność, dokumenty informacyjne i ilustracje. Budżety pozostają wyraźnie oznaczone jako PLN.

Build generuje osobny pełny HTML, metadane Open Graph i własny canonical dla każdej wersji. Każda strona deklaruje wzajemne `hreflang` pl/en/de i `x-default` wskazujący jej polski odpowiednik. Strony 404 są lokalizowane i mają noindex. Mapa witryny powstaje podczas buildu z tej samej mapy tras; data ostatniej aktualizacji treści jest ustawiana jawnie w generatorze.

Nginx musi obsługiwać korzenie językowe, przekierowania aliasów index.html i osobne błędy 404 według konfiguracji `lemanczyk-infra/nginx/sites/default`. Reguły obejmują wyłącznie wizytówkę.

## Technologie

- React 18, TypeScript i React Router;
- Vite 6 i Tailwind CSS;
- PHP 8 dla endpointu kontaktowego;
- lokalne SVG, semantyczny HTML i CSS;
- nginx i Linux w środowisku produkcyjnym.

## SEO

Każda publiczna trasa ma unikalny tytuł, opis, canonical, Open Graph i logiczny nagłówek H1. Build renderuje pełną treść, nawigację i stopkę z tych samych komponentów React, które działają w przeglądarce. Metadane pochodzą z komponentu `Seo`, a jedna mapa `src/app/i18n.tsx` definiuje trasy, odpowiedniki językowe i generowaną sitemapę. Gotowe HTML są serwowane statycznie; React przyłącza obsługę interakcji przez hydratację. Produkcja nie wymaga serwera Node.js. Strona błędu ma `noindex` i jest serwowana z HTTP 404.

Bundle używany tylko podczas generowania HTML trafia do ignorowanego katalogu `.prerender/`, poza publikowanym `dist/`. Build nie pobiera zewnętrznych usług ani nie wykonuje efektów formularza kontaktowego.

## Dostępność

Interfejs zapewnia skip link, widoczne focus states, etykiety formularza, semantyczną nawigację, sterowanie menu klawiaturą, obsługę Escape i `prefers-reduced-motion`. Ilustracje mają określone wymiary, co ogranicza CLS.

## Bezpieczeństwo

Endpoint kontaktowy ustala odbiorcę po stronie serwera, odrzuca próby wstrzyknięcia nagłówków, weryfikuje token Turnstile, ogranicza długość pól i częstotliwość wysyłki oraz zawsze zwraca kontrolowany JSON. Hasła SMTP, klucz CAPTCHA i sekret anonimizujący nigdy nie trafiają do kodu, frontendu ani GitHub Actions.

## Formularz kontaktowy

Mailer używa SMTP submission przez STARTTLS. `.env.example` dokumentuje wyłącznie nazwy wymaganych ustawień. Produkcyjna konfiguracja jest przechowywana poza repozytorium z uprawnieniami `0600`. Pole `From` należy do domeny serwisu, adres klienta trafia do `Reply-To`, a odbiorca jest stały.

Turnstile wymaga widgetu typu Managed ograniczonego do `lemanczyk-it.pl` i `www.lemanczyk-it.pl`. Klucze zapisuje interaktywnie `scripts/configure-turnstile-keys.sh`; publiczny site key trafia do przeglądarki przez kontrolowany endpoint, a secret key pozostaje wyłącznie po stronie serwera.

## Uruchomienie lokalne

Wymagane są Node.js 20+, npm oraz PHP 8 z rozszerzeniem `mbstring`.

```bash
npm ci
npm run dev
```

Serwer deweloperski Vite wyświetli adres lokalny. Formularz wymaga osobnego, lokalnego endpointu PHP lub mocka — nie należy kopiować sekretów produkcyjnych.

## Build

```bash
npm run build
```

Polecenie buduje zasoby Vite, generuje statyczne dokumenty publicznych tras i kopiuje bezpieczne pliki endpointu do `dist/`.

## Testy

```bash
npm test
```

Zestaw obejmuje build, kontrolę SEO i plików technicznych, regresje UI, lint PHP oraz testy formularza z mockowanymi błędami SMTP (timeout, uwierzytelnienie i niedostępny serwer).

`npm run test:production` sprawdza gotowe pliki z `dist/`: treść i nawigację bez JavaScriptu, hydratację bez błędów, formularz z mockowanym API, responsywność i fragmenty URL. CI uruchamia zarówno testy deweloperskie, jak i testy gotowej strony.

## Deployment

Produkcja korzysta z atomowych wydań i symlinkowanego katalogu bieżącej wersji. Nowy build jest weryfikowany przed przełączeniem, a poprzednie wydanie pozostaje dostępne do rollbacku. Szczegóły infrastruktury i sekrety nie są częścią repozytorium.

Push na `main` z zielonym CI uruchamia workflow `Deploy` na self-hosted runnerze na VPS-ie. Runner buduje stronę na swoim koncie, a `deploy/deploy.py` instaluje gotowe `dist/` jako nowe wydanie i przełącza symlink. Wdrożeniem steruje wrapper `/usr/local/lib/lemanczyk-it-website/bin/website-deploy`, który przyjmuje wyłącznie czysty checkout o `HEAD` należącym do `origin/main`.

Wydanie nazywa się `RRRRMMDD-<7 znaków sha>` i jest wyznaczane z commita, więc dwukrotne wdrożenie tego samego commita nie tworzy drugiego katalogu i kończy się `changed=0`.

Ręcznie, z checkoutu na serwerze:

```bash
npm ci && npm run build
sudo ./deploy/deploy.py
sudo ./deploy/deploy.py --apply
```

`npm` nigdy nie jest uruchamiane przez roota — skrypty instalacyjne pakietów wykonują dowolny kod, więc build należy do konta nieuprzywilejowanego, a root dostaje gotowe `dist/`.

Deployer nie dotyka `/etc/`, więc sekrety w `/etc/lemanczyk-it/contact-mailer.env` pozostają nienaruszone; `api/contact-config.php` w repozytorium tylko je wczytuje. Nie dotyka też `/var/www/html`, `/var/www/cs16-fastdl` ani niczego należącego do pozostałych repozytoriów.

Po przełączeniu symlinka deployer sam sprawdza stronę: pobiera każdy adres kanoniczny zadeklarowany w `sitemap.xml` zbudowanego wydania i wymaga `200`. Jeśli którykolwiek nie odpowiada, symlink wraca na poprzednie wydanie, nginx i PHP-FPM są przeładowane, a wdrożenie kończy się błędem. Zielony workflow nie jest dowodem, że strona się otwiera — dowodem jest ten test.

Adresy kanoniczne podstron nie mają końcowego ukośnika (`/o-mnie`, nie `/o-mnie/`). Korzenie językowe `/en/` i `/de/` zachowują ukośnik. Wersja z ukośnikiem odpowiada przekierowaniem na kanoniczną i **to jest poprawne zachowanie**, a nie awaria.

Retencja jest automatyczna: wrapper zawsze wdraża z `--keep 10`, więc katalog wydań utrzymuje dziesięć najnowszych. Wydanie aktualnie serwowane oraz to, z którego właśnie schodzimy, nigdy nie są usuwane — cel natychmiastowego rollbacku zawsze przetrwa. Ręcznie limit ustawia się flagą, a `--keep 0` wyłącza retencję zupełnie.

Rollback to przełączenie symlinka na poprzednie wydanie, `nginx -t` i reload:

```bash
ls -la /var/www/lemanczyk-it-current
sudo ln -sfn /var/www/lemanczyk-it-releases/<poprzednie> /var/www/lemanczyk-it-current
sudo nginx -t && sudo systemctl reload nginx php8.3-fpm
```

Build wykonuje `cp index.source.html index.html`, więc oba pliki muszą być zgodne w repozytorium. Gdyby się rozjechały, build zabrudziłby drzewo, a wrapper odmówi wdrożenia — to celowe, bo publikowanie niespójnego repozytorium byłoby gorsze.

## GitHub Actions

Workflow CI uruchamia instalację zależności, build, testy, kontrolę składni, walidację planu wdrożenia, podstawowy secret scan oraz `git diff --check`. Samo CI nie wdraża; wdrożenie wykonuje osobny workflow `Deploy`, uruchamiany dopiero po zielonym CI na `main`.

## Lighthouse

Przed wydaniem sprawdzane są warianty mobile i desktop pod kątem Performance, Accessibility, Best Practices i SEO. Wyniki zależą od środowiska testowego i są dokumentowane w raporcie konkretnego wdrożenia.

## Autor

Projekt rozwija Michał Lemanczyk — [profil GitHub Divithy-IT](https://github.com/Divithy-IT).

## Prawa

Kod źródłowy udostępniony do wglądu w celach portfoliowych i edukacyjnych.
Wszelkie prawa zastrzeżone.

---

## English

The professional services website for Lemanczyk-IT, built with an emphasis on
performance, accessibility, SEO and safe contact handling. Production runs at
[lemanczyk-it.pl](https://lemanczyk-it.pl).

### Features

Separate indexable pages for services, portfolio, technologies and contact; a
responsive sticky-header navigation with full keyboard support; dedicated hero
artwork for desktop and mobile; and a contact form with backend validation,
Cloudflare Turnstile, a honeypot field and a limit of one successful message per
180 seconds. Mail is sent over authenticated SMTP whose configuration lives
outside the repository. Static HTML documents are generated for crawlers, along
with a 404 page.

Routes: `/`, `/o-mnie`, `/uslugi`, `/portfolio`, `/technologie`, `/kontakt`,
`/polityka-prywatnosci` and `/dane-firmy`.

### Stack

React 18, TypeScript and React Router · Vite 6 and Tailwind CSS · PHP 8 for the
contact endpoint · local SVG, semantic HTML and CSS · nginx and Linux in
production.

### SEO and accessibility

Every public route has a unique title, description, canonical URL, Open Graph
metadata and a sensible H1. The project ships `sitemap.xml`, `robots.txt`,
JSON-LD, a manifest, favicons and static HTML fallbacks produced at build time.
The interface provides a skip link, visible focus states, labelled form fields,
semantic navigation, keyboard menu control, Escape handling and
`prefers-reduced-motion` support. Images declare their dimensions to limit CLS.

### Security

The contact endpoint resolves the recipient server-side, rejects header
injection attempts, verifies the Turnstile token, caps field lengths and send
frequency, and always returns controlled JSON. SMTP passwords, the CAPTCHA
secret and the anonymisation secret never reach the code, the frontend or GitHub
Actions.

### Running locally

Requires Node.js 20+, npm and PHP 8 with `mbstring`.

```bash
npm ci
npm run dev
```

The contact form needs a separate local PHP endpoint or a mock — never copy
production secrets. Use `npm run build` to produce the release bundle and
`npm test` to run the full suite: build, SEO and technical-file checks, UI
regressions, PHP lint and form tests with mocked SMTP failures.

### Deployment

Production uses atomic releases behind a symlinked current-version directory.
A new build is verified before the switch, and the previous release stays
available for rollback. CI does not deploy; a separate `Deploy` workflow runs
only after CI passes on `main`. Infrastructure details and secrets are not part
of this repository.

Source code available for portfolio and educational review. All rights reserved.
