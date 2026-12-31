// What keeping reality costs each domain. Shown on the domain pages and on laws/physics.html.
const table = (head, rows, cls = "mid") => `<div class="tbl" tabindex="0"><table class="ref ${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>\n${rows.map((r) => `<tr>${r.map((c, i) => `<td>${i ? c : `<strong>${c}</strong>`}</td>`).join("")}</tr>`).join("\n")}\n</tbody></table></div>`;
const kept = (html) => `<div class="if-keep">\n<h3 class="sub">Limits when reality is kept</h3>\n${html}\n</div>`;

export const PHYSICS = {
  life: kept(`<p>Life can’t make something from nothing. New tissue takes its material and energy from the caster’s own body, or from food, soil, air and sunlight nearby. A caster can also pass on their own life force, and pays for it in fatigue and body mass.</p>
${table(["Making", "Material", "Energy", "What that means"], [
    ["1 kg of tissue", "1 kg", "About 10 MJ", "About a day’s food"],
    ["An arm", "About 4 kg", "About 40 MJ", "About four days’ food"],
    ["A whole adult body", "About 70 kg", "About 700 MJ", "More than two months’ food"],
    ["A 30 m tree", "About 5 tonnes of dry wood", "About 9 × 10^10 J", "Like 20 tonnes of TNT. Done in seconds, the waste heat would burn it."],
    ["A forest 100 m in radius", "About 600 tonnes of dry wood", "About 10^13 J", "About three weeks of all the sunlight on that ground"],
  ])}
<p>So healing a wound is quick, regrowing a limb takes a meal and a rest, and raising a forest takes a very large supply or a few weeks.</p>`),
  matter: kept(`<p>Matter already obeys conservation: it only rearranges. Two costs become strict. The energy to move something has to come from a source in reach, and every push needs something to push against.</p>
${table(["Power tier", "Heaviest mass", "Energy to lift it 1 m on Earth"], [
    ["0", "45 kg", "440 J, one strong lift"], ["1", "6.6 × 10^8 kg", "6.5 × 10^9 J, about 1.5 tonnes of TNT"],
    ["2", "9.5 × 10^15 kg", "9 × 10^16 J, about 22 megatons of TNT"], ["3 and 4", "Moons, then a star", "Nothing on Earth could supply it"],
  ])}
<p>Above Advanced, a Matter caster is limited by supply, not skill. That is why an Energy caster, who controls the supply, pulls further ahead.</p>`),
  energy: kept(`<p>Energy changes least, because it never made anything from nothing. Its limit is the source: how much is there, how fast it gives, and how long light takes to arrive.</p>
${table(["Power tier", "Most energy in one act", "Where it could come from"], [
    ["0", "10^3 J", "The caster’s own body heat"], ["1", "3.9 × 10^12 J", "A power station’s output for about an hour"],
    ["2", "1.5 × 10^22 J", "Cooling all the oceans by about 0.003 °C"], ["3", "5.9 × 10^31 J", "Nearly two days of the Sun’s whole output, after a round trip of nearly 17 minutes"],
    ["4", "2.3 × 10^41 J", "Taking a star apart"],
  ])}
<p>All of it passes near the caster as heat, light or charge, so surviving the draw is part of the skill.</p>`),
  space: kept(`<p>Nothing outruns light <em>through</em> space, but space itself can fold. Changing its shape spreads at the speed of light, so a new door takes as long to set up as light takes to reach the far end. Once it stands, crossing is a step, however far it leads. A door between a low place and a high one also has to pay for the climb, or it would make free energy.</p>
${table(["Power tier", "Reach", "Time to set up a new door"], [
    ["0", "1 m", "About 3 billionths of a second"], ["1", "158 km", "About half a millisecond"], ["2", "25.1 million km", "84 seconds"],
    ["3", "0.42 light years", "Five months"], ["4", "100,000 light years", "100,000 years"],
  ])}
<p>Holding a door open would take negative energy, which has only been made in tiny amounts. That part is the magic.</p>
<p>On Earth nothing seems to change: the far side of the planet is under a tenth of a second away. Leaving Earth costs about 63 MJ for each kilogram, so sending one adult into deep space takes about as much energy as a tonne of TNT.</p>`),
  mind: kept(`<p>Mind is limited by two speeds. A signal takes as long as light does, and a brain changes only as fast as its cells do.</p>
${table(["Power tier", "Breadth", "Time to reach them and hear back"], [
    ["1", "A major city", "Under a millisecond"], ["2", "Every complex animal on Earth", "About 0.13 seconds"],
    ["3 and 4", "Other star systems, then galaxies", "Years to billions of years"],
  ])}
<p>Past Expert, extra breadth adds nothing on one planet. Thoughts can be read in moments. Changing a memory for good starts at once and takes minutes or longer to settle.</p>`),
  time: kept(`<div class="notice"><strong>Going back is theoretical.</strong> The equations of general relativity allow it, and nobody has seen it or knows how to do it. If it can happen, some physicists have shown that events could always arrange themselves so that no paradox forms. See <a href="physics.html#time-travel">Beating light, and going back</a>.</div>
<ul class="doc-list">
<li><strong>What happened, happened.</strong> A caster can visit the past and take part in it. They can’t make it come out differently, because they were always part of it.</li>
<li><strong>A door into the past has a first day.</strong> It can’t lead to any time before it was made.</li>
<li><strong>Things can be put back.</strong> A cup can be mended, or a wound returned to whole skin. The disorder has to go somewhere, usually as heat, and the breaking still happened.</li>
<li><strong>Changing an event is Reality,</strong> as it always was in these laws.</li>
</ul>
<p>Time really does run at different speeds. A clock that moves very fast, or sits deep in gravity, runs slow. Slowing time that way gets harder without end, and a full stop is never reached, just as nothing with mass reaches the speed of light.</p>
${table(["Time slowed by", "Speed needed to do it by moving", "Energy for one adult"], [
    ["2 times", "87% of light speed", "About 6 × 10^18 J, or 1,500 megatons of TNT"], ["10 times", "99.5% of light speed", "About 6 × 10^19 J"],
    ["1,000 times", "99.99995% of light speed", "About 6 × 10^21 J"], ["A full stop", "Light speed", "No amount is enough"],
  ])}`),
  reality: kept(`<div class="notice"><strong>Reality is outside physics.</strong> It changes the rules, so no physical limit applies to it. Its numbers are the same in both modes. A realistic story should leave it out.</div>`),
};

