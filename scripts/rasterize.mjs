// Rasterizes SVG brand assets to PNG with Playwright (preinstalled globally). Run: node scripts/rasterize.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
import { readFileSync, writeFileSync } from 'node:fs';
const A = 'public/assets';
const b = await chromium.launch(); const pg = await b.newPage();
async function png(svgPath, out, w, h, transparent = true, bg) {
  const svg = readFileSync(svgPath, 'utf8');
  await pg.setViewportSize({ width: w, height: h });
  await pg.setContent(`<body style="margin:0;background:${transparent ? 'transparent' : bg || '#fff'}"><div style="width:${w}px;height:${h}px;display:grid;place-items:center">${svg.replace('<svg ', `<svg width="${w}" height="${h}" `)}</div></body>`);
  writeFileSync(out, await pg.screenshot({ omitBackground: transparent }));
}
await png(`${A}/brand/byme-app-icon.svg`, `${A}/brand/byme-app-icon-1024.png`, 1024, 1024, false);
await png(`${A}/brand/byme-app-icon.svg`, `${A}/brand/apple-touch-icon-180.png`, 180, 180, false);
await png(`${A}/brand/byme-favicon.svg`, `${A}/brand/favicon-16.png`, 16, 16);
await png(`${A}/brand/byme-favicon.svg`, `${A}/brand/favicon-32.png`, 32, 32);
// OG image
await pg.setViewportSize({ width: 1200, height: 630 });
const lock = readFileSync(`${A}/brand/byme-lockup-horizontal.svg`, 'utf8').replace('<svg ', '<svg width="620" ');
await pg.setContent(`<body style="margin:0;width:1200px;height:630px;background:linear-gradient(135deg,#F5F3FF,#E9E6FF);display:grid;place-items:center;font-family:Plus Jakarta Sans,Inter,sans-serif"><div style="text-align:center">${lock}<p style="font:800 56px/1.1 'Plus Jakarta Sans',sans-serif;color:#1B1640;margin:40px 0 0;letter-spacing:-.02em">Learn to code, by you.</p><p style="font:500 28px Inter,sans-serif;color:#6B6891;margin:12px 0 0">Short lessons. Real code. Built for you.</p></div></body>`);
writeFileSync(`${A}/brand/og-image-1200x630.png`, await pg.screenshot());
// chest PNGs
for (const [n, f] of [['closed', 'chest-body'], ['open', 'chest-body']]) await png(`${A}/rewards/${f}.svg`, `${A}/rewards/chest-${n}.png`, 400, 400);
// contact sheet for review
await pg.setViewportSize({ width: 1400, height: 700 });
const states = ['idle','listening','thinking','happy','proud','oops','sleepy','celebrating','waving'];
const tiles = states.map(s => `<figure style="margin:0;text-align:center;font:12px sans-serif">${readFileSync(`${A}/mascot/bo-${s}.svg`,'utf8').replace('<svg ','<svg width="130" ')}<figcaption>${s}</figcaption></figure>`).join('');
await pg.setContent(`<body style="margin:0;padding:20px;background:#FAF9FF;font-family:sans-serif"><div style="display:flex;gap:30px;align-items:center;margin-bottom:20px">${['mark','mark-mono','mark-reversed'].map(n=>readFileSync(`${A}/brand/byme-${n}.svg`,'utf8').replace('<svg ','<svg width="180" ')).join('')}${readFileSync(`${A}/brand/byme-lockup-horizontal.svg`,'utf8').replace('<svg ','<svg width="360" ')}${readFileSync(`${A}/brand/byme-lockup-stacked.svg`,'utf8').replace('<svg ','<svg width="160" ')}</div><div style="display:flex;gap:10px;flex-wrap:wrap">${tiles}</div></body>`);
await pg.screenshot({ path: '/tmp/claude-0/s/151511519733/scratchpad/sheet.png' });
await b.close();
