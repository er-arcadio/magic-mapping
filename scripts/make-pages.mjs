// Writes the static HTML shells. Run once after changing page text: node scripts/make-pages.mjs
// The shipped site has no build step; these files are committed as plain HTML.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
const SITE = "Magic Mapping";

function shell({ path, title, page, main, script, desc, wide }) {
  const depth = path.split("/").length - 1;
  const r = depth ? "../".repeat(depth) : "./";
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}${path === "index.html" ? "" : " · " + SITE}</title>
<meta name="description" content="${desc || "A way of thinking about magic that produces plot, with famous stories placed on the same rules and a builder for your own world."}">
<script>try{var t=localStorage.getItem("mm-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="${r}assets/css/site.css">
</head>
<body data-root="${r}" data-page="${page}">
<a class="skip" href="#main">Skip to content</a>
<div id="site-header"></div>
<main id="main"${wide ? ' class="wide"' : ""}>
${main}
</main>
<div id="site-footer"></div>
<script type="module" src="${r}assets/js/pages/${script}.js"></script>
</body>
</html>
`;
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const head = (kicker, h1, lede) => `<header class="page"><div class="kicker">${kicker}</div><h1>${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</header>`;

/* ---------- home ---------- */
shell({
  path: "index.html", title: "Magic Mapping: build a magic system that makes plot", page: "home", script: "home",
  main: `${head("Worldbuilding notes · magic systems", "Magic that makes plot, not just spectacle",
    "A world of magic is not enough for a good story. Restrictions create friction, and friction creates plot. This site gives you a vocabulary for those restrictions and a way to trace a world from \u201cmagic appears\u201d to \u201csociety is stable.\u201d")}
<div class="cards4">
  <a class="tile" href="learn/"><span class="mono-label">1 · Learn</span><h2>How to think about magic</h2><p>Twelve rules, three turning points, five stages, nineteen responses.</p></a>
  <a class="tile" href="narratives/"><span class="mono-label">2 · Narratives</span><h2>Famous stories on the same rules</h2><p>See where Harry Potter, Naruto and twenty others sit, and where your idea sits.</p></a>
  <a class="tile" href="build/"><span class="mono-label">3 · Build</span><h2>Build your own world</h2><p>A short survey that writes up your world, shows how it is likely to unfold, flags overlap with existing stories, and prints.</p></a>
  <a class="tile" href="build/#saved"><span class="mono-label">4 · Save</span><h2>Keep your worlds</h2><p>Saved in this browser. Export a file or share a link. Accounts may come later.</p></a>
</div>
<section class="block doc">
  <h2>Who it is for</h2>
  <p>Novelists, game masters, screenwriters and anyone building a story world who wants magic to produce plot.</p>
  <div class="preset-row"><a class="solid-btn" href="build/">Build a world</a><a class="ghost-btn" href="explore/">Explore the paths</a><a class="ghost-btn" href="narratives/sit.html">Where does your idea sit?</a></div>
  <p class="small-note" id="statLine"></p>
</section>`,
});

/* ---------- 404 ---------- */
{
  const file = join(root, "404.html");
  writeFileSync(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · ${SITE}</title>
<script>try{var t=localStorage.getItem("mm-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<style>body{font-family:Georgia,serif;max-width:40rem;margin:4rem auto;padding:0 1.25rem;line-height:1.6;background:#EAE6DA;color:#211F1A}a{color:#8A2E28}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) body{background:#15181A;color:#EAE6DA}:root:not([data-theme=light]) a{color:#D2665C}}</style>
</head>
<body>
<h1>That page does not exist</h1>
<p>The link may be old, or mistyped.</p>
<p><a id="home" href="/">Go to the Magic Mapping home page</a></p>
<script>
// Works at https://user.github.io/repo/ and on a custom domain.
(function(){var p=location.pathname.split("/").filter(Boolean),h=location.hostname,base="/";if(/\\.github\\.io$/.test(h)&&p.length)base="/"+p[0]+"/";document.getElementById("home").href=base})();
</script>
</body>
</html>
`);
}

/* ---------- learn ---------- */
const learn = (path, title, main, extra = {}) => shell({ path: "learn/" + path, title, page: "learn", script: "learn", main: `<div class="doc">${head("Learn", title, extra.lede)}${main}<nav class="pager" id="pager" aria-label="Learn pages"></nav></div>`, ...extra });

learn("index.html", "How to use the map", `
<p class="section-intro">The map is a vocabulary. It does not tell you what to write. It tells you where the friction in your world will come from.</p>
<ul class="doc-list">
  <li><strong>Learn.</strong> Why limits make a story, the twelve rules every magic system sets, the turning points, the five stages from arrival to stability, and the nineteen kinds of order a world can reach. Start with the next page, or jump to a topic in the list below.</li>
  <li><strong>Narratives.</strong> Twenty-two well-known stories placed on the same rules, so you can see where your idea sits and whether it has been done.</li>
  <li><strong>Explore.</strong> Set the rules and watch a world move through the five stages. Click a response to see every route into it.</li>
  <li><strong>Build.</strong> A short survey that turns your choices into a world description you can print, save as a PDF, export or share as a link.</li>
  <li><strong>Domains.</strong> One worked example of a magic taxonomy, the Seven Domains. It is an application of the framework, not part of it.</li>
</ul>
<p>Scores on this site are judgment, not measurement. A response marked \u201cstrong\u201d is one the rules point to firmly. It is a prompt for your story, not a prediction.</p>
<h2 class="sub">All learn pages</h2>
<ol class="doc-list" id="learnList"></ol>`);

learn("why.html", "Why restrictions make stories", `
<p>A character who can do anything has no story. A character who can do anything except one thing has a story about that one thing.</p>
<p>That is the whole idea. Restrictions create friction, and friction creates plot. A limit forces a choice, a choice costs something, and the cost is what readers remember.</p>
<ul class="doc-list">
  <li><strong>One limit from each place beats five from the same place.</strong> A price, a law and a hard fact about the mechanism pull in different directions. Five prices only pull one way.</li>
  <li><strong>Limits belong to the world, not only to the hero.</strong> When a rule is true for everyone, whole societies form around it: registries, guilds, black markets, schools.</li>
  <li><strong>Spectacle fades. Consequence does not.</strong> Seeing a spell once is fun. Seeing what a town does after it has seen that spell a hundred times is a story.</li>
  <li><strong>The map traces the consequences.</strong> You choose the rules. The map shows how a world with those rules tends to get from arrival to stability, and where it is likely to crack.</li>
</ul>
<p class="small-note">The next page sorts every limit into three places: inside the caster, outside the caster, and in the mechanism itself.</p>`);

learn("categories.html", "Three categories of restriction", `<p class="section-intro">Every limit on magic sits in one of three places: inside the caster (will, belief, price), outside the caster (other people, the economy, the source itself), or in the mechanism itself. One limit from each place usually carries a story further than five from the same place.</p><div data-fragment="restrictions"></div>`);

learn("rules.html", "The twelve rules", `<p class="section-intro">Twelve fixed rules decide what can happen once magic exists. They are set the moment magic arrives, and every one of them changes which kinds of order a world can reach.</p><div data-fragment="rules-table"></div><h2 class="sub">Each rule, with stories that use it</h2><p>Each option below lists up to three of the twenty-two stories that place themselves there, by one reader\u2019s judgment.</p><div id="ruleDetails" data-dynamic="rules"></div>`);

learn("turning-points.html", "Turning points", `<p class="section-intro">Three things are not fixed rules: what people know about the price, what they believe magic can do, and how they feel about using it. Each starts in one state and changes at a turning point, and the writer chooses which way it bends.</p><div data-fragment="turning"></div>`);

learn("stages.html", "From arrival to stability", `<p class="section-intro">Every world passes through the same five stages; the rules decide what each one looks like.</p><div data-fragment="stages-overview"></div><div data-fragment="stages-arrival"></div><div data-fragment="stages-rises"></div>`);

learn("responses.html", "The nineteen responses", `<p class="section-intro">A world settles into one or more of nineteen kinds of order, and several different rule sets can lead to the same one.</p><div data-fragment="responses"></div>
<h2 class="sub">How a response is scored</h2>
<p>Each response has a short list of rules of thumb. A rule fires when every setting it names matches your world, and each carries a weight. Add the weights up: <strong>3 or more is strong</strong>, <strong>1 or 2 is possible</strong>, and <strong>0 is unlikely</strong>. These are judgment scores. Every score on the site can show the reasons behind it.</p>
<p><a class="solid-btn" href="../explore/">Try it in the explorer</a></p>`);

learn("fault-lines.html", "Fault lines in stability", `<p class="section-intro">Stability is not the end. Every settled world has places where it can break, and those places are where the next story starts.</p><div data-fragment="stages-faults"></div>`);

learn("glossary.html", "Glossary", `<dl class="glossary">
<dt>Rule</dt><dd>One of twelve fixed facts about how magic works. Set when magic arrives and never changes during the story.</dd>
<dt>Turning point</dt><dd>A state that changes during the story: what people know about the price, what they believe magic can do, and which ethic wins.</dd>
<dt>Stage</dt><dd>One of five steps from arrival to stability: Arrival, Scramble, Sorting, Settlement, Stability.</dd>
<dt>Arrival</dt><dd>How magic first shows up. There are seven types.</dd>
<dt>Response</dt><dd>A kind of order a world settles into. There are nineteen, in five groups.</dd>
<dt>Fault line</dt><dd>A weak point in a stable world, such as a buried price or a shrinking supply.</dd>
<dt>Restriction</dt><dd>Anything that limits magic. Internal (inside the caster), external (outside) or structural (in the mechanism).</dd>
<dt>Strong, possible, unlikely</dt><dd>How firmly the rules point to a response. 3 or more points is strong, 1 or 2 is possible, 0 is unlikely. It is a judgment score.</dd>
<dt>Undecided</dt><dd>A rule you have not chosen. It is left out of scoring and of the story comparison, and shown as a blank box on the printed sheet.</dd>
<dt>Overlap flag</dt><dd>A warning that your rules match a known story. 90% or more of the rules that story specifies is \u201calready done\u201d. 75% to 89% is \u201cclose\u201d. Same rules do not mean the same plot.</dd>
<dt>Placement</dt><dd>Where a story sits on the twelve rules. It is one reader\u2019s judgment. Rules a story leaves unclear are left out.</dd>
<dt>Share code</dt><dd>A short code that holds your rule choices and domain settings. It never holds names or free text. Anyone can rebuild the rules from it.</dd>
<dt>Domain system</dt><dd>An optional layer: a taxonomy of magic with its own mastery times. The Seven Domains is one example.</dd>
</dl>`);

/* ---------- narratives ---------- */
shell({
  path: "narratives/index.html", title: "Narratives", page: "narratives", script: "narratives", wide: true,
  main: `${head("Narratives", "Famous stories on the same rules", "Twenty-two stories placed on the twelve rules, so you can see where your idea sits.")}
<div class="notice" id="disclaimer"></div>
<div class="preset-row"><a class="solid-btn" href="sit.html">Where does your idea sit?</a><a class="ghost-btn" id="suggest" href="#" rel="noopener">Suggest a story</a></div>
<section class="block"><h2 class="sub">Library</h2><ul class="story-list" id="library"></ul></section>
<section class="block"><h2 class="sub">Compare</h2><p>Pick two stories, or a story and one of your saved worlds, and see which rules match and which differ.</p><div class="compare-pick" id="comparePick"></div><div id="compareOut" aria-live="polite"></div></section>
<section class="block"><h2 class="sub">All placements</h2><p class="small-note">Blank cells are rules a story leaves unclear or breaks. They are not used to judge a match.</p><div class="tbl"><table class="ref works-table" id="worksTable"></table></div></section>`,
});
shell({
  path: "narratives/story.html", title: "Story", page: "narratives", script: "story",
  main: `<div class="doc" id="storyRoot"><p>Loading…</p></div>`,
});
shell({
  path: "narratives/sit.html", title: "Where does your idea sit?", page: "narratives", script: "sit", wide: true,
  main: `${head("Narratives", "Where does your idea sit?", "Answer the twelve rules, and see how close your idea is to the stories on the shelf. Leave a rule undecided and it is left out of the comparison.")}
<div class="explorer"><div class="controls" id="controls"></div><div class="output"><div class="done-panel" id="donePanel" aria-live="polite"></div><div class="preset-row"><button class="solid-btn" id="toBuild" type="button">Turn this into a world</button><button class="ghost-btn" id="reset" type="button">Clear all</button></div><p class="small-note">Same rules do not mean the same plot. Use a flag as a prompt to change one rule the story depends on.</p></div></div>`,
});

/* ---------- explore ---------- */
shell({
  path: "explore/index.html", title: "Explore the paths", page: "explore", script: "explore", wide: true,
  main: `${head("Explore", "Explore the paths", "Set the rules on the left and follow the world through five stages on the right. Click a response in Settlement to see every route into it.")}
<div class="doc"><p>The twelve rules make <strong>9,216</strong> different rule sets. Adding the ways the turning points can bend gives <strong>82,944</strong> complete worlds: 6 endings for each rule set where magic is free, 12 where it has a price. The explorer flags any rule set that matches a well-known book, film or show, so a new world does not rebuild one by accident. <span id="flagStat"></span></p></div>
<div class="kinds">
  <div class="kind"><div class="mono-label">Left side</div><h3>Rules are fixed</h3><p>How the magic works, set the moment it arrives. They decide what can happen.</p></div>
  <div class="kind states"><div class="mono-label">Right side, marked \u25c6</div><h3>States shift over the story</h3><p>What people know, believe, and accept. Each one changes at a turning point, and you choose which way it bends.</p></div>
</div>
<div class="preset-row"><button class="ghost-btn" id="shuffle" type="button">Shuffle a world</button><button class="ghost-btn" id="loadSample" type="button">Load the Seven Domains world</button><button class="solid-btn" id="toBuild" type="button">Turn this into a world</button></div>
<div class="explorer">
  <div class="controls" id="controls"></div>
  <div class="output" id="output">
    <div class="done-panel" id="donePanel" aria-live="polite"></div>
    <div class="track-head"><h3>How the states flow</h3><span>\u25c6 marks a turning point</span></div>
    <div class="track-wrap"><table class="track" id="track"></table></div>
    <div class="stages">
      <div class="stage"><div class="mono-label stage-label">Stage 1 · Arrival</div><h3 class="stage-title">How it starts</h3><div class="onsets" id="onsets"></div></div>
      <div class="stage"><div class="mono-label stage-label">Stage 2 · Scramble</div><h3 class="stage-title">Who moves first</h3><div class="card"><ul class="plain" id="scramble"></ul></div><div id="turns-1"></div></div>
      <div class="stage"><div class="mono-label stage-label">Stage 3 · Sorting</div><h3 class="stage-title">Who rises</h3><div class="card rises" id="rises"></div><div id="turns-2"></div></div>
      <div class="stage"><div class="mono-label stage-label">Stage 4 · Settlement</div><h3 class="stage-title">What order forms</h3><p class="fits-line" id="fitsLine"></p><div id="respGroups"></div>
        <div class="legend"><div class="legend-item"><span class="sw strong"></span>Strong fit</div><div class="legend-item"><span class="sw possible"></span>Possible</div><div class="legend-item"><span class="sw unlikely"></span>Unlikely</div></div>
        <div class="detail" id="detail" hidden><div class="detail-head"><h4 id="detailTitle"></h4><button class="detail-close" id="detailClose" type="button" aria-label="Close">\u2715</button></div><p class="desc" id="detailDesc"></p><div class="mono-label">Routes into this response</div><ul class="routes" id="detailRoutes"></ul></div></div>
      <div class="stage"><div class="mono-label stage-label">Stage 5 · Stability</div><h3 class="stage-title">What holds, and what could break it</h3><div class="card stability" id="stability"></div></div>
    </div>
  </div>
</div>`,
});

/* ---------- build ---------- */
shell({
  path: "build/index.html", title: "Build a world", page: "build", script: "build", wide: true,
  main: `<div id="buildRoot"><p>Loading…</p></div>`,
});

/* ---------- world (result and printable sheet) ---------- */
shell({
  path: "world/index.html", title: "World sheet", page: "world", script: "world", wide: true,
  main: `<div id="worldRoot"><p>Loading…</p></div>`,
});

/* ---------- domains ---------- */
shell({
  path: "domains/index.html", title: "The Seven Domains", page: "domains", script: "domains", wide: true,
  main: `${head("Domains · one application of the framework", "The Seven Domains of Magic", "A worked example of a magic taxonomy. It sits on top of the framework and is not part of it. The builder offers it as an optional step.")}
<div class="notice">This is one example of a domain system. The twelve rules, the turning points and the stages work with or without it.</div>
<div class="doc" id="domainsRoot">
  <div data-fragment="domains-intro"></div>
  <div id="tuneBox" data-fragment="domains-tune"></div>
  <h3 class="sub">Ranked overview</h3>
  <div class="tbl"><table class="ref mid" id="domTable"><thead><tr><th class="n">Rank</th><th>Domain</th><th class="n">Dominance</th><th>Color</th><th>Hex</th><th>Governs</th></tr></thead><tbody></tbody></table></div>
  <p class="small-note" id="adjNote" hidden></p>
  <div data-fragment="domains-why"></div>
  <div data-fragment="domains-subpowers"></div>
  <div data-fragment="domains-mastery"></div>
  <div data-fragment="domains-tools"></div>
  <h3 class="sub">Years to mastery</h3>
  <p id="yearsIntro"></p>
  <div class="tbl"><table class="ref mid" id="yearsTable"><thead><tr><th>Domain</th><th class="n">Dominance</th><th class="n">Beginner to Intermediate</th><th class="n">Intermediate to Advanced</th><th class="n">Advanced to Expert</th><th class="n">Expert to Master</th><th class="n">Total</th></tr></thead><tbody></tbody></table></div>
  <h3 class="sub">Cumulative time at each level</h3>
  <div class="tbl"><table class="ref mid" id="cumTable"><thead><tr><th>Domain</th><th class="n">Intermediate</th><th class="n">Advanced (wand set down)</th><th class="n">Expert</th><th class="n">Master</th></tr></thead><tbody></tbody></table></div>
  <p id="yearsAges"></p>
  <div data-fragment="domains-school"></div>
  <div data-fragment="domains-boundary"></div>
  <h2 class="sub">How this world sets the rules</h2>
  <div data-fragment="domains-applied-intro"></div>
  <div data-fragment="domains-applied"></div>
  <div class="preset-row"><a class="solid-btn" id="useInBuilder" href="../build/">Use this in the builder</a><button class="ghost-btn" id="traceBtn" type="button">Save as a world and open its sheet</button></div>
</div>`,
});
console.log("pages written");