export const physicsPage = (note) => `
<p class="section-intro">Every law on this site comes in two forms. Keep reality, and magic has to live with known physics. Suspend it, and magic can do more. The switch at the top of each Laws and Choices page changes the years, levels and limits.</p>
<h3 class="sub">The three limits</h3>
<ol class="doc-list">
<li><strong>Nothing outruns light through space.</strong> Sensing and acting both take distance divided by the speed of light. That is under a tenth of a second anywhere on Earth, 1.3 seconds to the Moon and 8.3 minutes to the Sun. Folding space can make a shortcut, once the fold is in place.</li>
<li><strong>Nothing comes from nothing.</strong> Matter, energy and life are drawn from the caster or from something nearby.</li>
<li><strong>Nothing changes what has happened.</strong> Time can slow almost to a stop. Going back is allowed in theory, but the past stays as it was.</li>
</ol>
<h3 class="sub">What it does to each domain</h3>
<p>The order stays the same. In a fight across a street, light’s delay is less than a millionth of a second, so nobody gains from it. The gaps shrink, because the higher domains leaned harder on breaking physics.</p>
${table(["Domain", "Years to Master, suspended", "Years to Master, kept", "Why"], [
  ["Life (touch)", "56.4", "56.4", "The fixed point every other domain is measured from"],
  ["Life (line of sight)", "74.9", "72.8", "Healing and growth now cost material and energy"],
  ["Matter", "76.5", "75.2", "Every push needs an energy source"],
  ["Energy", "81.5", "81.5", "Already obeyed the limits"],
  ["Space", "87.1", "85.8", "New doors spread at light speed, and climbs cost energy. Standing doors keep their edge."],
  ["Mind", "99.9", "93.2", "Loses instant reach, and works at the speed of neurons"],
  ["Time (forward and stop)", "115.3", "102.5", "Can slow time almost to a stop, never fully"],
  ["Time (all directions)", "136.3", "120.0 (theoretical)", "Can restore things and visit the past, but can’t change what happened"],
  ["Reality", "214.1", "Outside physics", "Changes the rules themselves"],
])}
<div class="notice"><strong>Judgment.</strong> The limits are physics. How far each domain moves is a reasoned estimate, made the same way as <a href="chain.html#anchor">the original placements</a>. A domain that loses more has to be further along to match a Life Master, so it takes fewer years to master.</div>
<h3 class="sub" id="time-travel">Beating light, and going back</h3>
<p>These two ideas are one idea in physics: a shortcut that beats light can be turned into a way back in time. Both are open questions.</p>
<ul class="doc-list">
<li><strong>What the theory allows.</strong> Nothing can outrun light in a straight race, but general relativity allows space to bend into <a href="https://www.scientificamerican.com/article/follow-up-what-exactly-is/">a shortcut, or wormhole</a>. Carrying one end away near the speed of light and back would make the two ends <a href="https://www.pbs.org/wgbh/nova/article/wormholes-as-time-machines">differ in time</a>.</li>
<li><strong>How paradoxes might fix themselves.</strong> In 2020 Germain Tobar and Fabio Costa showed mathematically that travellers could act freely in the past while <a href="https://news.uq.edu.au/2020-09-24-young-physicist-squares-numbers-time-travel">events adjust to avoid any contradiction</a>.</li>
<li><strong>Why many doubt it.</strong> Stephen Hawking argued that <a href="https://en.wikipedia.org/wiki/Chronology_protection_conjecture">physics may always prevent a time machine from forming</a>. That isn’t proven either, and no experiment has sent anything back.</li>
</ul>
<h3 class="sub">What happens if you try to change the past?</h3>
${table(["Version", "What happens", "What it does to a story"], [
  ["History adjusts itself (used here)", "Stop one cause and another takes its place. The result was always going to be the same.", "The past becomes a mystery to understand, not a mistake to erase"],
  ["A new branch", "You change a different world, and the one you left stays as it was. David Deutsch has argued for this.", "You can save someone, but not the one you lost"],
  ["No way back", "Physics stops the door from forming, as Hawking suspected.", "Choices are final. Use the forward-only form of Time."],
])}
${note("Reality steps outside physics by its nature, so leave it out to stay as realistic as you can. For the strictest version, use forward-only Time as well. Going back is theory, not something anyone has done.")}
<h3 class="sub">What still needs magic</h3>
<p>Keeping reality limits what magic can do. It doesn’t explain how a person does it. Bending space or slowing time in one room would take a planet’s worth of mass or more by known physics, and no known sense feels a distant mind. That is the part a story asks its reader to accept.</p>
<h3 class="sub">If you suspend reality</h3>
<p>You can always put it down to magic: life from nowhere, matter from thin air, sensing across the galaxy. Be fair about it. If Life may create from nothing, then Matter, Energy and the other domains may too.</p>`;
