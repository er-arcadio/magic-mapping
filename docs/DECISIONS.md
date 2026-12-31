# Decisions

A running log of choices this file's setup brief left open, or where the build departed from it. Newest last within each date.

## 2026-12-20

| Decision | Reason |
| --- | --- |
| **No build step.** Plain HTML, CSS and ES modules. `package.json` exists only to run tests and a local server. | GitHub Pages serves it as is. Nothing to break. |
| **Site root is `src/`; `data/` and `content/` sit at the repo root.** The deploy workflow assembles `_site` from `src/`, `data/` and `content/`. `scripts/serve.mjs` mirrors that for local use. | Keeps the layout in the brief and keeps `seed/` out of the published site by construction. |
| **`seed/` is git-ignored and not committed.** | The brief says not to commit it to a public repo unless the owner says so. The extracted data in `data/` and `content/` is committed, so the site and tests do not need the seed. Re-run `npm run extract` with the seed in place to regenerate. |
| **Prose is extracted to HTML fragments in `content/`, not Markdown.** | The seed's prose is tables, an SVG figure and definition lists. Converting to Markdown and back would lose or distort them. Fragments are the seed's own markup, loaded with `fetch`. |
| **The seed's "How to use this map" and "Where each idea lives" sections were not carried over.** I wrote a short new "How to use the map" page. | Both describe the seed's single-page structure (parts one and two, section numbers) and would be wrong on a multi-page site. |
| **Option keys follow the seed, not the brief's table.** Population is `one`, `circle` (2\u2013100), `many` (200+), `all`. The brief names them circle/group/crowd/everyone. | The brief says the seed wins for content. |
| **"Close" count in the regression test uses the seed's rule:** a rule set is "close" when its best story is 75\u201389% and not already flagged done. | That is how the seed's 3,272 is produced. The per-world panel still lists every done story and up to three close ones. |
| **One page per story is `narratives/story.html?id=\u2026`, not 22 static files.** | Static hosting, no build step. The page is generated from `data/narratives.json`, so adding a story is a one-object edit. |
| **Story `medium` values are mine; `outcome` text is the seed's.** `notes` (where a story bends its own rules) is empty for now. | The seed has no medium or notes. The page says "No notes yet" rather than inventing any. |
| **Domain settings key `life` in the seed is `lifeReach` in the world document**, with values `contact` and `sight`. | The brief's document example uses `lifeReach`. |
| **When the domain system is on, Skill spread is set automatically** from the mastery speed (evens out if Reality takes under one year, otherwise stratified) and set again when the domain settings change. The person can still change it by hand in the Rules step. | The brief says to set it. Showing it in the Rules step keeps it visible. |
| **Unset rules and the overlap panel.** Only rules the person decided are compared; the panel states how many were left out. The percentage is over the story's specified rules that the world has also set. | Matches the brief's rule; a world with few rules chosen will match more stories, so the count is shown. |
| **Share code format:** `MM1` plus one base-36 character per rule (12), turning point (3) and domain setting (4, with a 0/1 flag). 0 means unset. Carried in the URL hash as `#w=\u2026`. Never contains text. | Short, fixed length, easy to validate. |
| **Blocked storage falls back to memory and to `window.name`** so worlds survive moving between pages in one tab. A visible notice says they last only while the tab is open. | A pure in-memory fallback loses everything on every page change on a multi-page site. |
| **"My worlds" lives on the Build page** (`build/`), with the editor at `build/?id=\u2026&step=n`. A sample world, "The Seven Domains world", can be added from there. | One place for creating, importing and managing worlds. |
| **The sample world uses the seed's defaults** for belief and ethic turning points (corrected, pragmatic). | Cost is free in the sample, so there is no price turning point. The brief names no choice for the others. |
| **The "Where does your idea sit?" shortcut** is `narratives/sit.html`: twelve rules with an "Undecided" option, plus the overlap panel. | As briefed. |
| **System fonts only.** Georgia-style serif headings, a monospace for labels, the platform sans for text. | No external requests at runtime. Keeps the seed's feel without self-hosting font files. |
| **No licence file yet.** | The brief says default to none until the owner chooses. |
| **The brief's open design questions** (section 13) are pre-filled as open questions in the sample world and are not decided. | As briefed. |

## 2026-12-30

The general laws document ("Power balance across the domains", `seed/laws.md`) is now the source of truth for the domains. It overrides the prototype, `SETUP.md` and earlier entries here where they conflict.

