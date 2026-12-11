# MisGraph website

Standalone research website for **MisGraph**, intended for
<https://misgraph.anormalm.com/>.

- Website source: `site/` in this repository.
- Evaluation code: <https://github.com/Anormalm/graph_evidence> (unchanged).
- Personal website: <https://anormalm.com/> (separate deployment).

The site was copied from `public/misgraph/` at commit
`3a77cabc2c2c4060f62233dfff7443dc00c461d1` of
`Anormalm/anormalm.github.io` on 2026-12-11. Research results, downloadable
releases, paper, poster, fonts, and their licenses are preserved. Only website
addresses, citation URLs, and the portfolio backlink changed. Existing license
notices remain applicable; this migration does not relicense research artifacts.

## Development and publication

Node 22 or newer; no dependencies need to be installed.

```sh
npm run build
npm test
python3 -m http.server 4174 --directory dist --bind 127.0.0.1
```

Changes pushed to `main` are tested and published by `.github/workflows/deploy.yml`.
Future MisGraph website updates belong in this repository, not the archived
`public/misgraph/` copy in the portfolio repository.

## Domain cutover

The GitHub Pages custom domain must be `misgraph.anormalm.com`. Add this DNS
record at GoDaddy, leaving the apex and `www` records untouched:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | misgraph | anormalm.github.io |

After DNS resolves and GitHub issues the certificate, enable Enforce HTTPS.
Only then switch the portfolio links and activate its legacy-page redirects.
Verify `/`, `/history.html`, `/run.html`, `/methodology.html`, and downloads on
the new origin. Legacy `/misgraph/` HTML URLs should retain their page path,
query, and fragment when redirected. Binary/data download URLs remain served
at the old paths so citations, scripts, and bookmarks continue to work.

Do not delete the existing `/misgraph/` directory or its downloads during the
cutover. Until DNS and HTTPS are ready, the old site remains fully functional.
