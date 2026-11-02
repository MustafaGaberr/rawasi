/* Visual and behavioral verification for the local concept, no external services. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const root = path.resolve(__dirname, "..");
const out = path.join(root, ".qa", "monthly-report-previews");
const base = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const routes = [
  "/ar",
  "/ar/about",
  "/ar/projects",
  "/ar/projects/ajdal",
  "/ar/media",
  "/ar/media/sample-article",
];
fs.mkdirSync(out, { recursive: true });
const responsiveOut = path.join(root, ".qa", "responsive");
fs.mkdirSync(responsiveOut, { recursive: true });
async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) img.loading = "eager";
    await Promise.all(
      Array.from(document.images).map((img) => img.decode().catch(() => {})),
    );
  });
}
(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [];
  const checks = [];
  const links = new Set();
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    for (const width of [375, 430, 768, 1024, 1440]) {
      console.log(`Checking six pages at ${width}px`);
      await page.setViewportSize({ width, height: 1000 });
      for (const route of routes) {
        const response = await page.goto(base + route, {
          waitUntil: "networkidle",
        });
        assert.equal(response.status(), 200, `${route} responds`);
        await ready(page);
        const dimensions = await page.evaluate(() => ({
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          direction: document.documentElement.dir,
          brokenImages: [...document.images]
            .filter((i) => !i.complete || !i.naturalWidth)
            .map((i) => i.src),
        }));
        assert.ok(
          dimensions.document <= width + 1,
          `${route} overflow at ${width}: ${JSON.stringify(dimensions)}`,
        );
        assert.equal(dimensions.direction, "rtl");
        assert.equal(
          dimensions.brokenImages.length,
          0,
          `${route} broken images`,
        );
        for (const href of await page
          .locator("a[href]")
          .evaluateAll((as) => as.map((a) => a.getAttribute("href"))))
          if (href.startsWith("/")) links.add(href.split("#")[0]);
        checks.push({ route, width, overflow: false, brokenImages: 0 });
        await page.screenshot({
          path: path.join(
            responsiveOut,
            `${width}-${route.replaceAll("/", "-").slice(1)}.png`,
          ),
          animations: "disabled",
        });
        if (width === 1440) {
          const accessibility = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          assert.equal(
            accessibility.violations.length,
            0,
            `${route} accessibility: ${JSON.stringify(accessibility.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
          );
        }
      }
    }
    for (const href of links) {
      const r = await context.request.get(base + href);
      assert.equal(r.status(), 200, `link: ${href}`);
    }
    await page.goto(base + "/ar/projects");
    await page.getByLabel("القطاع", { exact: true }).selectOption("سكني");
    assert.equal(await page.locator(".project-card").count(), 2);
    await page.getByLabel("المدينة", { exact: true }).selectOption("الرياض");
    await page
      .getByRole("heading", { name: "لا توجد مشاريع تطابق اختياراتك" })
      .waitFor();
    await page
      .getByRole("button", { name: "إعادة الضبط", exact: true })
      .click();
    assert.equal(await page.locator(".project-card").count(), 5);
    await page
      .getByLabel("نوع المشروع", { exact: true })
      .selectOption("مخططات أراضٍ");
    assert.equal(await page.locator(".project-card").count(), 1);
    await page.goto(
      base + "/ar/projects?category=" + encodeURIComponent("لوجستي"),
    );
    assert.equal(await page.locator(".project-card").count(), 1);
    await page.goto(base + "/ar/media");
    for (const category of ["مقالات", "أخبار", "صور", "فيديو"]) {
      await page.getByRole("button", { name: category, exact: true }).click();
      assert.equal(await page.locator(".media-browser .media-card").count(), 1);
    }
    await page.goto(base + "/ar/projects/ajdal");
    const plot = page.getByRole("button", { name: /^D-03،/ });
    await plot.focus();
    await page.keyboard.press("Enter");
    assert.equal(await plot.getAttribute("aria-pressed"), "true");
    assert.match(await page.locator(".plot-details").innerText(), /D-03/);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    assert.match(await page.locator(".plot-details").innerText(), /D-04/);
    await page
      .getByLabel("التصنيف", { exact: true })
      .selectOption("commercial");
    assert.equal(await page.locator('.plot[tabindex="0"]').count(), 6);
    await page
      .getByLabel("الحالة التجريبية", { exact: true })
      .selectOption("sample-b");
    assert.equal(await page.locator('.plot[tabindex="0"]').count(), 0);
    await page
      .getByRole("button", { name: "إعادة الضبط", exact: true })
      .click();
    await page.getByLabel("البحث عن قطعة", { exact: true }).fill("D-07");
    assert.equal(await page.locator('.plot[tabindex="0"]').count(), 1);
    await page
      .getByRole("button", { name: "إعادة الضبط", exact: true })
      .click();
    await page.setViewportSize({ width: 375, height: 900 });
    await page
      .getByLabel("اختيار القطعة من القائمة", { exact: true })
      .selectOption("D-24");
    assert.match(await page.locator(".plot-details").innerText(), /D-24/);
    await page.goto(base + "/ar");
    const menu = page.locator(".menu-toggle");
    await menu.click();
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
      "auto",
    );
    await page.getByLabel("الاسم", { exact: true }).fill("تجربة المعاينة");
    await page
      .getByLabel("البريد الإلكتروني", { exact: true })
      .fill("preview@example.com");
    let externalRequests = 0;
    const listener = (req) => {
      if (req.method() === "POST") externalRequests++;
    };
    page.on("request", listener);
    await page.getByRole("button", { name: "تجربة تسجيل الاهتمام" }).click();
    await page
      .getByText("اكتملت المعاينة فقط؛ لم تُرسل أو تُحفظ أي بيانات.")
      .waitFor();
    assert.equal(externalRequests, 0);
    const touchContext = await browser.newContext({
      viewport: { width: 430, height: 932 },
      isMobile: true,
      hasTouch: true,
    });
    const touchPage = await touchContext.newPage();
    await touchPage.goto(base + "/ar/projects/ajdal");
    await touchPage.getByRole("button", { name: /^D-02،/ }).tap();
    assert.match(await touchPage.locator(".plot-details").innerText(), /D-02/);
    await touchContext.close();
    await page.setViewportSize({ width: 1440, height: 1000 });
    const captures = [
      ["/ar", "01-homepage-desktop-hero.png", false],
      ["/ar", "02-homepage-desktop-full.png", true],
      ["/ar/projects", "03-projects-desktop.png", true],
      ["/ar/projects/ajdal", "04-project-detail-desktop.png", true],
      ["/ar/media", "06-media-center-desktop.png", true],
      ["/ar/about", "08-about-desktop.png", true],
      ["/ar/media/sample-article", "09-article-desktop.png", true],
    ];
    for (const [route, file, fullPage] of captures) {
      await page.goto(base + route, { waitUntil: "networkidle" });
      await ready(page);
      const heroHeight = (await page.locator(".home-hero").count())
        ? await page
            .locator(".home-hero")
            .evaluate((el) => el.getBoundingClientRect().bottom)
        : 1000;
      await page.screenshot({
        path: path.join(out, file),
        ...(file.includes("hero")
          ? { clip: { x: 0, y: 0, width: 1440, height: heroHeight } }
          : { fullPage }),
        animations: "disabled",
      });
    }
    await page.goto(base + "/ar/projects/ajdal");
    await page.getByRole("button", { name: /^D-07،/ }).click();
    await ready(page);
    await page
      .locator("#masterplan")
      .screenshot({
        path: path.join(out, "05-masterplan-selected-plot.png"),
        animations: "disabled",
        style: ".site-header { position: static !important; }",
      });
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto(base + "/ar", { waitUntil: "networkidle" });
    await ready(page);
    await page.screenshot({
      path: path.join(out, "07-homepage-mobile.png"),
      fullPage: true,
      animations: "disabled",
    });
    assert.equal(errors.length, 0, `browser errors: ${errors}`);
    const result = {
      passed: true,
      viewports: [375, 430, 768, 1024, 1440],
      routeChecks: checks,
      checkedLinks: [...links],
      accessibility:
        "axe WCAG A/AA automated checks passed for six primary pages at 1440px",
      behavior: [
        "project city/category/type filters and empty reset",
        "category query links",
        "four media filters",
        "plot keyboard select and arrow navigation",
        "plot category/status/search filters",
        "mobile alternative selection",
        "touch plot tap",
        "mobile menu and Escape focus",
        "reduced motion",
        "demo contact feedback without POST",
      ],
      browserErrors: errors,
      screenshots: fs
        .readdirSync(out)
        .filter((f) => f.endsWith(".png"))
        .map((f) => path.join(out, f)),
    };
    fs.writeFileSync(
      path.join(root, ".qa", "validation-results.json"),
      JSON.stringify(result, null, 2),
    );
    console.log(
      JSON.stringify(
        {
          passed: true,
          responsivePageChecks: checks.length,
          internalLinks: links.size,
          screenshots: result.screenshots.length,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
