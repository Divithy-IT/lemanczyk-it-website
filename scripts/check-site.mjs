import { readFile } from "node:fs/promises";
import { languages, localizedPaths, localeCodes, render } from "../.prerender/entry-server.js";

const origin = "https://lemanczyk-it.pl";
const routes = Object.values(localizedPaths).flat();
const titles = new Set();
const descriptions = new Set();
const dictionary = JSON.parse(await readFile("src/app/translations.json", "utf8"));
const sitemap = await readFile("dist/sitemap.xml", "utf8");
const expectedUrls = routes.map(route => origin + route).sort();
if (JSON.stringify([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort()) !== JSON.stringify(expectedUrls)) throw new Error("Sitemap does not match language routes");

for (const paths of Object.values(localizedPaths)) {
  for (const [index, route] of paths.entries()) {
    const language = languages[index];
    const html = await readFile(`dist/${route === "/" ? "" : route.slice(1).replace(/\/$/, "") + "/"}index.html`, "utf8");
    const { markup } = render(route);
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    const description = html.match(/<meta name="description" content="(.*?)"/s)?.[1];
    const checks = [
      [title && !titles.has(title), "unique title"],
      [description && !descriptions.has(description), "unique description"],
      [html.includes(`rel="canonical" href="${origin}${route}"`), "canonical"],
      [(html.match(/<h1(?:\s|>)/g) || []).length === 1, "one H1"],
      [html.includes(`<html lang="${language}">`), "HTML language"],
      [html.includes(`property="og:locale" content="${localeCodes[language]}"`), "Open Graph locale"],
      [html.includes('data-prerendered="true"') && html.includes("<header") && html.includes("<footer"), "full HTML"],
      [html.includes(`href="${localizedPaths["/uslugi"][index]}"`) && html.includes(`href="${localizedPaths["/kontakt"][index]}"`), "local navigation"],
      [html.includes('application/ld+json'), "structured data"],
      [!html.includes("noindex"), "indexable page"],
    ];
    for (const [alternateIndex, alternate] of paths.entries()) {
      checks.push([html.includes(`rel="alternate" hreflang="${languages[alternateIndex]}" href="${origin}${alternate}"`), `hreflang ${languages[alternateIndex]}`]);
    }
    checks.push([html.includes(`rel="alternate" hreflang="x-default" href="${origin}${paths[0]}"`), "x-default"]);
    if (language !== "pl") {
      // Catch Polish copy left in rendered content, including alt text and labels.
      const escapedPolish = Object.keys(dictionary).filter(text => /[ąćęłńóśźż]/i.test(text)).filter(text => markup.includes(text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')));
      if (escapedPolish.length) throw new Error(`${route}: untranslated copy: ${escapedPolish.join("; ")}`);
    }
    const failed = checks.filter(([ok]) => !ok).map(([, label]) => label);
    if (failed.length) throw new Error(`${route}: ${failed.join(", ")}`);
    titles.add(title); descriptions.add(description);
  }
}
for (const language of languages) {
  const prefix = language === "pl" ? "" : `/${language}`;
  const html = await readFile(`dist${prefix}/404/index.html`, "utf8");
  if (!html.includes('content="noindex,follow"') || !html.includes(`<html lang="${language}">`) || html.includes('rel="alternate"')) throw new Error(`Invalid 404: ${language}`);
}
for (const file of ["dist/robots.txt", "dist/site.webmanifest", "dist/api/contact.php", "dist/hero-system-desktop-en.svg", "dist/hero-system-mobile-de.svg", "dist/og-image-de.svg"]) await readFile(file);
console.log(`Validated ${routes.length} pages: translated HTML, navigation, canonical, hreflang, metadata, sitemap and 3 error pages.`);

const dataSource = await readFile("src/app/siteData.ts", "utf8");
const dataIds = [...dataSource.matchAll(/\bid:\s*"([a-z0-9-]+)"/g)].map(match => match[1]);
if (dataIds.some(id => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) || new Set(dataIds).size !== dataIds.length) throw new Error("Invalid or duplicated content IDs");
