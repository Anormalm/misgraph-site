import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';

const source = new URL('../site/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const origin = 'https://misgraph.anormalm.com';
const pages = (await readdir(source)).filter(file => file.endsWith('.html'));

test('all migrated pages use the new canonical address and retain portfolio attribution', async () => {
  assert.deepEqual(pages.sort(), [
    'analysis.html', 'benchmark.html', 'calibration.html', 'difficulty.html',
    'evaluate.html', 'history.html', 'index.html', 'inspect.html',
    'methodology.html', 'ordering.html', 'paper-results.html', 'pilot.html',
    'reproduce.html', 'results.html', 'run.html', 'triangle.html',
  ]);
  for (const file of pages) {
    const html = await readFile(new URL(file, dist), 'utf8');
    const canonical = `${origin}/${file === 'index.html' ? '' : file}`;
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), file);
    assert.ok(html.includes('href="https://anormalm.com/"'), file);
    assert.ok(html.includes('id="main"'), file);
    assert.doesNotMatch(html, /https:\/\/anormalm\.com\/misgraph\//, file);
    assert.doesNotMatch(html, /(?:href|src)=["']\/misgraph\//, file);
  }
});

test('all local links, styles and scripts resolve from the new site root', async () => {
  for (const file of pages) {
    const html = await readFile(new URL(file, dist), 'utf8');
    for (const [, href] of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
      const resolved = new URL(href, `${origin}/${file}`);
      if (resolved.origin !== origin) continue;
      const path = decodeURIComponent(resolved.pathname.slice(1)) || 'index.html';
      assert.ok((await stat(new URL(path, dist))).isFile(), `${file}: ${href}`);
    }
  }
});

test('published paper, poster and benchmark release keep their original bytes', async () => {
  const hashes = {
    'downloads/paper.pdf': '1bb584c6cd64445fbb0cee1bc25b857de431dce3703b51505da8814fdaecea41',
    'downloads/poster.pdf': '17c32173b416dfc53ad17202b3bd0897d0c0c0bdef05f5a175c951c9cd105d6b',
    'downloads/hard-v1/groundlm_hard_v1.zip': 'b1f7f7e87e0578d3632b6fe206c7307cc5f62fa7d7f46c5f640bf0f1700c09c3',
  };
  for (const [file, hash] of Object.entries(hashes)) {
    assert.equal(createHash('sha256').update(await readFile(new URL(file, dist))).digest('hex'), hash, file);
  }
});

test('DNS, indexing and citation metadata use the subdomain', async () => {
  assert.equal(await readFile(new URL('CNAME', dist), 'utf8'), 'misgraph.anormalm.com\n');
  assert.ok((await readFile(new URL('robots.txt', dist), 'utf8')).includes(`${origin}/sitemap.xml`));
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, pages.length);
  for (const file of pages) {
    assert.ok(sitemap.includes(`<loc>${origin}/${file === 'index.html' ? '' : file}</loc>`), file);
  }
  assert.doesNotMatch(sitemap, /404\.html|anormalm\.com\/misgraph/);
  assert.ok((await readFile(new URL('downloads/hard-v1/citation.bib', dist), 'utf8')).includes(`${origin}/`));
  assert.match(await readFile(new URL('404.html', dist), 'utf8'), /noindex, follow/);
});
