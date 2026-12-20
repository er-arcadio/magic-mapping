# Magic Mapping site: setup instructions for a fresh session

You are starting from an empty repository. Build a static website, hosted on GitHub Pages, that teaches a way of thinking about magic, shows how famous stories fit that system, and lets anyone build their own world and print or save a filled-out description of it. A later phase adds accounts and multiple saved worlds.

Read this whole file before writing code. Ask the owner a question only where this file says "ask"; everywhere else, decide, and note the decision in `docs/DECISIONS.md`.

## 0. Inputs you need

The owner will give you two things. Put them in the repo before you start.

1. This file, as `docs/SETUP.md`.
2. `seed/magic-mapping.html`: the working prototype. It is a single page with all the content and logic you must carry over. **It is the source of truth for wording, data and scoring.** Do not rewrite its content from memory; extract it.

If `seed/magic-mapping.html` is missing, stop and ask for it.

## 1. What the site is

**Audience:** novelists, game masters, screenwriters and anyone building a story world who wants magic to produce plot, not just spectacle.

**Core idea:** a world of magic is not enough for a good story. Restrictions create friction, and friction creates plot. The site gives people a vocabulary (rules, turning points, stages, responses) and a way to trace how a world gets from "magic appears" to "society is stable."

**Four things the site does:**

1. **Learn.** Explain how to think about magic.
2. **Narratives.** Show famous stories placed on the same rules, so people see where their idea sits.
3. **Build.** A survey that produces a world description, shows how that world is likely to unfold, flags overlap with existing stories, and prints or saves as a PDF.
4. **Save.** Phase 1: save in the browser and export or import a file. Phase 2: accounts and many worlds.

**Tone:** plain, direct, no hype. Short sentences. Judgment scores are labelled as judgment.

## 2. The model (summary; the seed page has the full text)

