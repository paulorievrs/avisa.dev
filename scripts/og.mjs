// Gera public/og.png (1200x630) e public/apple-touch-icon.png (180x180) com Playwright.
// Rode com: node scripts/og.mjs
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = (f) => `data:font/woff2;base64,${readFileSync(`${root}public/fonts/${f}`).toString('base64')}`;
const mark = `<svg width="56" height="56" viewBox="0 0 24 24" fill="#fff"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h7.2a.8.8 0 0 1 .6 1.3A5 5 0 0 0 20 12.6a.8.8 0 0 1 1 .8V17.5a2.5 2.5 0 0 1-2.5 2.5H9l-4.2 2.6A.5.5 0 0 1 4 22.2V6.5Z"/><circle cx="19" cy="5" r="3"/></svg>`;
const base = `
@font-face{font-family:F;src:url(${font('fraunces.woff2')})}
@font-face{font-family:I;src:url(${font('inter.woff2')})}
@font-face{font-family:M;src:url(${font('commit-mono.woff2')})}
*{margin:0;box-sizing:border-box}body{background:#000;color:#f0f0f0;font-family:I}`;

const og = `<html><head><style>${base}
body{width:1200px;height:630px;padding:72px 80px;position:relative;overflow:hidden;
background:radial-gradient(60% 70% at 85% 0%,rgba(255,255,255,.12),transparent 70%),#000}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(70% 80% at 80% 30%,#000,transparent)}
.logo{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:600;letter-spacing:-.02em;position:relative}
h1{font-family:F;font-variation-settings:'opsz' 144;font-weight:400;font-size:104px;line-height:1;letter-spacing:-.02em;margin-top:70px;position:relative;
background:linear-gradient(to bottom right,#fff 30%,rgba(255,255,255,.5));-webkit-background-clip:text;color:transparent}
.code{position:absolute;left:80px;bottom:64px;font-family:M;font-size:24px;color:#a1a4a5;border:1px solid #2b2e32;border-radius:14px;padding:16px 22px;background:#0a0a0b}
.code b{color:#f0f0f0;font-weight:400}
</style></head><body><div class="grid"></div>
<div class="logo">${mark}Avisa</div>
<h1>WhatsApp para quem<br>cria com IA</h1>
<div class="code"><b>POST</b> api.avisa.dev/v1/messages · { "to": "5531…", "text": "Oi!" }</div>
</body></html>`;

const icon = `<html><head><style>${base}body{width:180px;height:180px;display:grid;place-items:center;background:#000}</style></head><body>${mark.replace(/56/g, '112')}</body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(og, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: `${root}public/og.png` });
await p.setViewportSize({ width: 180, height: 180 });
await p.setContent(icon, { waitUntil: 'load' });
await p.screenshot({ path: `${root}public/apple-touch-icon.png` });
await b.close();
console.log('og.png e apple-touch-icon.png gerados');
