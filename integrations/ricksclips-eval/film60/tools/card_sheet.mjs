// Renders every baked card SVG side by side into one PNG (review sheet).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // uses the pre-installed / globally installed Playwright
import fs from 'node:fs';
const dir = process.argv[2] || 'scene/cards', out = process.argv[3] || 'review/card_sheet.png';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
const cells = files.map(f => `<div style="display:inline-block;width:240px;text-align:center;font:14px sans-serif"><img src="data:image/svg+xml;base64,${fs.readFileSync(dir + '/' + f).toString('base64')}" style="width:240px;height:450px;background:#e9e2cf"><br>${f}</div>`).join('');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 240 * 7, height: 960 } });
await p.setContent(`<body style="margin:0;background:#fff">${cells}</body>`); await p.waitForTimeout(300);
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true }); await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out);
