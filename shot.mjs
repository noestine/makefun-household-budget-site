/* Home Ledger — screenshot run (Node + playwright-core, Chromium from
   the local Playwright cache; no packages installed into the repo).
   Serves app/ with the kit's serve.ts, opens every view in shots.json,
   waits for window.__shotReady, saves a JPEG per view, and re-shoots at
   lower quality if a shot goes over 256 KiB. Also reports console
   errors, page errors and failed requests. Run: node shot.mjs */

import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/tmp/pw/node_modules/playwright-core');

const repo = fileURLToPath(new URL('.', import.meta.url));
const shots = JSON.parse(readFileSync(join(repo, 'shots.json'), 'utf8'));
const chromePath = join(process.env.HOME, '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const PORT = 8901;

const MARKERS = {
  '#/': 'November at a glance',
  '#/planner': '50/30/20 planner',
  '#/expenses': 'November expenses',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer() {
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch('http://127.0.0.1:' + PORT + '/');
      if (res.ok) return true;
    } catch (err) {
      /* not up yet */
    }
    await sleep(100);
  }
  return false;
}

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: repo, stdio: 'pipe' });
let failures = 0;

try {
  if (!(await waitForServer())) {
    console.log('FAIL  server did not come up on port ' + PORT);
    process.exit(1);
  }
  const browser = await chromium.launch({ executablePath: chromePath, args: ['--no-sandbox'] });
  for (const shot of shots) {
    const context = await browser.newContext({ viewport: shot.viewport });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push('console: ' + msg.text());
    });
    page.on('pageerror', (err) => problems.push('pageerror: ' + String(err)));
    page.on('requestfailed', (req) => problems.push('request failed: ' + req.url()));
    const url = 'http://127.0.0.1:' + PORT + '/' + shot.path;
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
    const text = await page.evaluate(() => document.body.innerText);
    const marker = MARKERS[shot.path];
    if (marker && !text.includes(marker)) problems.push('marker missing: ' + marker);
    let quality = 82;
    let buf = Buffer.alloc(0);
    for (let attempt = 0; attempt < 4; attempt++) {
      buf = await page.screenshot({ type: 'jpeg', quality });
      if (buf.length <= 256 * 1024 || quality <= 50) break;
      quality -= 12;
    }
    const out = join(repo, 'screenshots', shot.file);
    writeFileSync(out, buf);
    const size = statSync(out).size;
    const ok = problems.length === 0 && size <= 256 * 1024;
    if (!ok) failures++;
    console.log(
      (ok ? 'PASS' : 'FAIL') + '  ' + shot.file + ' ' + shot.viewport.width + 'x' + shot.viewport.height +
        ' quality ' + quality + ' ' + size + ' bytes' +
        (problems.length ? ' — ' + problems.join('; ') : ''),
    );
    await context.close();
  }
  await browser.close();
} finally {
  server.kill();
}

console.log(failures === 0 ? 'ALL SHOTS OK' : failures + ' SHOT(S) FAILED');
process.exit(failures ? 1 : 0);
