# Magic Mapping

A static website that teaches a way of thinking about magic: restrictions create friction, and friction creates plot. It shows famous stories on the same rules, and lets anyone build their own world and print or save a filled-out description of it.

**Live site:** https://er-arcadio.github.io/magic-mapping/

## What is in it

- **Learn:** the twelve rules, three turning points, five stages, nineteen responses and fault lines.
- **Narratives:** 22 stories placed on the same rules, a compare view, famous characters matched to the seven domains, and "Where does your idea sit?"
- **Explore:** the interactive explorer, with the "Has this been done?" panel.
- **Build:** a seven-step survey, saved in the browser, with import and export, a share link, and a printable sheet (Print, Save as PDF, Download Markdown).
- **Laws:** the seven domains and what holds in any story: their order, limits, power ladders, years to master, and teaching. A switch keeps or suspends known physics and changes the years, levels and limits to match.
- **Choices:** what each story decides: versions of Life and Time, learning speed, adjustable variables, tendencies, tools, and an example school.

No framework, no build step, no analytics, no outside requests.

## Run it locally

You need Node 22 or later.

```bash
npm run serve
```

Then open http://localhost:8080/. The page loads its data with `fetch`, so opening the files directly will not work.

## Tests

```bash
npm test
```

Covers the extraction counts (12 rules, 19 responses, 7 arrivals, 22 stories), 9,216 rule sets and 82,944 complete worlds, the overlap flags (486 done, 3,272 close), the domain years and order, the published law tables against their formulas, share-code round trips, import validation and storage fallback.

## Add a story

1. Open `data/narratives.json` and add an object to `stories`:
   ```json
   { "id": "short-slug", "title": "Title", "medium": "Novels", "outcome": "One line, in your own words.",
     "rules": { "where": "person", "supply": "steady" }, "notes": "" }
   ```
   Leave out any rule the story leaves unclear. Values are the option keys in `data/rules.json`.
2. Do not quote from the work. Use your own short summary.
3. Run `npm test`. The overlap regression numbers (486 and 3,272) will change when the story count changes, so update them in `tests/engine.test.mjs` on purpose, and note it in `docs/DECISIONS.md`.

Visitors can also use the "Suggest a story" link, which opens a prefilled GitHub issue.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`: it runs the tests, assembles `src/`, `data/` and `content/` into `_site`, and publishes it with GitHub Pages. In the repository settings, set **Pages → Source** to **GitHub Actions** once.

All URLs are relative, so the site works at `https://<user>.github.io/<repo>/` and on a custom domain.

## Layout

```
src/            the site (HTML, CSS, ES modules)
data/           rules, responses, stories (extracted from the prototype) and domains (kept by hand)
content/        prose fragments for Learn (from the prototype), laws-* and choices-*
scripts/        extract-seed.mjs, extract-laws.mjs, make-pages.mjs, serve.mjs
tests/          Node's built-in test runner
docs/           SETUP.md (the brief) and DECISIONS.md (choices made)
seed/           the original prototype page and laws.md; git-ignored, never shipped
```

`npm run extract` rebuilds the twelve-rules data and Learn prose from `seed/magic-mapping.html`. `npm run extract:laws` rebuilds `content/laws-*` and most of `content/choices-*` from `seed/laws.md`, the source of truth for the domains. `data/domains.json` and the levels, tools, school and applied fragments are edited by hand. `node scripts/make-pages.mjs` rewrites the HTML page shells.

## Notes

Placements of stories on the rules are one reader's judgment, not fact. Titles belong to their owners, and this site is unaffiliated with them. Judgment scores are labelled as judgment.

Phase 2 (accounts and many saved worlds) is designed for in `src/assets/js/storage.js`, but not built.
