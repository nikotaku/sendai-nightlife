// ビルドしたサイト（dist/）のサイト内リンクとページ内リンク（#…）が切れていないか確かめる。
// 切れていたら一覧を出して止める（npm run build の最後に動く）。

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

async function exists(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

/** /articles/foo/ → dist/articles/foo/index.html などを探す */
async function targetFile(pathname) {
  const clean = decodeURIComponent(pathname);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, `${clean}.html`), join(DIST, clean, 'index.html')];
  for (const c of candidates) if (await exists(c)) return c;
  return null;
}

const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

const files = await walk(DIST);
const htmlCache = new Map();
const read = async (f) => {
  if (!htmlCache.has(f)) htmlCache.set(f, await readFile(f, 'utf8'));
  return htmlCache.get(f);
};

const broken = [];
for (const file of files) {
  const html = await read(file);
  const page = `/${relative(DIST, file).split(sep).join('/')}`.replace(/index\.html$/, '');
  for (const [, href] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue; // 外部・mailto など
    const [pathPart, hash] = href.split('#');
    let target = file;
    if (pathPart) {
      const url = new URL(pathPart, `http://x${page}`);
      target = await targetFile(url.pathname);
      if (!target) {
        broken.push(`${page} → ${href}（ページがありません）`);
        continue;
      }
    }
    if (hash && target.endsWith('.html') && !idsOf(await read(target)).has(decodeURIComponent(hash))) {
      broken.push(`${page} → ${href}（見出し・場所がありません）`);
    }
  }
}

if (broken.length > 0) {
  console.error(`\nリンク切れが${broken.length}件あります:\n- ${broken.join('\n- ')}\n`);
  process.exit(1);
}
console.log(`リンクの確認：${files.length}ページ、切れているリンクはありません`);