| Decision | Reason |
| --- | --- |
| **The Domains page is replaced by two tabs, Laws and Choices.** `domains/` redirects to `laws/`. | The owner asked for a clear split between what is objective and what is a choice. |
| **What goes where follows the document's own labels.** Definitions, chain, timelines, levels, knock-on effects and teaching are Laws. The school speed, tendencies, storyteller variables and open questions are Choices, and so are tools, wardens, colors and the choice of Life and Time version. | The document says which parts are laws and which are settings. |
| **Wands are removed from every Laws table.** | The document leaves this open and defaults to "general tendency"; the owner's instruction puts choices in their own tab. |
| **Dominance scores out of 30 and the 60-year base are gone.** Each domain has its own years to Master. Mind is stored as 99.93 so that its rounded years match the published 55.0 and 99.9. | Superseded by the document. |
| **The ×0.11 speed is added at the end of the speed list.** The example world now uses it. | Share codes store the position in the list, so reordering would break old codes. |
| **Saved worlds and share links still open, but show the new years.** | The settings keep their names; only the numbers behind them changed. |
| **Figures that disagreed inside the document were corrected to its formulas or its later rule:** Reality's reach after 73.3 years (15 m to about 440 m) and its place at the Life-Master moment (Intermediate 50% to 28%, reach 170 m); Time's span after 73.3 years (11 seconds to about 5 hours); the effect of moving Matter's anchor (20% to about 9%); Life's shapeshifting (animal traits at Advanced, any creature at Expert); and "at every level" to "from Advanced up" for the chain. | The edits are listed at the top of `scripts/extract-laws.mjs`, and a changed source makes them fail loudly. |
| **Notes about sources and earlier drafts are left out of the published pages.** | They are working notes, not laws. |

### Owner's answers, same day

| Decision | Reason |
| --- | --- |
| **The chain is ordered by what each domain can do at Master.** This replaces "from Advanced up". | Owner's answer. Lower levels may line up differently. |
| **Timing, focus and fatigue moved from Choices to Laws,** with a creator's note that they can be changed but shouldn't be. | Owner leans toward law where a value rests on physics. |
| **Creator's notes** mark advice inside a page. They are never law. | Owner's request. |
| **Revival restores life and brain health, not lost memories.** The table states findings; its last column is an estimate. | Owner's answer, plus published studies linked on the Life page. |
| **Mind can copy another caster's power in theory.** Reading times are 2.5 petabytes divided by the bandwidth ladder. Mind's place in the chain is unchanged. | Owner's answer. Its place is still being discussed. |
| **An Expert in Reality can try to overwrite a Master, who usually holds.** | Owner's answer. |
| **Characters live under Narratives,** in `data/characters.json`. Levels are guesses. | Owner's answer: not in a law tab. |
| **Mind stays third, and its page says why copying could move it up.** At tier 4 the reading may take 0.2 seconds, but learning still runs at the speed of the brain. | Owner's answer, with the condition that no tier breaks physics in a new way. |

## Keep or suspend reality, and creative uses

| Decision | Reason |
| --- | --- |
| **Every law has two forms: reality kept (the default) and reality suspended.** The switch is on every Laws and Choices page and is remembered on the device. The builder stores it per world. | Owner's request. The suspended form is the laws document as written. |
| **With reality kept, nothing outruns light, comes from nothing or goes back in time.** Domains that relied on breaking those limits are placed further along when a touch Life caster masters, so they take fewer years: Life by sight 72.8, Matter 75.2, Space 84.5, Mind 93.2, forward Time 102.5. Energy and Life by touch don't move. | The placements (2.90, 2.80, 2.47, 2.22, 2.00) are judgments, like the document's own. The order is unchanged. |
| **Reality and rewinding Time are marked as outside physics, keep their suspended years, and carry advice to leave them out of a realistic story.** | Owner's answer. |
| **Rewriting or teaching a mind takes minutes to settle, in both forms.** | Owner agreed. |
| **Worlds and share codes made before this setting open as suspended.** New codes have one more character. | Their numbers don't change under them. |
| **Creative uses is a Choices page,** built from `seed/uses.md`. Where it clashed with the laws, the laws won: rewinding needs all directions, revival doesn't restore lost memories, and Mind can copy powers in theory. The mention of a wand was dropped. | Ideas to pick from, not laws. |
| **The differing text and numbers live in `scripts/reality.mjs` and `scripts/physics.mjs`.** The extractor stops if a published figure doesn't match its formula. | Both forms stay in step. |

## Worlds, villains and obstacles

| Decision | Reason |
| --- | --- |
| **A Choices page with 35 rows (seven domains, five levels), kept in `scripts/worlds.mjs`.** Each cell has 2 or 3 examples. | Owner's request. They are ideas, not laws. |
| **The Hollow and The Brink open the page,** as two opposite worlds that hold all seven domains. | Owner's request. |
| **Time's examples change with the reality switch.** | Rewinding is outside physics. |

### Portals and going back, with reality kept (replaces the earlier rows on Space and rewinding)

| Decision | Reason |
| --- | --- |
| **Setting up a portal is bound by light; crossing a standing one isn't.** Space moves from 84.5 to 85.8 years (placement 2.43). | Owner's point that space can fold. A change to space still spreads at light speed. |
| **Time in all directions is "theoretical", not outside physics.** It takes 120.0 years (placement 1.80). Only Reality is outside physics. | Owner's request, with sources on `laws/physics.html`. |
| **The past can be visited and things restored, but events can't be changed.** | This is the self-consistent version the owner described, and it matches the document's rule that changing an event is Reality. |
| **The page says going back is debated and unobserved.** | It is allowed by theory, not established. |
