import { chromium } from 'playwright';
const BASE='https://rawasi-sa.vercel.app';
const b = await chromium.launch();
for (const [path,name,w] of [['/ar/services','live-d-services',1440],['/ar/about','live-d-about',1440],['/ar/contact','live-d-contact',1440],['/ar/media','live-d-media',1440],['/ar/projects','live-d-projects',1440],['/ar/media/article-8','live-d-article',1440]]) {
  const ctx = await b.newContext({ viewport:{width:w,height:900} });
  const p = await ctx.newPage();
  try { await p.goto(BASE+path,{waitUntil:'networkidle',timeout:45000}); } catch { console.log(name,'slow'); }
  await new Promise(r=>setTimeout(r,1500));
  const over = await p.evaluate(()=> document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const h1 = await p.locator('h1').first().textContent().catch(()=>null);
  await p.screenshot({ path:`/tmp/shots/${name}.png` });
  console.log(name, '| overflow:', over, '| h1:', (h1||'').slice(0,40));
  await ctx.close();
}
await b.close(); process.exit(0);
