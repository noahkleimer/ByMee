/** Generates static brand + mascot + icon SVGs into public/assets. Run: npm run assets */
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createElement as h } from 'react';
import { Mark } from '../src/brand/Logo';
import { Bo, BO_STATES } from '../src/brand/Bo';

const out = (p: string, s: string) => { mkdirSync(p.split('/').slice(0, -1).join('/'), { recursive: true }); writeFileSync(p, s); };
const strip = (s: string, xmlns = true) => (xmlns ? s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') : s);
const A = 'public/assets';
const INK = '#1B1640', P = '#5B4CFF', Y = '#FFC93C';
const marks = (v: 'full' | 'mono' | 'reversed') => strip(renderToStaticMarkup(h(Mark, { variant: v, size: 512 })).replace(/var\(--bm-ink-900\)/g, INK));
const inner = (s: string) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<title>.*?<\/title>/, '');
const wm = (x: number, y: number, size: number, rev = false, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Plus Jakarta Sans, Inter, system-ui, sans-serif" font-weight="800" font-size="${size}" letter-spacing="${-size * .02}"><tspan fill="${rev ? '#fff' : INK}">By</tspan><tspan fill="${rev ? '#fff' : P}">Me</tspan></text>`;

out(`${A}/brand/byme-mark.svg`, marks('full'));
out(`${A}/brand/byme-mark-mono.svg`, marks('mono'));
out(`${A}/brand/byme-mark-reversed.svg`, marks('reversed').replace('<svg ', '<svg style="background:#1B1640" '));
out(`${A}/brand/byme-wordmark.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 90" role="img"><title>ByMe</title><desc>ByMe wordmark</desc>${wm(0, 70, 84)}</svg>`);
out(`${A}/brand/byme-lockup-horizontal.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 130" role="img"><title>ByMe</title><desc>ByMe horizontal lockup</desc><g transform="translate(0,0) scale(.25)">${inner(marks('full'))}</g>${wm(140, 90, 84)}</svg>`);
out(`${A}/brand/byme-lockup-stacked.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 280" role="img"><title>ByMe</title><desc>ByMe stacked lockup</desc><g transform="translate(78,0) scale(.28)">${inner(marks('full'))}</g>${wm(150, 250, 84, false, 'middle')}</svg>`);
const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img"><title>ByMe app icon</title><rect width="1024" height="1024" rx="225" fill="${P}"/><g transform="translate(176,176) scale(1.4)">${inner(marks('reversed'))}</g></svg>`;
out(`${A}/brand/byme-app-icon.svg`, appIcon);
out(`${A}/brand/byme-favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>ByMe</title><path d="M12 11V53 M12 41 C12 33 17 30 21 30 C27 30 31 35 31 42 C31 49 27 53 21 53 C16 53 12 50 12 45" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 11 C50 11 50 14 50 19 V28 C50 31 51 32 53 32 C51 32 50 33 50 36 V45 C50 50 50 53 46 53" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="39" cy="32" r="3.5" fill="${Y}"/></svg>`);
out(`${A}/brand/byme-favicon-alert.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="${Y}"/></svg>`);

for (const s of BO_STATES) out(`${A}/mascot/bo-${s}.svg`, strip(renderToStaticMarkup(h(Bo, { state: s, size: 240, animated: false }))));

// Custom icon set (64 grid). Simple, rounded, primary + accent.
const ic = (n: string, body: string) => out(`${A}/icons/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img"><title>${n}</title>${body}</svg>`);
const s4 = `stroke="${P}" stroke-width="4"`;
ic('node-lesson', `<path d="M10 14 Q22 10 32 16 Q42 10 54 14 V50 Q42 46 32 52 Q22 46 10 50Z" fill="#fff" ${s4}/><path d="M32 16V52" ${s4}/><path d="M46 4 L48 9 L53 11 L48 13 L46 18 L44 13 L39 11 L44 9Z" fill="${Y}" stroke="none"/>`);
ic('node-bug', `<ellipse cx="32" cy="38" rx="14" ry="16" fill="#fff" ${s4}/><path d="M32 22V54M18 34H8M46 34H56M20 46L10 52M44 46L54 52" ${s4}/><path d="M26 22 Q24 12 18 8M38 22 Q40 12 46 8" stroke="${Y}" stroke-width="4"/>`);
ic('node-project', `<rect x="8" y="34" width="20" height="20" rx="4" fill="#fff" ${s4}/><rect x="32" y="34" width="20" height="20" rx="4" fill="#fff" ${s4}/><rect x="20" y="12" width="20" height="20" rx="4" fill="${Y}" stroke="${P}" stroke-width="4"/><path d="M50 8 L58 16" stroke="${P}" stroke-width="4"/>`);
ic('node-boss', `<path d="M8 48 L10 20 L22 32 L32 14 L42 32 L54 20 L56 48Z" fill="#fff" ${s4}/><circle cx="32" cy="14" r="5" fill="${Y}" stroke="${P}" stroke-width="3"/><path d="M8 54H56" ${s4}/>`);
ic('node-locked', `<rect x="14" y="28" width="36" height="26" rx="6" fill="#DCDAEA" stroke="#B8B6CE" stroke-width="4"/><path d="M22 28V20 a10 10 0 0 1 20 0 V28" stroke="#B8B6CE" stroke-width="4"/>`);
ic('gem', `<path d="M32 6 L54 24 L32 58 L10 24Z" fill="${P}" stroke="${INK}" stroke-width="3"/><path d="M10 24H54M32 6 L24 24 L32 58 L40 24Z" stroke="${Y}" stroke-width="3" fill="none"/>`);
ic('energy', `<path d="M36 4 L14 36 H30 L26 60 L50 26 H34Z" fill="${Y}" stroke="${INK}" stroke-width="3.5"/>`);
ic('xp-star', `<path d="M32 6 L39 24 L58 25 L43 37 L48 56 L32 45 L16 56 L21 37 L6 25 L25 24Z" fill="${Y}" stroke="${INK}" stroke-width="3"/>`);
ic('streak-flame', `<path d="M32 4 C38 16 52 22 52 40 A20 20 0 0 1 12 40 C12 30 20 26 22 16 C26 20 28 22 30 24 C32 18 32 10 32 4Z" fill="${P}" stroke="${INK}" stroke-width="3"/><path d="M32 30 C36 38 42 40 42 48 A10 10 0 0 1 22 48 C22 42 30 38 32 30Z" fill="${Y}"/>`);
ic('chest', `<defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#D98A45"/><stop offset="1" stop-color="#9C5526"/></linearGradient><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE58A"/><stop offset="1" stop-color="#E09A12"/></linearGradient></defs><rect x="7" y="30" width="50" height="26" rx="5" fill="url(#cw)" stroke="#5A2E12" stroke-width="3"/><rect x="15" y="30" width="6" height="26" fill="url(#cg)"/><rect x="43" y="30" width="6" height="26" fill="url(#cg)"/><path d="M6 32 V24 Q6 10 32 10 Q58 10 58 24 V32Z" fill="url(#cw)" stroke="#5A2E12" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="27" width="12" height="14" rx="3" fill="url(#cg)" stroke="#9A5B08" stroke-width="2.5"/><circle cx="32" cy="33" r="2" fill="#5A2E12"/>`);
for (const [n, c] of [['python', '🐍'], ['javascript', 'JS'], ['swift', 'Sw'], ['sql', 'SQL'], ['html-css', '<>'], ['rust', 'Rs'], ['csharp', 'C#'], ['custom', '+']]) ic(`topic-${n}`, `<rect x="6" y="6" width="52" height="52" rx="14" fill="${P}"/><text x="32" y="40" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="${c.length > 2 ? 18 : 24}" fill="#fff" stroke="none">${c === '🐍' ? 'Py' : c}</text>`);

// Rewards
out(`${A}/rewards/reward-gem.svg`, readIcon('gem')); out(`${A}/rewards/reward-xp.svg`, readIcon('xp-star'));
out(`${A}/rewards/reward-freeze.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"><title>Streak freeze</title><path d="M32 6V58M8 32H56M15 15L49 49M49 15L15 49"/></svg>`);
out(`${A}/rewards/chest-body.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130"><title>Chest body</title><defs><linearGradient id="g" x1="0" y1=".2" x2="1" y2=".8"><stop stop-color="#FFD86B"/><stop offset="1" stop-color="#F7B21B"/></linearGradient></defs><rect x="10" y="10" width="180" height="110" rx="16" fill="url(#g)" stroke="${INK}" stroke-width="4"/><rect x="10" y="48" width="180" height="22" fill="${P}"/><rect x="86" y="40" width="28" height="38" rx="8" fill="${Y}" stroke="${INK}" stroke-width="4"/></svg>`);
out(`${A}/rewards/chest-lid.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70"><title>Chest lid</title><defs><linearGradient id="g" x1="0" y1=".2" x2="1" y2=".8"><stop stop-color="#FFD86B"/><stop offset="1" stop-color="#F7B21B"/></linearGradient></defs><path d="M10 64 V40 Q10 6 100 6 Q190 6 190 40 V64Z" fill="url(#g)" stroke="${INK}" stroke-width="4"/><rect x="10" y="40" width="180" height="16" fill="${P}"/></svg>`);

// Backgrounds + patterns
out(`${A}/bg/dot-grid.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="2" cy="2" r="1.4" fill="#B8B6CE" opacity=".5"/></svg>`);
const pat = (n: string, b: string) => out(`${A}/bg/unit-pattern-${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><g fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".12" fill-rule="evenodd">${b}</g></svg>`);
pat('dots', '<circle cx="12" cy="12" r="3"/><circle cx="36" cy="36" r="3"/>');
pat('waves', '<path d="M0 24 Q12 12 24 24 T48 24" fill="none" stroke-width="3"/>');
pat('triangles', '<path d="M12 6 L20 20 H4Z"/><path d="M36 28 L44 42 H28Z"/>');

// Illustrations: simple floating-island scenes with Bo
const scene = (name: string, w: number, hgt: number, caption: string, accent = P) => out(`${A}/illustrations/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}" role="img"><title>${caption}</title><desc>${caption}</desc><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E9E6FF"/><stop offset="1" stop-color="#F5F3FF"/></linearGradient></defs><rect width="${w}" height="${hgt}" rx="28" fill="url(#s)"/><ellipse cx="${w / 2}" cy="${hgt * .78}" rx="${w * .3}" ry="${hgt * .09}" fill="#1B1640" opacity=".1"/><rect x="${w * .2}" y="${hgt * .6}" width="${w * .6}" height="${hgt * .18}" rx="${hgt * .09}" fill="#fff"/><rect x="${w * .28}" y="${hgt * .25}" width="${w * .26}" height="${hgt * .3}" rx="14" fill="${INK}"/><rect x="${w * .31}" y="${hgt * .31}" width="${w * .12}" height="8" rx="4" fill="${accent}"/><rect x="${w * .31}" y="${hgt * .39}" width="${w * .18}" height="8" rx="4" fill="#9C99BF"/><circle cx="${w * .66}" cy="${hgt * .42}" r="${hgt * .12}" fill="${Y}"/><path d="M${w * .62} ${hgt * .42} l${hgt * .03} ${hgt * .04} l${hgt * .06} -${hgt * .08}" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
for (let i = 1; i <= 7; i++) scene(`onboarding-q${i}`, 800, 500, `Onboarding question ${i}`);
['how-step-1', 'how-step-2', 'how-step-3', 'practice-lessons', 'practice-bugs', 'practice-projects'].forEach(n => scene(n, 480, 360, n.replace(/-/g, ' ')));
['empty-learn', 'empty-mistakes', 'empty-achievements'].forEach(n => scene(n, 400, 300, n.replace(/-/g, ' ')));
scene('404-off-path', 600, 400, 'A sign reading: This page is off the path'); scene('paywall-bo-crown', 1200, 700, 'Bo wearing a small crown'); scene('hero-composition', 1200, 900, 'Bo beside a code window and progress card'); scene('cta-band-shapes', 1600, 400, 'Floating shapes');

import { readFileSync } from 'node:fs';
function readIcon(n: string) { return readFileSync(`${A}/icons/${n}.svg`, 'utf8'); }
console.log('assets written');
