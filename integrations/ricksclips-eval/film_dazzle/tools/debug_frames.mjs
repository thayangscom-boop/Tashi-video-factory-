import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const SERVE = path.resolve('..'), EP = path.basename(path.resolve('.'));
const srv = http.createServer((q, r) => { const p = path.join(SERVE, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/${EP}/scene/index.html`); await p.waitForFunction(() => window.ENGINE_READY); await p.evaluate(() => window.setup());
for (const f of process.argv.slice(2).map(Number)) { await p.evaluate(f => window.renderFrame(f, { png: false }), f); console.log(f, JSON.stringify(await p.evaluate(() => window.debugState()))); }
await b.close(); srv.close();
