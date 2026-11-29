/* Home Ledger — local gate checks (Node, no dependencies).
   Run: node test-site.mjs
   Checks: app_files, references, screenshots, dossier_matches, js_parses.
   Prints PASS/FAIL per check and exits 1 on any failure. */

import { readdirSync, readFileSync, statSync, existsSync, lstatSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, extname, basename, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('.', import.meta.url));
const appDir = join(repo, 'app');
const shotsDir = join(repo, 'screenshots');
const tmpDir = join(repo, '.test-tmp');

let failures = 0;

function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) failures++;
}

function walk(dir, out) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = lstatSync(full);
    out.push({ full, rel: relative(appDir, full), isDir: st.isDirectory(), isSymlink: st.isSymbolicLink(), size: st.size });
    if (st.isDirectory() && !st.isSymbolicLink()) walk(full, out);
  }
  return out;
}

/* --- app_files: plain files only, caps from the gate --- */
{
  const entries = walk(appDir, []);
  const files = entries.filter((e) => !e.isDir);
  const dirs = entries.filter((e) => e.isDir);
  const totalBytes = files.reduce((t, f) => t + f.size, 0);
  const badLink = entries.find((e) => e.isSymlink);
  const longPath = entries.find((e) => Buffer.byteLength(e.rel, 'utf8') > 1000);
  const index = join(appDir, 'index.html');
  const indexOk = existsSync(index) && statSync(index).isFile() && statSync(index).size <= 1024 * 1024;
  const ok =
    !badLink && !longPath && indexOk &&
    entries.length + 1 <= 993 && totalBytes <= 16 * 1024 * 1024;
  check(
    'app_files',
    ok,
    files.length + ' files, ' + dirs.length + ' dirs, ' + totalBytes + ' bytes' +
      (badLink ? '; symlink: ' + badLink.rel : '') +
      (longPath ? '; path over 1000 bytes: ' + longPath.rel : '') +
      (!indexOk ? '; index.html missing or over 1 MiB' : ''),
  );
}

/* --- references: nothing over the network, no runtime network calls --- */
{
  const entries = walk(appDir, []).filter((e) => !e.isDir);
  const sources = entries.filter((e) => ['.html', '.js', '.mjs', '.css'].includes(extname(e.rel)));
  const problems = [];
  for (const f of sources) {
    const text = readFileSync(f.full, 'utf8');
    if (/https?:\/\//.test(text)) problems.push(f.rel + ': absolute http(s) URL');
    if (/(?:src|href)\s*=\s*["']\/\//.test(text)) problems.push(f.rel + ': protocol-relative src/href');
    if (/from\s+["']\/\//.test(text) || /import\(\s*["']\/\//.test(text)) problems.push(f.rel + ': protocol-relative import');
    if (/\bfetch\s*\(/.test(text)) problems.push(f.rel + ': fetch()');
    if (/XMLHttpRequest/.test(text)) problems.push(f.rel + ': XMLHttpRequest');
    if (/\bWebSocket\s*\(/.test(text)) problems.push(f.rel + ': WebSocket');
    if (/\beval\s*\(/.test(text)) problems.push(f.rel + ': eval()');
    if (/\bnew\s+Function\s*\(/.test(text)) problems.push(f.rel + ': new Function');
  }
  check('references', problems.length === 0, problems.length ? problems.join('; ') : sources.length + ' source files, zero network references');
}

/* --- screenshots: 3-4 images, names, bytes, JPEG/PNG dimensions --- */
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) return null;
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: buf.readUInt16BE(off + 7), height: buf.readUInt16BE(off + 5) };
    }
    off += 2 + len;
  }
  return null;
}

function pngSize(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

{
  const names = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')) : [];
  const problems = [];
  if (names.length < 3 || names.length > 4) problems.push(names.length + ' files (need 3-4)');
  for (const name of names) {
    const full = join(shotsDir, name);
    const st = statSync(full);
    if (!st.isFile()) { problems.push(name + ': not a regular file'); continue; }
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('.') || name.startsWith('-')) problems.push(name + ': bad name');
    if (st.size > 256 * 1024) problems.push(name + ': ' + st.size + ' bytes (over 256 KiB)');
    const buf = readFileSync(full);
    const dims = jpegSize(buf) || pngSize(buf);
    if (!dims) { problems.push(name + ': not a whole JPEG or PNG'); continue; }
    const longSide = Math.max(dims.width, dims.height);
    const shortSide = Math.min(dims.width, dims.height);
    if (longSide > 1280) problems.push(name + ': long side ' + longSide + ' over 1280');
    if (shortSide < 360) problems.push(name + ': short side ' + shortSide + ' under 360');
  }
  const detail = names.map((n) => {
    const buf = readFileSync(join(shotsDir, n));
    const dims = jpegSize(buf) || pngSize(buf);
    return n + ' ' + (dims ? dims.width + 'x' + dims.height : '?') + ' ' + statSync(join(shotsDir, n)).size + 'B';
  }).join(', ');
  check('screenshots', problems.length === 0, problems.length ? problems.join('; ') : detail);
}

/* --- dossier_matches: main.ts twice into different dirs, byte-identical --- */
{
  let detail = '';
  let ok = false;
  try {
    const outA = join(tmpDir, 'out-a');
    const outB = join(tmpDir, 'out-b');
    rmSync(tmpDir, { recursive: true, force: true });
    mkdirSync(outA, { recursive: true });
    mkdirSync(outB, { recursive: true });
    execFileSync('node', ['main.ts'], { cwd: repo, env: { ...process.env, MAKEFUN_OUTPUT_DIR: outA }, stdio: 'pipe' });
    execFileSync('node', ['main.ts'], { cwd: repo, env: { ...process.env, MAKEFUN_OUTPUT_DIR: outB }, stdio: 'pipe' });
    const a = readFileSync(join(outA, 'dossier.json'));
    const b = readFileSync(join(outB, 'dossier.json'));
    ok = a.equals(b);
    detail = 'dossier.json ' + a.length + ' bytes, identical=' + ok;
  } catch (err) {
    detail = 'run failed: ' + String(err.message).split('\n')[0];
  }
  check('dossier_matches', ok, detail);
}

/* --- js_parses: every app .js/.mjs parses as a module --- */
{
  const entries = walk(appDir, []).filter((e) => !e.isDir && ['.js', '.mjs'].includes(extname(e.rel)));
  const bad = [];
  rmSync(join(tmpDir, 'parse'), { recursive: true, force: true });
  mkdirSync(join(tmpDir, 'parse'), { recursive: true });
  for (const f of entries) {
    const tmp = join(tmpDir, 'parse', basename(f.rel, extname(f.rel)) + '.mjs');
    copyFileSync(f.full, tmp);
    try {
      execFileSync('node', ['--check', tmp], { stdio: 'pipe' });
    } catch (err) {
      bad.push(f.rel);
    }
  }
  check('js_parses', bad.length === 0, bad.length ? 'unparsable: ' + bad.join(', ') : entries.length + ' files parse');
}

rmSync(tmpDir, { recursive: true, force: true });
console.log(failures === 0 ? 'ALL CHECKS PASS' : failures + ' CHECK(S) FAILED');
process.exit(failures ? 1 : 0);
