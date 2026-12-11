import { cp, readdir, rm, writeFile } from 'node:fs/promises';

const source = new URL('../site/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const origin = 'https://misgraph.anormalm.com';
const pages = (await readdir(source)).filter(file => file.endsWith('.html')).sort();

// Only the generated output is replaced. Research data and downloads are copied
// verbatim, preserving the URLs within the former /misgraph/ directory.
await rm(dist, { recursive: true, force: true });
await cp(source, dist, { recursive: true });
await writeFile(new URL('.nojekyll', dist), '');
await writeFile(new URL('CNAME', dist), 'misgraph.anormalm.com\n');
await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(file => `  <url><loc>${origin}/${file === 'index.html' ? '' : file}</loc></url>`).join('\n')}
</urlset>
`);
await writeFile(new URL('404.html', dist), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page not found | MisGraph Benchmark</title><style>body{max-width:42rem;margin:12vh auto;padding:1.5rem;font:18px/1.6 system-ui;color:#142f48}a{color:#145da0}</style></head><body><main id="main"><h1>Page not found</h1><p>This MisGraph page could not be found.</p><p><a href="${origin}/">MisGraph leaderboard</a> · <a href="${origin}/methodology.html">Methodology</a> · <a href="https://anormalm.com/">Lifan Hu</a></p></main></body></html>\n`);
console.log(`Built ${pages.length} MisGraph pages with their original assets and downloads.`);
