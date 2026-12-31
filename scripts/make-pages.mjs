// Writes the static HTML shells. Run once after changing page text: node scripts/make-pages.mjs
// The shipped site has no build step; these files are committed as plain HTML.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PHYSICS, physicsPage } from "./physics.mjs";
import { worldsPage } from "./worlds.mjs";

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
<script>try{var t=localStorage.getItem("mm-theme");if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem("mm-reality")==="suspend")document.documentElement.dataset.reality="suspend"}catch(e){}</script>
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
<section class="block">
  <h2>What is law, and what is choice</h2>
  <div class="cards4">
    <a class="tile" href="laws/"><span class="mono-label">Law</span><h2>The seven domains</h2><p>What holds in any story: the domains, their order, their limits, and the years they take to master.</p></a>
    <a class="tile" href="choices/"><span class="mono-label">Choice</span><h2>What a story decides</h2><p>Wands, schools, learning speed, which version of Life and Time, and every number a storyteller can change.</p></a>
    <a class="tile" href="narratives/"><span class="mono-label">Reading</span><h2>Where stories sit</h2><p>Placing a known story on the rules is one reader\u2019s judgment, and is labelled that way.</p></a>
  </div>
</section>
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
  <li><strong>Laws.</strong> The seven domains and what holds in any story: their order, their limits, how long each takes to master and how it is taught.</li>
  <li><strong>Choices.</strong> What a storyteller decides: which version of Life and Time, how fast people learn, tools, schools, and every adjustable number.</li>
</ul>
<p>Scores on this site are judgment, not measurement. A response marked \u201cstrong\u201d is one the rules point to firmly. It is a prompt for your story, not a prediction.</p>
<h2 class="sub">All learn pages</h2>
<ol class="doc-list" id="sectionList"></ol>`);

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
<dt>Law</dt><dd>Something that holds for magic in any story, such as the order of the seven domains.</dd>
<dt>Choice</dt><dd>Something each story decides for itself, such as wands, schools or how fast people learn.</dd>
<dt>Domain</dt><dd>One of the seven kinds of thing magic can act on: Life, Matter, Energy, Space, Mind, Time and Reality.</dd>
</dl>`);

