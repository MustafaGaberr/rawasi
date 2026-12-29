/* Run against a local production build. No third-party messages or form submissions. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const base = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const out = process.env.QA_OUT || path.resolve(__dirname, "../.qa/responsive");
const widths = [1440, 1024, 390, 375, 768, 430];
const results = [],
  problems = [],
  links = new Set();
fs.mkdirSync(out, { recursive: true });

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode().catch(() => {});
      }),
    );
  });
}
(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (err) => problems.push([page.url(), err.message]));
    const goto = async (url) => {
      const response = await page.goto(base + url, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(), 200, url);
      await ready(page);
    };
    const sitemap = await (await context.request.get(base + "/sitemap.xml")).text();
    const routes = [
      ...new Set(
        [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
          .map((m) => new URL(m[1]).pathname)
          .filter((u) => u !== "/")
          .concat("/credits"),
      ),
    ];
    for (const width of widths) {
      console.log("Inspecting", width, "px");
      await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
      for (const route of routes) {
        if (
          ![1440, 390, 1024].includes(width) &&
          /\/media\/|\/projects\/(?!ajdal)|^\/(terms|credits|privacy)/.test(route)
        )
          continue;
        await goto(route);
        const name = width + route.replaceAll("/", "-");
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          dir: document.documentElement.dir,
          missing: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
          headings: document.querySelectorAll("main h1").length,
          hrefs: [...document.links].filter((a) => a.origin === location.origin).map((a) => a.pathname),
        }));
        layout.hrefs.forEach((h) => links.add(h));
        delete layout.hrefs;
        if (layout.overflow > 1 || layout.missing.length || layout.headings !== 1 || layout.dir !== "rtl")
          problems.push([name, layout]);
        results.push({ name, ...layout });
        if ([1440, 390].includes(width)) {
          await page.screenshot({ path: path.join(out, name + ".jpg"), quality: 83 });
          if (width === 1440) {
            const { violations } = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
              .analyze();
            for (const v of violations)
              problems.push([
                name,
                v.id,
                v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary.slice(0, 225)]),
              ]);
          }
        }
      }
    }
    for (const h of links) assert.equal((await context.request.get(base + h)).status(), 200, h);
    console.log("Pages", results.length, "links", links.size);
    await page.setViewportSize({ width: 1440, height: 900 });
    await goto("/ar/projects");
    const cards = page.locator(".project-card");
    assert.equal(await cards.count(), 4);
    await page.getByLabel("القطاع", { exact: true }).selectOption("سكني");
    assert.equal(await cards.count(), 2);
    await page.getByLabel("المدينة", { exact: true }).selectOption("الرياض");
    assert.equal(await cards.count(), 0);
    await page.locator(".clear").click();
    await page.getByLabel("نوع المشروع", { exact: true }).selectOption("مخطط متعدد الاستخدامات");
    assert.equal(await cards.count(), 1);
    await page.getByLabel("عرض القائمة").click();
    await page.locator(".catalogue-list a").first().click();
    await page.waitForURL("**/ar/projects/ajdal");
    await page.locator(".project-cover a[href='#masterplan']").click();
    await page.locator("#masterplan").waitFor();
    const search = page.getByLabel("ابحث برقم القطعة");
    await search.fill("٥١٢");
    await page.getByText("قطعة رقم 512", { exact: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("plot"), "512");
    await page.locator(".aj-chip").last().click();
    assert.ok((await page.locator(".aj-plot.is-dim").count()) > 0);
    await page.locator(".aj-chip").first().click();
    await page.locator(".aj-canvas svg[role=group]").press("Enter");
    await page.getByText("قطعة رقم 1", { exact: true }).waitFor();
    await page.keyboard.press("ArrowRight");
    await page.getByText("قطعة رقم 2", { exact: true }).waitFor();
    await page.locator(".aj-panel .aj-cta-btn").click();
    await page.waitForURL("**/ar/contact?project=ajdal&plot=2");
    assert.match(await page.locator("select").inputValue(), /أجدال.*2/);
    await page.locator("input[name=name]").fill("اختبار");
    await page.locator("input[name=email]").fill("test@example.invalid");
    await page.locator("textarea").fill("رسالة تجريبية");
    await page.locator(".desk-form button[type=submit]").click();
    assert.match(
      decodeURIComponent(await page.locator(".draft-review a").last().getAttribute("href")),
      /رسالة تجريبية/,
    );
    await goto("/ar/services#s4");
    await page.locator("#s4 button[aria-expanded=true]").waitFor();
    await page.locator("#s3 button").click();
    assert.equal(await page.locator("#s3 button").getAttribute("aria-expanded"), "true");
    await goto("/ar/projects/north-industrial");
    await page.locator(".photos button").first().click();
    await page.keyboard.press("ArrowLeft");
    assert.match(await page.locator(".viewer").innerText(), /2 من 3/);
    await page.keyboard.press("Escape");
    assert.ok(!(await page.locator(".viewer").isVisible()));
    await goto("/ar");
    await page.locator("#portfolio").waitFor();
    const hpsCards = page.locator("#portfolio .hps-card");
    assert.equal(await hpsCards.count(), 4);
    for (const href of await hpsCards.evaluateAll((els) => els.map((el) => el.getAttribute("href"))))
      assert.match(href || "", /^\/ar\/projects\//);
    await page.locator(".home-services").waitFor();
    await page.locator(".home-media").waitFor();
    await page.locator("#contact").waitFor();
    const atlas = page.locator("#world");
    await atlas.scrollIntoViewIfNeeded();
    assert.equal(await page.locator(".map-modal").count(), 0);
    assert.equal(await atlas.locator(".gl-credit").count(), 0);
    await atlas.locator(".gl-fluid-trigger").click();
    await atlas.locator(".gl-fluid-item[data-city='riyadh']").click();
    await atlas.locator(".gl-citywrap").waitFor();
    assert.equal(await atlas.locator(".gl-panel.is-open").count(), 0);
    await atlas.locator(".cm-mk").first().click();
    await atlas.locator(".gl-panel.is-open").waitFor();
    assert.match(await atlas.locator(".gl-panel").innerText(), /صناعية الشمال/);
    await atlas.locator(".gl-mini").click();
    await atlas.locator(".gl-citywrap").waitFor({ state: "detached" });
    await page.locator(".wide-nav button").click();
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".wide-nav button").getAttribute("aria-expanded"), "false");
    const touch = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    await touch.goto(base + "/ar");
    await touch.locator("#world").scrollIntoViewIfNeeded();
    await touch.locator(".gl-fluid-trigger").tap();
    await touch.locator(".gl-fluid-item[data-city='riyadh']").tap();
    await touch.locator(".gl-citywrap").waitFor();
    assert.equal(await touch.locator(".gl-panel.is-open").count(), 0);
    await touch.locator(".hamburger").tap();
    await touch.locator(".mobile-nav a[href='/ar/projects']").tap();
    await touch.waitForURL("**/ar/projects");
    await touch.locator(".project-card a").first().tap();
    await touch.waitForURL("**/ar/projects/ajdal");
    await touch.locator(".project-cover .line-link").tap();
    await touch.locator(".aj-canvas").scrollIntoViewIfNeeded();
    const point = await touch.locator(".aj-plot").evaluateAll((ps) => {
      for (const p of ps) {
        const r = p.getBoundingClientRect(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2;
        if (document.elementFromPoint(x, y) === p) return { x, y, n: p.dataset.plot };
      }
    });
    assert.ok(point);
    await touch.touchscreen.tap(point.x, point.y);
    await touch.getByText("قطعة رقم " + point.n, { exact: true }).waitFor();
    await touch.close();
    console.log("Keyboard, touch, filters, map, plans, gallery, enquiry and reduced motion passed.");
  } finally {
    fs.writeFileSync(
      path.join(out, "audit.json"),
      JSON.stringify({ results, problems, links: [...links] }, null, 2),
    );
    console.log("Problems", problems.length, JSON.stringify(problems.slice(0, 4)).slice(0, 1200));
    await browser.close();
  }
  assert.equal(problems.length, 0);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
