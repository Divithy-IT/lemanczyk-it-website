import { expect, test } from "@playwright/test";

const variants = [
  { code: "en", home: "/en/", services: "/en/services", portfolio: "/en/portfolio", contact: "/en/contact", privacy: "/en/privacy-policy", details: "/en/company-details", servicesTitle: "Development services and B2B cooperation", button: "Send enquiry" },
  { code: "de", home: "/de/", services: "/de/leistungen", portfolio: "/de/portfolio", contact: "/de/kontakt", privacy: "/de/datenschutz", details: "/de/unternehmensangaben", servicesTitle: "Entwicklungsleistungen und B2B-Zusammenarbeit", button: "Anfrage senden" },
];

for (const variant of variants) {
  test(`${variant.code}: navigation, language selection and metadata`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(variant.portfolio + "#prywatny-transfer");
    await expect(page.locator("html")).toHaveAttribute("lang", variant.code);
    await expect(page.locator(`header .language-switcher a[lang="${variant.code}"]`)).toHaveAttribute("aria-current", "true");
    await expect(page.locator('header .language-switcher a[lang="pl"]')).toHaveAttribute("href", "/portfolio#prywatny-transfer");
    await expect(page.locator('footer .language-switcher a[lang="en"]')).toHaveAttribute("href", "/en/portfolio#prywatny-transfer");
    await page.locator(`header > div > nav a[href="${variant.services}"]`).click();
    await expect(page.locator("h1")).toHaveText(variant.servicesTitle);
    await expect(page.locator(`header > div > nav a[href="${variant.home}"]`)).not.toHaveAttribute("aria-current");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://lemanczyk-it.pl" + variant.services);
    await expect(page.locator('link[hreflang="pl"]')).toHaveAttribute("href", "https://lemanczyk-it.pl/uslugi");
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://lemanczyk-it.pl/en/services");
    await expect(page.locator('link[hreflang="de"]')).toHaveAttribute("href", "https://lemanczyk-it.pl/de/leistungen");
    expect(errors).toEqual([]);
  });

  for (const width of [320, 375, 1024, 1366]) test(`${variant.code}: language buttons and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [variant.home, variant.services, variant.portfolio, variant.contact, variant.details]) {
      await page.goto(route);
      if (route === variant.home) {
        await expect(page.locator(".hero-illustration img")).toBeVisible();
        await expect.poll(() => page.locator(".hero-illustration img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      }
      await expect(page.locator("header .language-switcher")).toBeVisible();
      await expect(page.locator("footer .language-switcher")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
      const links = await page.locator("header .language-switcher").boundingBox();
      expect(links!.x + links!.width).toBeLessThanOrEqual(width);
      const brand = await page.locator("header .site-container > a").boundingBox();
      expect(brand!.x + brand!.width).toBeLessThanOrEqual(links!.x);
      if (width >= 1024) {
        expect((await page.locator("header .site-container > nav").boundingBox())!.height).toBeLessThan(55);
      }
      if (width < 1024) {
        const hamburger = await page.locator(".mobile-menu-button").boundingBox();
        expect(hamburger!.x + hamburger!.width).toBeLessThanOrEqual(width);
        await page.locator(".mobile-menu-button").click();
        await expect(page.locator("#mobile-menu")).toBeVisible();
        await page.keyboard.press("Escape");
      }
    }
  });

  test(`${variant.code}: missing pages preserve 404 and the language`, async ({ page }) => {
    const response = await page.goto(variant.home + "missing-page-test");
    if (process.env.PLAYWRIGHT_PRODUCTION === "1") expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", variant.code);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
    await expect(page.locator("h1")).toHaveText(variant.code === "en" ? "This page does not exist" : "Diese Seite existiert nicht");
    await page.locator("main a").click();
    await expect(page).toHaveURL(new RegExp(variant.home + "$"));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index,follow,max-image-preview:large");
  });

  test(`${variant.code}: form success, privacy link and CAPTCHA language`, async ({ page }) => {
    await page.addInitScript(() => { (window as any).turnstile = { render: (_el: unknown, options: any) => { (window as any).__captchaLanguage = options.language; setTimeout(() => options.callback("mock-token"), 0); return "widget"; }, reset: () => {}, remove: () => {} }; });
    await page.route("**/api/contact-config.php", route => route.fulfill({ contentType: "application/json", body: '{"captcha":{"enabled":true,"siteKey":"test"}}' }));
    await page.route("**/api/contact.php", route => route.fulfill({ contentType: "application/json", body: '{"ok":true}' }));
    await page.goto(variant.contact);
    await page.locator('[name="name"]').fill("Example company");
    await page.locator('[name="email"]').fill("test@example.com");
    await page.locator('[name="subject"]').fill("Project enquiry");
    await page.locator('[name="message"]').fill("I need help with a web application and API integration.");
    await page.locator('[name="privacy"]').check();
    await expect(page.locator(`form a[href="${variant.privacy}"]`)).toBeVisible();
    await expect(page.getByRole("button", { name: variant.button })).toBeEnabled();
    expect(await page.evaluate(() => (window as any).__captchaLanguage)).toBe(variant.code);
    await page.getByRole("button", { name: variant.button }).click();
    await expect(page.getByRole("status")).toContainText(variant.code === "en" ? "Your message has been sent" : "Ihre Nachricht wurde gesendet");
    await expect(page.locator('button[type="submit"]')).toContainText(variant.code === "en" ? "Send again in" : "Erneut senden in");
  });

  test(`${variant.code}: backend errors use the selected language`, async ({ page }) => {
    await page.addInitScript(() => { (window as any).turnstile = { render: (_el: unknown, options: any) => { setTimeout(() => options.callback("mock-token"), 0); return "widget"; }, reset: () => {}, remove: () => {} }; });
    await page.route("**/api/contact-config.php", route => route.fulfill({ contentType: "application/json", body: '{"captcha":{"enabled":true,"siteKey":"test"}}' }));
    await page.route("**/api/contact.php", route => route.fulfill({ status: 429, headers: { "Retry-After": "180" }, contentType: "application/json", body: '{"ok":false,"code":"rate_limited","message":"Polski komunikat serwera"}' }));
    await page.goto(variant.contact);
    await page.locator('[name="name"]').fill("Example"); await page.locator('[name="email"]').fill("test@example.com"); await page.locator('[name="subject"]').fill("Test"); await page.locator('[name="message"]').fill("This is a test of the form error translation."); await page.locator('[name="privacy"]').check();
    await page.getByRole("button", { name: variant.button }).click();
    await expect(page.getByRole("status")).toContainText(variant.code === "en" ? "Too many attempts" : "Zu viele Versuche");
  });
}

test("all language pages contain translated content without JavaScript", async ({ browser, baseURL }) => {
  test.skip(process.env.PLAYWRIGHT_PRODUCTION !== "1");
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const route of ["/en/", "/en/about", "/en/services", "/en/portfolio", "/en/technologies", "/en/contact", "/en/privacy-policy", "/en/company-details", "/de/", "/de/ueber-mich", "/de/leistungen", "/de/portfolio", "/de/technologien", "/de/kontakt", "/de/datenschutz", "/de/unternehmensangaben"]) {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", route.slice(1, 3));
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.locator("main").innerText()).length).toBeGreaterThan(250);
    await expect(page.locator(`header .language-switcher a[lang="${route.slice(1, 3)}"]`)).toHaveAttribute("aria-current", "true");
  }
  await page.locator('header .language-switcher a[lang="pl"]').click();
  await expect(page).toHaveURL(/\/dane-firmy$/);
  await context.close();
});
