import { chromium } from 'playwright';
const BASE = 'https://rawasi-sa.vercel.app';
const b = await chromium.launch();
const shots = [
  [1440,900,'live-d-ar-hero','/ar',0],
  [1440,900,'live-d-ar-globe','/ar','globe'],
  [1440,900,'live-d-ar-map','/ar/projects/ajdal','map'],
  [834,1112,'live-t-ar-hero','/ar',0],
  [390,844,'live-m-ar-hero','/ar',0],
  [390,844,'live-m-ar-globe','/ar','globe'],
  [390,844,'live-m-ar-map','/ar/projects/ajdal','map'],
  [1440,900,'live-d-ar-services','/ar/services',0],
  [1440,900,'live-d-ar-media','/ar/media',0],
  [390,844,'live-m-ar-services','/ar/services',0],
];
for (const [w,h,name,path,target] of shots) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, isMobile:w<500, hasTouch:w<500 });
  const p = await ctx.newPage();
  try { await p.goto(BASE+path, { waitUntil:'networkidle', timeout:45000 }); } catch(e) { console.log(name,'goto slow'); }
  await new Promise(r=>setTimeout(r, target==='globe'?4000:2000));
  if (target === 'globe') { const el = p.locator('.gl').first(); if (await el.count()) { await el.scrollIntoViewIfNeeded(); await new Promise(r=>setTimeout(r,3500)); } }
  if (target === 'map') { const el = p.locator('.aj').first(); if (await el.count()) { await el.scrollIntoViewIfNeeded(); await new Promise(r=>setTimeout(r,1500)); } }
  await p.screenshot({ path:`/tmp/shots/${name}.png` });
  console.log(name,'ok');
  await ctx.close();
}
await b.close(); process.exit(0);