/* ---------- narratives ---------- */
shell({
  path: "narratives/index.html", title: "Narratives", page: "narratives", script: "narratives", wide: true,
  main: `${head("Narratives", "Famous stories on the same rules", "Twenty-two stories placed on the twelve rules, so you can see where your idea sits.")}
<div class="notice" id="disclaimer"></div>
<div class="preset-row"><a class="solid-btn" href="sit.html">Where does your idea sit?</a><a class="ghost-btn" href="characters.html">Famous characters on the seven domains</a><a class="ghost-btn" id="suggest" href="#" rel="noopener">Suggest a story</a></div>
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

shell({
  path: "narratives/characters.html", title: "Characters on the seven domains", page: "narratives", script: "characters", wide: true,
  main: `${head('<a href="./">Narratives</a>', "Characters on the seven domains", "Heroes and villains matched to the domains they use, and roughly how far along they are.")}
<div class="notice"><strong>One reader\u2019s judgment, not law.</strong> <span id="disclaimer"></span></div>
<div class="tune"><label><span class="mono-label">Show users of</span><select id="domainPick"></select><span class="small-note" id="count" aria-live="polite"></span></label></div>
<div id="cast"></div>
<p class="small-note">Levels compare what a character does with the <a href="../laws/">domain tables</a>. Tools count: when an object holds the power, the note says so.</p>`,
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

/* ---------- laws and choices ---------- */
const note = (html) => `<aside class="creator-note"><span class="mono-label">Creator’s note</span><p>${html}</p></aside>`;
const frags = (...names) => names.map((n) => `<div data-fragment="${n}"></div>`).join("\n");
const page = (dir, kicker, file, title, lede, main) => shell({
  path: `${dir}/${file}`, title, page: dir, script: dir, desc: lede,
  main: `<div class="doc">${head(file === "index.html" ? kicker : `<a href="./">${kicker}</a>`, title, lede)}\n${main}\n<nav class="pager" id="pager" aria-label="More pages"></nav></div>`,
});
const law = (...a) => page("laws", "General laws", ...a);
const choice = (...a) => page("choices", "Choices", ...a);
const ESTIMATE = `<div class="notice">Years are at the general rate (×1), with a suitable teacher, give or take 20%.</div>`;

law("index.html", "The seven domains", "Seven domains make up most, if not all, supernatural occurrences. Any hero or villain fits one or more of them to some degree.", `
<p class="section-intro">These are general laws: they hold for magic in any story, whatever its society, schools or tools. Anything a storyteller decides is kept apart, under <a href="../choices/">Choices</a>.</p>
<h3 class="sub">The domains, highest to lowest</h3>
<div class="tbl" tabindex="0"><table class="ref" id="domainTable"><thead><tr><th class="n">Place</th><th>Domain</th><th>Governs</th><th class="n">Years to Master</th></tr></thead><tbody></tbody></table></div>
<p class="small-note" id="domainNote"></p>
<p>The order compares what each domain can do at Master. Lower down, two domains may draw level or trade places. <a href="chain.html">The chain</a> gives the reasons.</p>
<h3 class="sub">Casters start weak and get better</h3>
<p>Every caster begins inconsistent and grows more reliable with practice. The stronger the domain, the longer it takes to master. How people practise is up to the story.</p>
<p>To see known heroes and villains on the domains, go to <a href="../narratives/characters.html">Characters</a>.</p>
<h3 class="sub">Where the numbers come from</h3>
<ul class="doc-list">
<li><strong>Definition.</strong> What each domain is and does. Everything else follows from this.</li>
<li><strong>Derived.</strong> Years, tiers and ladders worked out from the definitions with one set of formulas.</li>
<li><strong>Judgment.</strong> How far apart two neighbouring domains sit. These are reasoned and open to correction, and the pages say where they are used.</li>
</ul>
<h3 class="sub">What each domain does with the six verbs</h3>
<p>A power is a verb applied to a domain. Each domain page lists what the verb can do at each level.</p>
<div class="tbl" tabindex="0"><table class="ref wide"><thead><tr><th>Domain</th><th>Sense</th><th>Destroy</th><th>Move</th><th>Bind or protect</th><th>Reshape</th><th>Create</th></tr></thead><tbody>
<tr><td><strong>Reality</strong></td><td>Notice what is altered or false, read the rules in force</td><td>Negate an effect, suppress a domain</td><td>Shift the odds</td><td>A ward that holds a rule</td><td>Rewrite local rules, then cause and effect</td><td>Make things from nothing</td></tr>
<tr><td><strong>Time</strong></td><td>See the past and future branches</td><td>Age things to dust</td><td>Haste, skipping ahead</td><td>Stop, preserve</td><td>Slow, speed up, rewind, loop</td><td>Accelerated chambers</td></tr>
<tr><td><strong>Mind</strong></td><td>Read emotion, thought and memory</td><td>Erase thoughts, break will</td><td>Steer attention, shift memory</td><td>Mental shields</td><td>Edit memories</td><td>Illusions, planted thoughts</td></tr>
<tr><td><strong>Space</strong></td><td>Feel distance, map places</td><td>Cut, or collapse a volume</td><td>Teleport, exile</td><td>Barriers that bend space</td><td>Fold and shorten distance</td><td>Portals and pockets</td></tr>
<tr><td><strong>Energy</strong></td><td>Feel heat, charge, light and fields</td><td>Drain</td><td>Redirect, pull through fields</td><td>Absorb or shield</td><td>Convert between forms</td><td>Gather energy that already exists, hard light</td></tr>
<tr><td><strong>Matter</strong></td><td>Read composition and structure</td><td>Shatter, disassemble</td><td>Telekinesis</td><td>Hardening, force shells</td><td>Density, shape, transmutation</td><td>Constructs from existing matter</td></tr>
<tr><td><strong>Life</strong></td><td>Sense health and living things</td><td>Harm, take life force</td><td>Move life force between bodies</td><td>Regenerate, resist</td><td>Shapeshift, grow</td><td>Heal, revive, awaken, new life</td></tr>
</tbody></table></div>
<h3 class="sub">When two domains reach the same result</h3>
${frags("laws-overlaps")}
<h3 class="sub">Powers people often misplace</h3>
<ul class="doc-list">
<li><strong>Gravity</strong> is not a Space power. Space bypasses it. Changing gravity in a place is Reality, from Advanced.</li>
<li><strong>Magnetism</strong> is Energy, because electricity and magnetism are one field. Moving stone, wood or a body with no field is Matter.</li>
<li><strong>Conjuring from nothing</strong> is Reality. Matter, Energy and Life build from what already exists. <span class="if-suspend">With reality suspended a story can let Life create from nothing too, and then it should allow the same for every domain.</span></li>
<li><strong>Undoing <span class="if-suspend">an event</span><span class="if-keep">damage</span></strong> by rewinding is Time. Making it never have happened is Reality.</li>
<li><strong>Raising the dead and giving a soul</strong> are Life. Reading or changing what a mind holds is Mind. Life can heal a brain without bringing back the memories it lost.</li>
</ul>
<h3 class="sub">All the laws</h3>
<ol class="doc-list" id="sectionList" start="2"></ol>`);

law("skill.html", "Skill and power", "Skill is how well a caster works. Power is how much the work carries. Skill peaks at Master, and power keeps growing.", `
<h3 class="sub">The five levels</h3>
<p>Every domain splits its time to Master the same way: 15% to reach Intermediate, then 40% to Advanced, 25% to Expert and 20% to Master. Only the total differs.</p>
<div class="tbl" tabindex="0"><table class="ref mid"><thead><tr><th>Level reached</th><th class="n">Coordinate</th><th class="n">Share of the time to Master</th><th class="n">Power tier</th><th>What it means</th></tr></thead><tbody>
<tr><td><strong>Beginner</strong></td><td class="n">0</td><td class="n">0%</td><td class="n">0</td><td>Human scale. Effects are brief and often fizzle.</td></tr>
<tr><td><strong>Intermediate</strong></td><td class="n">1</td><td class="n">15%</td><td class="n">0.25</td><td>All the basics, still weak and sloppy.</td></tr>
<tr><td><strong>Advanced</strong></td><td class="n">2</td><td class="n">55%</td><td class="n">1</td><td>Acts on purpose, with a few reliable go-to effects.</td></tr>
<tr><td><strong>Expert</strong></td><td class="n">3</td><td class="n">80%</td><td class="n">2</td><td>Missing only the highest sensing, creating and reshaping.</td></tr>
<tr><td><strong>Master</strong></td><td class="n">4</td><td class="n">100%</td><td class="n">3</td><td>All six verbs at the top level.</td></tr>
<tr><td><strong>Past Master</strong></td><td class="n">4</td><td class="n">300%</td><td class="n">4</td><td>Skill has stopped growing. Power has not.</td></tr>
</tbody></table></div>
<h3 class="sub">Definitions</h3>
${frags("laws-skill")}`);
law("chain.html", "The chain", "The order of the domains, lowest to highest, and why each one sits above the one below.", `
<div class="notice"><strong>Judgment.</strong> The ladders and the reasoning support the order. How far apart two neighbours sit is a judgment call and is open to correction.</div>
${frags("laws-chain")}
<h2 class="sub" id="anchor">Where each domain stands when Life (touch) reaches Master</h2>
${frags("laws-anchor")}`);
law("timelines.html", "Timelines", "How long each domain takes to master at the general rate, and what one lifetime can reach.", `${ESTIMATE}
<p>To see the years at another learning speed, use <a href="../choices/">Choices</a>.</p>
${frags("laws-timelines")}`);
const EXTRA = {
  life: `
<h3 class="sub">Bringing back the dead</h3>
<p>Life, a brain and memories are three separate things. An Expert or Master can return life to a body even years after death, and can rebuild its brain to full health, including one damaged by Alzheimer\u2019s disease. What Life can\u2019t do is restore memories that are gone. Memories are held in how brain cells connect, so they last only as long as that structure does.</p>
<div class="tbl" tabindex="0"><table class="ref mid"><thead><tr><th>State of the brain</th><th>What the science shows</th><th>What a revived person is likely to keep</th></tr></thead><tbody>
<tr><td><strong>Minutes, warm</strong></td><td>Damage starts within minutes of blood flow stopping, and some of it appears only days later.</td><td>Most or all of their memory</td></tr>
<tr><td><strong>Hours, warm</strong></td><td>Some cell activity was restored in pig brains four hours after death. Awareness never returned.</td><td>Uncertain, with gaps</td></tr>
<tr><td><strong>Chilled before damage</strong></td><td>Surgeons stop circulation for about 25 to 30 minutes in deeply cooled patients, because cold slows the brain\u2019s needs.</td><td>Most or all, for longer</td></tr>
<tr><td><strong>Frozen the ordinary way</strong></td><td>Ice crystals tear cells and their connections.</td><td>Little, unless the structure survives</td></tr>
<tr><td><strong>Cooled to glass, with no ice</strong></td><td>Mouse brains kept this way for days regained memory-related signalling in the hippocampus. No whole animal or person has been revived.</td><td>Possibly most of it, for as long as it stays frozen</td></tr>
<tr><td><strong>Years, unpreserved</strong></td><td>The structure is gone.</td><td>None. The body lives, but the person starts again.</td></tr>
</tbody></table></div>
<p class="small-note">The last column is a reasoned estimate. Sources: <a href="https://pubmed.ncbi.nlm.nih.gov/30996318/" rel="noopener">pig brains after death (2019)</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12974479" rel="noopener">mouse hippocampus after vitrification (2026)</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5940289" rel="noopener">cooled circulatory arrest (2018)</a>.</p>
<p>Lost memories need another domain. Time can rewind the body to before the loss, and Reality can make the loss never have happened. A Mind caster who copied the memories earlier could put them back.</p>
${note("Freezing someone at the moment of death is a race worth writing: the faster and cleaner the freeze, the more of the person comes back.")}`,
  mind: `
<h3 class="sub">Copying another caster</h3>
<p>Mind can copy anything a mind controls or understands. In theory that includes another caster\u2019s power, as far as that person has learned it. In practice four things hold it back.</p>
<ul class="doc-list">
<li><strong>Time.</strong> A lifetime of memory is about 2.5 petabytes. At the start of each level, reading all of it takes about 6,300 years at Advanced, about 230 days at Expert and about 33 minutes at Master. A fight is decided in about a second. Only at tier 4, long after Master, could the reading drop to about 0.2 seconds.</li>
<li><strong>Biology.</strong> Reading a mind is not the same as learning it. The caster\u2019s own brain has to form the new connections, and those take seconds to minutes to change and longer to settle. No tier speeds that up, because Mind works only as fast as neurons do.</li>
<li><strong>Practice.</strong> A copied skill starts weak and sloppy. Copying saves the first stage of learning, not the whole climb.</li>
<li><strong>Identity.</strong> True knowledge of a skill is a web of memories, failures and trained movement. Taking it in shifts who the caster is, so a wise one thinks twice.</li>
</ul>
<h3 class="sub">Could Mind rank higher?</h3>
<p>Mind sits third, below Time and Reality. The speed of copying is the best case for moving it up: a caster who could take any power in an instant would answer every domain. That case runs into physics.</p>
<ul class="doc-list">
<li><strong>What physics allows.</strong> Reading a lifetime of memory in 0.2 seconds breaks no known limit on energy or information.</li>
<li><strong>What it doesn\u2019t.</strong> Using that memory just as fast would need a brain to rewire quicker than its cells can. Copying a distant mind in an instant would also need a signal faster than light. See <a href="physics.html">Keep or suspend reality</a>.</li>
</ul>
<p>So Mind stays third. A story that ignores these limits could place it higher.</p>
${note("Is magic already in everyone, or does it come from outside? If it comes from outside, copying a mind copies the skill and not the source. That is your call, and it changes how tempting this is.")}`,
};
for (const [id, name, lede] of [
  ["life", "Life", "Living bodies and their processes: harm, healing, growth and life itself."],
  ["matter", "Matter", "What things are made of and how it is arranged."],
  ["energy", "Energy", "Heat, light, charge, motion and fields. It redirects what exists and never makes more."],
  ["space", "Space", "Position, distance and the shape of places."],
  ["mind", "Mind", "Thought, perception and memory in anything with a mind."],
  ["time", "Time", "Sequence, duration and rate of change."],
  ["reality", "Reality", "The rules themselves: what is true, and what the other domains are allowed to do."],
]) law(id + ".html", name, lede, `${ESTIMATE}\n${frags("laws-domain-" + id)}${PHYSICS[id]}${EXTRA[id] || ""}\n<p>For things to do with ${name}, see <a href="../choices/uses.html#${id}">Creative uses</a>. For settings and enemies, see <a href="../choices/worlds.html#${id}">Worlds, villains and obstacles</a>.</p>`);
law("physics.html", "Keep or suspend reality", "What known physics allows, what it costs each domain, and what changes when a story lets it go.", physicsPage(note));
law("timing.html", "Timing, focus and fatigue", "How fast effects land, what focus costs, and why casters tire. Most of this follows from physics.", `${note("You can change these numbers to serve the story. We don\u2019t recommend it, because it breaks the physics and gets unrealistic fast. But hey, it is sci-fi after all.")}\n${frags("laws-timing")}`);
law("teaching.html", "Teaching and learning", "Who can teach whom, how long each step takes, and what a caster can reach alone.", frags("laws-teaching"));

const YEARS = (extra = "") => `<div class="tbl" tabindex="0"><table class="ref mid" id="yearsTable"><thead><tr><th>Domain</th><th class="n">Intermediate</th><th class="n">Advanced</th><th class="n">Expert</th><th class="n">Master</th>${extra}</tr></thead><tbody></tbody></table></div>`;
choice("index.html", "What a story chooses", "Nothing in this tab is a law. Each story sets these for itself, and the defaults are only a starting point.", `
<h3 class="sub">Which version of Life and Time</h3>
${frags("choices-versions")}
<h3 class="sub" id="tune">Try the settings</h3>
<p>The order of the domains is the same at every setting here, with reality kept or suspended. What changes is the years, and what a caster reaches.</p>
<div class="tune">
  <label><span class="mono-label">Time</span><select id="tRewind"></select><span class="small-note" id="tRewindNote"></span></label>
  <label><span class="mono-label">Life</span><select id="tLife"></select><span class="small-note" id="tLifeNote"></span></label>
  <label><span class="mono-label">Learning speed</span><select id="tSpeed"></select><span class="small-note">Multiplies the years. ×1 is the general rate.</span></label>
  <label><span class="mono-label">Years of practice</span><input id="tYears" type="number" min="0" max="100000" step="0.1" inputmode="decimal"><span class="small-note">73.3 is an average lifetime.</span></label>
</div>
${YEARS("<th>After that practice</th>")}
<p class="small-note" id="tuneSummary" aria-live="polite"></p>
<div class="preset-row"><a class="solid-btn" id="useInBuilder" href="../build/">Use this in the builder</a><button class="ghost-btn" id="tuneReset" type="button">Reset to defaults</button></div>
<h3 class="sub">Where power comes from</h3>
<p>The laws don\u2019t say whether magic is already in everyone, in the body, in a soul, or in something outside. You decide. It shapes who can become a caster, whether power can be taken, and what a Mind caster gets by copying someone.</p>
<h3 class="sub">More choices</h3>
<ul class="doc-list" id="sectionList"></ul>`);
choice("variables.html", "Other variables", "Hold time, knowledge, environment, learning speed and effect time, each with a default.", frags("choices-variables"));
choice("tendencies.html", "Tendencies and reflexes", "Habits, blind spots and costs a story can lean on. None of them is a rule.", frags("choices-tendencies"));
choice("uses.html", "Creative uses", "Ideas for every domain: on yourself, on others, on the world, and for the screen. Pick what suits your story.", frags("choices-uses"));
choice("worlds.html", "Worlds, villains and obstacles", "Two complete worlds that hold every domain, then settings and troubles that suit each domain at each level.", worldsPage());
choice("tools.html", "Tools: wands, potions, items", "One world\u2019s answer to how people cast before they are ready. Your story may have none of these.", note("A focus tool gives a beginner something to practise on while they learn to feel a domain\u2019s energy. It is one good idea, never a requirement.") + frags("choices-tools"));
choice("example-world.html", "Example: the Seven Domains school", "One world built on the laws, with its own school, wardens, colors and learning speed.", `
${note("A school is only one way to train. Yours could be a cult in a forest, a society on Mars or a class held underground. It might take four to eight years in place of high school or college, or work in some other way entirely.")}
<h3 class="sub">Years at the school speed (×0.11)</h3>
<p>This world suspends reality, because its wardens guard rewinding and Reality.</p>
${YEARS()}
<h3 class="sub">Colors</h3>
<p>This world gives each domain a color, set by what it feels like to use.</p>
<div class="tbl" tabindex="0"><table class="ref" id="colorTable"><thead><tr><th>Domain</th><th>Color</th></tr></thead><tbody></tbody></table></div>
${frags("choices-levels", "choices-school")}
<h2 class="sub">How this world sets the rules</h2>
${frags("choices-applied-intro", "choices-applied")}
<div class="preset-row"><button class="solid-btn" id="traceBtn" type="button">Save as a world and open its sheet</button></div>`);
choice("open-questions.html", "Open questions", "Where the laws are not settled yet, with the default used until they are.", frags("choices-open-questions"));

/* The Domains page moved. Keep old links working. */
writeFileSync(join(root, "domains/index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved to Laws · ${SITE}</title>
<meta http-equiv="refresh" content="0; url=../laws/">
<link rel="canonical" href="../laws/">
</head>
<body><p>This page moved to <a href="../laws/">Laws</a>. Settings, tools and the school are under <a href="../choices/">Choices</a>.</p></body>
</html>
`);
console.log("pages written");