### 2.1 Three categories of restriction
- **Internal:** will, belief, price (what the caster won't do).
- **External:** law, resource access, the source's own nature (what others won't allow, what the magic won't do).
- **Structural:** mastery, body, knowledge, transfer.

### 2.2 Twelve world rules (fixed for a world)
Option labels are exact; extract the descriptions from the seed.

| Key | Rule | Options |
|---|---|---|
| where | Where power lives | ownable, person |
| supply | Supply | steady, finite (Running out), will (Has a will) |
| access | Access | some, all |
| pop | Population | circle (1), group (2–100), crowd (200+), everyone. Auto-set to everyone when access is all |
| visibility | Visibility | hidden, marked |
| takeable | Can it be taken | no, yes |
| scale | Scale | human, breaking |
| reach | Reach | bounded, open |
| branches | Branches | flat, tiered |
| cost | Cost | free, priced |
| awaken | Awakening | leaks (Leaks out), practice (Found by practice), taught (Must be taught) |
| spread | Skill spread | even, stratified |

Use the exact internal keys from the seed's `AXES` array when you extract; the table above is a guide.

Count: 2 × 3 × 4 × 2 × 2 × 2 × 2 × 2 × 2 × 3 × 2 = **9,216 rule sets** (access and population combine into 4 valid pairs).

### 2.3 Three turning points (states that change during the story)
- **Price:** made public / buried. Applies only when Cost is priced.
- **Belief:** corrected / kept.
- **Ethic:** restraint / pragmatism / might wins.

Timing is derived, not chosen: price turns in Scramble if power leaks out or access is everyone, otherwise in Sorting. Ethic turns in Scramble if power leaks out or scale is world-breaking, otherwise in Sorting. Belief is always tested in Sorting. Belief starts **Feared** if power leaks out or casters are marked, otherwise **Underestimated**.

Complete worlds: 6 turning-point combinations for free magic, 12 for priced magic, so **82,944** in total.

### 2.4 Five stages
Arrival, Scramble, Sorting, Settlement, Stability (with fault lines that can break it).

### 2.5 Seven arrival types and nineteen responses
Extract both from the seed (`RESP` and the arrival object). Responses come in five groups: the state, institutions and faith, the market, casters themselves, settlement and balance.

### 2.6 Scoring engine
Each response and arrival type has a list of `R(when, pts, reason)` rules. A rule matches when every key in `when` includes the world's value. Sum the points: **3 or more is "strong", 1–2 is "possible", 0 is "unlikely"**. Every score must be able to show its reasons. Keep this logic as pure functions with tests.

### 2.7 Narrative overlap flag
Each story in the library has a rule placement (rules it leaves unclear are left out). For a world, compare only the rules the story specifies. Match percentage = matching rules / specified rules.
- 90% or more: **Already done**
- 75% to 89%: **Close**

Show which rules differ, so the message is "change this rule to separate your world," not "your idea is unusable." Always add the caveat: same rules do not mean the same plot.

Over all 9,216 rule sets with the seed's 22 stories, 486 are flagged done and 3,272 close. Use that as a regression test for your port.

## 3. The Seven Domains module (optional system layer)

A worked example of a magic taxonomy, kept separate from the objective framework above. The builder offers it as an optional step ("Use a domain system"). Keep it clearly labelled as one application of the framework, not part of it.

- **Domains, color, dominance score out of 30:** Reality 30 (white), Time 26 (amber), Space 21 (deep blue), Matter 17 (stone brown), Mind 16 (violet), Energy 15 (red), Life 14 (green). Dominance % = round(100 × score / 30).
- **Six verbs:** Sense, Destroy, Move, Bind or protect, Reshape, Create. The seed has the full sub-power table.
- **Five levels:** Beginner, Intermediate, Advanced, Expert, Master. Time shares across the four steps: 15%, 40%, 25%, 20%.
- **Years to mastery** = 60 × dominance × speed multiplier, never below the floor (see below).
- **Three tunable settings**, all shown as dropdowns and all driving every table:
  1. **Time can rewind** (allowed, or forward only). Forward only lowers Time's score from 26 to 23. Rewind allowed is the default.
  2. **Life reach** (touch required, or line of sight). Line of sight raises Life from 14 to 16. Touch required is the default.
  3. **Mastery speed multiplier.** Options: near-instant, ×0.001, ×0.01, ×0.1, ×0.25, ×0.5, ×1 (default), ×2, ×5, ×10, ×100. **Floor:** the first step (Beginner to Intermediate) never takes less than one day, so the total never goes below 1 / 0.15 days (about 6.7 days). At the near-instant setting every domain takes that floor.
- Everything derived from years must be computed, never typed: per-step years, cumulative years, age at each level (start age 18), how many domains can be mastered by an assumed lifespan of 80, the eight-year school (4 shared base years plus 4 focus years, about 4.8 years in the student's domain), and the level reached at graduation. Show spans under 60 days in days, under a year in months, otherwise years.
- If Reality takes under one year to master, set the world's **Skill spread** to "evens out" when handing off to the rules; otherwise "stratified".
- Tools in the example world: wands (required for all Beginners and Intermediates), potions and food (temporary, ingredients plus instructions), enchanted items (indefinite, made by 3 to 6 people from a book; 3 is weak, 6 is strong and lasting). Reality and Time can be held in items only as one very specific fixed application. Treat tools as free text in the builder, not as rules.

The seed's inline script at the end of the page (`Seven Domains tuning`) is the reference implementation. Port it to a module with tests, including the default values (Reality 60.0 years, Time 52.2, Space 42.0, Matter 34.2, Mind 31.8, Energy 30.0, Life 28.2).

## 4. Repository layout

```
/
  README.md
  LICENSE                      (ask the owner which license; default to none until told)
  package.json                 (only if you add a build step; see section 8)
  .github/workflows/pages.yml  (deploy)
  seed/magic-mapping.html      (prototype; never edit, never ship)
  docs/SETUP.md                (this file)
  docs/DECISIONS.md            (running log of choices you made)
  data/
    rules.json                 (12 rules, options, descriptions)
    turning-points.json
    stages.json
    arrivals.json
    responses.json             (19, with scoring rules and reasons)
    narratives.json            (stories with placements)
    domains.json               (Seven Domains data)
  src/ (or site root if no build)
    index.html                 home
    learn/                     concept pages
    narratives/                library and one page per story
    build/                     the survey
    world/                     results and printable sheet
    domains/                   the Seven Domains reference
    assets/                    css, js, fonts (self-hosted)
  scripts/
    extract-seed.mjs           turns the seed page into data/*.json
  tests/
```

## 5. Step one: extract the data

Write `scripts/extract-seed.mjs` (Node, no network) that reads `seed/magic-mapping.html`, finds the JavaScript data in its inline script, and writes `data/*.json`. In the seed, look for these names: `AXES`, `GROUPS`, `BENDS`, `RESP` (and the response group list near it), the arrivals object (starts with an `unnoticed:` entry), `WORKS` (the 22 stories; each has `n` name, `r` rules, `o` outcome), `SEVEN`, and the `DOMS` array inside the `Seven Domains tuning` block. The long prose sections (how to use, three categories, stages, fault lines) live in the HTML body; extract them into Markdown files under `content/` so pages are built from text, not hard-coded.

After extraction, run checks: 12 rules, 19 responses, 7 arrivals, 22 stories, and the counts in section 2.7.

## 6. Features in detail

### 6.1 Learn
Pages, in order: how to use the map; why restrictions make stories; the three categories; the twelve rules; turning points; from arrival to stability (draw the five-stage diagram as inline SVG); the nineteen responses; fault lines in stability; a short glossary. Each rule page shows the options, what each does to a story, and two or three stories that use each option.

### 6.2 Narratives
A library of stories, each with: title, medium, one-line outcome summary in your own words, rule placement (each rule with a value or "unclear"), and a notes field for where the story bends its own rules. Start with the seed's 22: Harry Potter, the Infinity Stones (Marvel films), Avatar: The Last Airbender, X-Men, My Hero Academia, Mistborn, Star Wars (the Force), Fullmetal Alchemist, Doctor Strange, Naruto, The Lord of the Rings, The Wheel of Time, The Kingkiller Chronicle, The Magicians, Percy Jackson, Death Note, The Stormlight Archive, Encanto, Shadow and Bone, Heroes, Jujutsu Kaisen, Frozen.

- Placements are the owner's reading, not fact. Say so on the page.
- Do not quote from any book, film or lyric. Use your own short summaries. Add a note that titles belong to their owners and the site is unaffiliated.
- Add a "Suggest a story" link that opens a prefilled GitHub issue.
- A comparison view: pick two stories, or a story and the user's world, and see which rules match and differ.
- A "Where does your idea sit?" shortcut: a compact version of the survey that only asks the twelve rules and shows the overlap flag.

### 6.3 Build (the survey)
A multi-step form. One screen per step, progress shown, back and forward always available, answers saved after every change.

1. **Basics:** world name, author, one-sentence premise.
2. **Rules:** twelve questions grouped as in the seed (source, who has it, what it can do, how people get good). Each option shows its description. Population is hidden when Access is everyone.
3. **Turning points:** only the ones that apply. Show the derived timing and starting belief, read-only.
4. **Domain system (optional):** off by default. When on, show the three tunable settings from section 3 and the live tables. A "Skip" path must exist.
5. **Tools and institutions (optional free text):** wands, potions, items, schools, guilds, wardens, anything else the owner of the world wants on the sheet.
6. **Open questions:** a free list, pre-seeded with prompts for any rule the person left unset.
7. **Review:** the full result (section 6.4).

Rules left unset are allowed. They show as "undecided" and are excluded from scoring and from the overlap comparison, with a visible note.

### 6.4 Result and printable sheet
The result page has two modes on one URL: on screen and print. The printable sheet contains, in this order:

1. Title block: world name, author, date, premise.
2. **World rules** table: the twelve rules, the chosen option, and a one-line meaning. Undecided rules shown as blank boxes.
3. **Turning points** with derived timing and starting belief.
4. **Stage by stage**: how it starts, who moves first, who rises, what order forms, what holds and what could break it (generated from the engine, with reasons).
5. **Likely responses:** strong and possible, each with its reasons.
6. **Overlap with existing stories:** the top three with match percentage and the rules that differ, plus a one-line suggestion for separating the world.
7. **Domain system** (if on): the three settings, ranked table, years to mastery, school summary.
8. **Tools and institutions**, **open questions** and **notes** with ruled blank lines for handwriting.
9. Footer: site name, date, and a short code that encodes the rules so the world can be rebuilt from it (see 6.5).

Print requirements:
- A dedicated `@media print` stylesheet. Black on white, no backgrounds required, readable when printed in grayscale.
- Works for Letter and A4. Avoid splitting a table row across pages. Page numbers in the footer where the browser allows.
- A **Print** button and a **Save as PDF** button. Both call the browser print flow; the PDF button explains in one line to choose "Save as PDF" as the destination. Do not depend on any third-party PDF service.
- Also offer **Download Markdown** (the same content as plain text).

### 6.5 Save, export, share
- Phase 1 storage: `localStorage`, behind a small storage interface (section 9) so Phase 2 can swap it. Allow many worlds in the browser from day one: a "My worlds" list with duplicate, rename, delete.
- **Export** a world as JSON and **import** it. Validate on import and reject unknown versions with a clear message.
- **Share code:** encode the rule choices and settings in the URL hash so a world can be shared as a link without a server. Never put free text in the hash.
- `localStorage` can be empty or throw in some browsers. Wrap every read and write in try/catch and fall back to memory with a visible notice.

### 6.6 Explorer
Port the seed's explorer: the twelve rules and three turning points as controls, the stage tracks, the response cards with strong, possible and unlikely styling, clicking a response to see its routes in, and "Take this route" buttons. Keep the "Has this been done?" panel at the top of the results.

## 7. Design and quality

- Mobile first; no horizontal overflow at 390 px width.
- Light and dark themes via CSS variables and `prefers-color-scheme`, plus a manual toggle.
- Keyboard accessible, visible focus, labels on every control, color never the only signal, WCAG AA contrast.
- Self-host fonts or use system fonts. **No external network requests** at runtime except the optional Phase 2 backend.
- No analytics or trackers in Phase 1.
- Keep the seed's look: warm paper background, serif headings, mono labels, restrained accent. Do not copy it pixel for pixel; tidy it.

## 8. Tech choices

Default to **plain HTML, CSS and ES modules with no framework and no build step.** Data loads from `data/*.json` with `fetch`. Reasons: GitHub Pages serves it as is, it is easy to maintain, and there is nothing to break. Add a build step (Vite is fine) only if you need it for templates or tests; if you do, record why in `docs/DECISIONS.md`.

- Pure logic (scoring, overlap, domains tuning, derived timing, share-code encoding) lives in modules with no DOM access, so it can be tested with Node's built-in test runner.
- Use relative URLs everywhere so the site works at `https://<user>.github.io/<repo>/` as well as on a custom domain.
- Add a `404.html` that links back home.
- Add a `.nojekyll` file.

## 9. Storage interface (design for Phase 2 now)

```js
// src/assets/js/storage.js
export interface WorldStore {
  list(): Promise<WorldSummary[]>;
  get(id): Promise<World | null>;
  save(world): Promise<World>;     // creates or updates, returns with id and updatedAt
  remove(id): Promise<void>;
}
```
Phase 1 implements `LocalStore`. All UI code talks only to this interface.

**World document (version 1):**
```json
{
  "version": 1,
  "id": "uuid",
  "name": "string",
  "author": "string",
  "premise": "string",
  "rules": { "where": "ownable", "supply": "steady", "...": "..." },
  "turning": { "priceBend": "public", "beliefBend": "corrected", "ethicBend": "pragmatic" },
  "domains": { "enabled": false, "rewind": "back", "lifeReach": "contact", "speed": "1" },
  "tools": "free text",
  "institutions": "free text",
  "openQuestions": ["..."],
  "notes": "free text",
  "createdAt": "ISO",
  "updatedAt": "ISO"
}
```
Unset rules are omitted from `rules`. Write a migration function for every future version bump.

## 10. Deploy to GitHub Pages

1. Ask the owner for the repository name and whether it is public. Create it with `gh repo create` if the owner has authorized the CLI; otherwise give them the exact commands.
2. Add `.github/workflows/pages.yml`: on push to `main`, upload the site folder (or the build output) with `actions/upload-pages-artifact` and deploy with `actions/deploy-pages`. Set `permissions: pages: write, id-token: write, contents: read`.
3. In the repository settings, set Pages source to **GitHub Actions**.
4. After the first deploy, open the live URL and check the home page, one narrative page, the builder, and the print preview.
5. Put the live URL in the README.

Do not commit secrets. Do not commit `seed/` to a public repo unless the owner says so; add it to `.gitignore` if asked.

## 11. Tests and acceptance criteria

Automated:
- Extraction produces 12 rules, 19 responses, 7 arrival types, 22 stories.
- Rule-set count is 9,216; complete worlds 82,944.
- Overlap flags: 486 rule sets "already done" and 3,272 "close" over the 22 stories.
- Defaults for the domain module match section 3 (Reality 60.0, Time 52.2, Space 42.0, Matter 34.2, Mind 31.8, Energy 30.0, Life 28.2). Forward-only Time gives 77% and 46.2 years. Near-instant gives 6.7 days for every domain with a one-day first step.
- Share-code round trip for random worlds.
- Import rejects malformed JSON and unknown versions.

Manual (use a headless browser to capture screenshots):
- The default world and the owner's example world (below) both produce a result page with no console errors.
- Print preview for both fits cleanly on Letter and A4, in grayscale.
- 390 px width has no horizontal scroll.
- Everything works with JavaScript storage blocked (falls back to memory with a notice).

**Example world to ship as a sample ("The Seven Domains world"):** access everyone; takeable yes; scale breaking; reach open; branches tiered; skill spread stratified; cost free; awakening taught; where power lives ownable; supply steady; visibility marked. Premise: magic is caught like an infection; nobody is born with it; once caught, the mark appears and an unlimited source lives in the carrier for life. Domain system on, defaults. Expect the overlap panel to show Naruto as "Close, 82%" (differs on where power lives and visibility).

## 12. Phase 2: accounts and many saved worlds (do not build until the owner says go)

Design for it now; build it later.

**Recommended backend:** Supabase (Postgres, Auth, Row Level Security), because the front end stays a static site on GitHub Pages. Ask the owner before choosing; Firebase is an acceptable alternative.

- **Auth:** email magic link first; optionally Google. No passwords stored by us. A signed-out user keeps working locally.
- **Schema:**
```sql
create table worlds (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  name text not null,
  doc jsonb not null,                 -- the world document, version 1
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table worlds enable row level security;
create policy "own worlds" on worlds
  for all using (owner = auth.uid()) with check (owner = auth.uid());
```
- **Sync rules:** on first sign-in, offer to upload local worlds. Last write wins, using `updated_at`; show a conflict notice if the server copy is newer than the local base. Keep the export button working forever.
- **Sharing (later):** a `public` flag and a read-only link, off by default.
- **Privacy:** store only the email and the worlds. Provide "Delete my account and data" that really deletes. No tracking. The anon key is public by design; Row Level Security is what protects the data, so write a test that proves one user cannot read another's rows.
- **Config:** keep the project URL and anon key in one `config.js`; never commit a service-role key.

## 13. Open design questions to carry into the site as "open questions" (do not decide these for the owner)

- How magic is caught in the example world (contact, blood, something else).
- Whether being marked and carrying magic for life counts as a Price (setting Cost to priced would add the price turning point and move the Naruto match to 73%).
- What 4 or 5 enchanters produce, and whether weak three-person enchantments fade.
- A wand's exact length and narrowness, and whether a wand can be disenchanted.
- Who owns and copies the enchanting books.
- Whether Life's rank should be revisited. The owner said leave it as is.

## 14. How to work

- Work in small commits with clear messages. Open a pull request per phase if the owner wants review.
- Keep `docs/DECISIONS.md` current: date, decision, reason.
- Build in this order and stop for a check-in after each: (1) extraction and tests, (2) learn and narratives pages, (3) the survey and result, (4) print and export, (5) deploy. Show screenshots at each check-in.
- If something in this file conflicts with the seed page, the seed wins for content and this file wins for structure. Note the conflict in `docs/DECISIONS.md`.

## 15. Definition of done for Phase 1

- Site is live on GitHub Pages and the URL is in the README.
- A person with no instructions can open it, build a world in under ten minutes, see the overlap flag, and print or save a PDF that reads well on paper.
- All tests pass in CI.
- README explains how to run locally, how to add a story, and how to deploy.
- `docs/DECISIONS.md` lists every choice you made that this file left open.
