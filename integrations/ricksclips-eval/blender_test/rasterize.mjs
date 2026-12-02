// SVG character cards -> transparent PNG (2x) for Blender. node rasterize.mjs <cardsDir> <outDir> key1,key2
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [src, out, keys] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 800, height: 1500 }, deviceScaleFactor: 2 });
for (const k of keys.split(',')) { await p.setContent(`<body style="margin:0;background:transparent">${fs.readFileSync(`${src}/${k}.svg`, 'utf8')}</body>`); await p.screenshot({ path: `${out}/${k}.png`, omitBackground: true }); console.log(k); }
await b.close();
