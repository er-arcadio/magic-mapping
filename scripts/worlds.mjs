// Worlds, villains and obstacles for each domain and level. Shown on choices/worlds.html.
// Cells hold 2 or 3 examples separated by " / ". K(a, b) shows a with reality suspended and b with it kept.
const K = (a, b) => `<span class="if-suspend">${a}</span><span class="if-keep">${b}</span>`;
export const LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert", "Master"];
export const COLUMNS = ["Worlds", "Villains and obstacles", "Avoid", "How to overcome", "Price of failure"];

export const WORLDS = {
  Life: { fit: "Somewhere bodies are at stake and touch is hard to get.", blind: "Range, and anything that isn’t alive.", rows: [
    ["A village with one healer / A farm in a failing harvest / A ship weeks from port", "A slow sickness / A quiet poisoner / A crop blight", "Healing the symptom and hiding the cause / Giving away more life force than they can spare", "Learn ordinary medicine / Find the source, not only the sick", "The patient dies / The village blames the healer / The caster collapses"],
    ["A battlefield hospital / A mountain rescue post / A slum with no doctors", "A warlord who wounds faster than anyone can heal / A plague carrier who feels well / Too many patients at once", "Trying to save everyone / Using the killing touch in anger", "Choose who to treat first / Train helpers who have no magic", "Dozens die in one night / Exhaustion and illness / Tried for a death they caused"],
    ["A plague city under quarantine / A deep jungle / A fighting pit", "A beast-shifter / A sniper who never comes close / A cure that feeds the disease", "Chasing an enemy across open ground / Staying in animal shape too long", "Use cover and surprise to get within reach / Work with someone who has range", "Shot before touching anyone / Loses part of their human self / The plague escapes the city"],
    ["A kingdom at war with its forest / A palace of heirs who refuse to die / An island of made creatures", "A rival who raises living armies / A ruler who demands endless healing / A creature the caster made", "Growing what they can’t stop / Reviving people for reward", "Set rules for who is healed / Learn how the whole ecosystem fits together", "The forest swallows the towns / Kept prisoner as a healer / Hunted by their own creation"],
    ["A dying planet / A living city that thinks / A barren moon to be settled", "A machine race with nothing alive to touch / An extinction already under way / A world-mind that wants no people", "Replacing nature with their own design / Refusing to let anything end", "Accept that death has a place / Win allies in Matter or Energy", "A living world goes silent / Life survives, but not human life / Outlives everyone they saved"]] },
  Matter: { fit: "Dense and built up, full of things to throw and reshape.", blind: "Pure energy, and enemies who aren’t where the rock lands.", rows: [
    ["A workshop or scrapyard / A small mining town / A shipyard", "A gang with ordinary weapons / A crooked foreman / A tunnel about to give way", "Lifting beyond their strength / Showing off in public", "Learn how things are built / Move small things well, not big things badly", "Crushed hands / Fired and shamed / Trapped underground"],
    ["A city of brick and steel / A walled castle town / A busy harbour", "An armoured brute who can also throw cars / A demolition crew / A bridge failing with people on it", "Pulling out a wall that holds the roof up / Throwing things near a crowd", "Read a structure before touching it / Aim for joints and weak points", "A street in ruins / Jailed for the damage / Knocked out by falling debris"],
    ["A fortress city / A mining empire / A flood plain behind one great dam", "A general with an army / An enemy who hides among civilians / A landslide above a town", "Answering a small threat with a huge one / Taking people apart because it is easy", "Precision over size / Protect first, strike second", "Thousands dead by accident / Branded a monster / Loses the city they defended"],
    ["A mountain realm / A floating city / A world where metal is running out", "A living mountain / A fire caster who melts every wall / A rush caused by turning lead to gold", "Moving mountains without checking the fault lines / Flooding the market with made gold", "Study energy, since every push needs a source / Think in systems, not objects", "Earthquakes for years / Famine after the money fails / Burned out and powerless"],
    ["A world with several moons / A ring built around a star / A planet cracking apart", "Someone pulling a moon down / A tide that drowns continents / A Mind caster who turns the hero’s strength on their own side", "Fixing one orbit and breaking another / Trusting that nobody can reach their mind", "Guard the mind before the body / Make many small corrections, early", "The moon falls / Becomes someone else’s weapon / Survives alone on a dead world"]] },
  Energy: { fit: "One where power is scarce, dangerous or fought over.", blind: "An empty, cold place with no source to draw on.", rows: [
    ["A town in a hard winter / A lighthouse coast / A bakery district built of wood", "An arsonist / A long blackout / A blizzard", "Feeding a fire they can’t put out / Draining their own body heat", "Carry a source / Learn to calm a flame before making one", "Frostbite or burns / A home burns down / Blamed for the arson"],
    ["An electric city / A storm-chasing town / A steelworks", "A saboteur who blacks out the grid / A lightning season / A rival with a bigger battery", "Drawing from lines a hospital needs / Holding a charge too long", "Ground themselves / Spend energy as fast as it comes in", "Heart stopped by the shock / The hospital goes dark / Sued and shut out of the city"],
    ["A nuclear cold war / An oil state / A desert solar colony", "A living bomb who grows stronger when hit / A reactor in meltdown / A state that wants the caster as a weapon", "Hitting harder / Absorbing more than they can release", "Cool, redirect and starve the enemy / Find somewhere safe to let energy go", "Goes off like a bomb / Radiation sickness / Taken into state custody"],
    ["A world run on stolen sunlight / A frozen planet with one warm city / An orbital power station", "A tyrant who controls every source / A Space caster who is never where the beam lands / A climate tipping over", "Heating one place by freezing another / Becoming the only source people have", "Share control of the supply / Predict instead of chasing", "A new ice age / Becomes the tyrant they replaced / Drained and captured"],
    ["A solar system with a failing star / A fleet between stars / A civilization that lives on light", "Something that eats stars / Two peoples who need the same star / The slow end of all heat", "Saving a star by killing its neighbour / Fighting where there is nothing to draw on", "Bargain over what is left / Plan for generations, not battles", "The sun goes out / An entire people freezes / Spends themselves to buy one more century"]] },
  Mind: { fit: "Crowded, political and full of secrets.", blind: "Anything with no mind, such as machines, storms and stone.", rows: [
    ["A boarding school / A small court / A close family with a secret", "A skilled liar / A bully who feels no guilt / Other people’s noise", "Reading friends without asking / Trusting a feeling as proof", "Learn to listen as well as read / Find quiet and set limits", "Friendships end / Public shame / Can’t tell their own feelings from others’"],
    ["A city of spies / A police interview room / A travelling show", "A cult leader who needs no magic / A trained agent with a guarded mind / A witness who believes a false memory", "Wiping a memory to hide a mistake / Pushing someone who is already fragile", "Check thoughts against facts / Build trust that magic can’t fake", "An innocent person is jailed / Exposed as a mind reader / Joins the cult"],
    ["A capital on the edge of revolt / A media empire / A city after a disaster", "A manipulator turning the crowd / A panic that spreads by itself / A strong-willed enemy who can’t be moved", "Calming people who are right to be angry / Holding a crowd too long", "Persuade in the open / Break the lie, not the people", "A riot they set off / Loses their own identity in the crowd / Exile"],
    ["A surveillance state / A kingdom run by advisers / A prison for casters", "An AI with drones and no mind to read / A Time caster who moves before a thought forms / A ruler who begs to forget", "Making peace by removing choice / Leaning on Mind against machines", "Learn hand skills and technology / Ask consent, and accept a no", "Shot by something they couldn’t feel / A nation with no will of its own / Locked away in silence"],
    ["A civilization of linked minds / A world that dreams together / An empire ruled by one thought", "A hive mind / A copy of the hero’s own mind / Loneliness", "Joining the hive to beat it / Editing their own doubts away", "Keep one person who may always say no / Protect difference, even in enemies", "Absorbed / Everyone agrees, and nobody is free / Forgets who they were"]] },
  Space: { fit: "Big distances, borders and locked places.", blind: "It can move a threat, but not always end it. Exiled enemies come back.", rows: [
    ["An old house with hidden rooms / A museum / A small prison", "A thief / A jailer / A locked room with the air running out", "Jumping without looking / Reaching through a gap that may close", "Measure first / Learn plain lockpicking and patience", "Loses a finger / Caught inside the vault / Stuck in a wall"],
    ["A walled city / A border town / A maze of canals", "A hunter who predicts where the hero will land / A smuggling ring / A rockslide that cuts off a village", "Always escaping the same way / Jumping while tired", "Vary the pattern / Set safe landing spots in advance", "Lands in an ambush / Leaves someone behind / Arrested on the wrong side of the border"],
    ["Rival states with closed borders / A city of towers and rail lines / An archipelago", "A bomber with many targets at once / An army that uses the hero’s own portal / Two emergencies in two places", "Leaving a door open / Taking passengers somewhere unknown", "Choose, and trust others with the rest / Close every door", "One target is lost / Starts a war by crossing a border / Severed by a closing portal"],
    ["Colonies on several planets / A deep-space rescue service / A world with one great gate", "An invasion fleet / Someone the hero once exiled / A Mind caster who breaks their focus", "Exiling a problem to someone else’s home / Fighting before their mind is guarded", "Face what they sent away / Learn mental defence", "The exile returns with an army / Lost between places / A colony is cut off and starves"],
    ["A network of gates between worlds / A city folded into a box / A galaxy with one shared road", "Whatever is coming through the gates / A collapse spreading from gate to gate / Empires fighting over the road", "Building more gates than they can guard / Being everywhere and belonging nowhere", "Decide which doors should close / Give the road to its users", "Worlds cut off for good / Exiled beyond their own reach / Something ancient gets in"]] },
  Time: { fit: "Full of deadlines, regrets and history.", blind: "What the caster doesn’t notice, and choices with no good outcome.", rows: [
    ["A duelling town / A gambling house / A racing circuit", "A faster, better-trained fighter / A debt due at midnight / A falling child", "Relying on the extra second / Cheating where people watch closely", "Train the body too / Act early, not fast", "Loses the duel / Caught cheating and beaten / A second too late"],
    ["A city of heists / An emergency room / A court with assassins", "A planner whose trap was set days ago / A slow poison / A hostage deadline", "Fixing small mistakes and missing the big one / Freezing one threat and forgetting the rest", "Think before the moment, not during it / Ask who gains", "The trap closes / Exhausted mid-rescue / Jailed for a crime they were set up for"],
    ["A single terrible day / A city under siege / An expedition with supplies for a week", K("A bomber with a backup for every rewind", "An attack that has already happened, and can’t be prevented") + " / A disaster with several causes / An enemy who only needs to wait", K("Repeating the day until people stop feeling real", "Going back to change it, and making it happen") + " / Ageing themselves with constant haste", "Find the cause, not the last step / Tell someone, and let them help", "Old before their time / The day ends the same way / Breaks down from strain"],
    ["A dynasty across generations / A ruined city with a long memory / A monastery outside the years", K("A rival editing the hero’s family history", "A rival who was in the past first, and left traps there") + " / A prophecy everyone acts on / A Reality caster who ignores time", K("Changing the past for love", "Going back to save someone history has already lost") + " / Treating a forecast as fate", "Accept one loss / Leave messages and allies across the years", K("Is never born", "Learns they caused the thing they went back to stop") + " / Causes the war they foresaw / Loses everyone they knew"],
    ["An empire across the ages / The last city at the end of time / A library of possible futures", "The hero’s older self / " + K("A loop with no way out", "A loop where every move was already made") + " / Boredom after a thousand years", "Deciding what history should be / Living outside everyone else’s time", "Choose one timeline and live in it / Listen to people who only have one life", K("History comes apart", "Trapped in the past when the door closes") + " / Becomes the villain they fought / Alone, for ever"]] },
  Reality: { fit: "One with strong, clear rules, so that breaking one means something.", blind: "What the caster can’t sense, and the cost of being wrong.", rows: [
    ["A normal town where one thing is off / A strict religious village / A stage magician’s theatre", "Someone who notices and wants the power / A priest who calls it a curse / A change that won’t stay changed", "Telling people what is true and expecting belief / Changing the ground they stand on", "Change one small thing and watch / Keep a record of how it was", "Called mad / Driven out of town / Hurt when the change snaps back"],
    ["A city of contracts and curses / A casino / A courthouse where oaths bind", "A trickster who bends the wording of rules / A curse with a loophole / A run of bad luck they caused", "Vague wording / Holding more than one rule at once", "Think like a lawyer / Say exactly what they mean, and for how long", "Bound by their own rule / Loses a year, a name or a voice / A friend pays the debt"],
    ["A dream city with shifting physics / A university of rival truths / A war zone where weapons misfire", "A caster with an opposite set of rules / A crowd trapped in a broken zone / A copy that insists it is real", "Overwriting a place with people in it / Forgetting which rule is original", "Find a rule both sides accept / Always leave a way back", "A district nobody can live in / Unconscious for weeks / Can’t prove who they are"],
    ["A world held together by one law / An empire that bans a domain / A land where stories come true", "Someone trying to delete that law / A flaw spreading from an old edit / A people who worship the hero", "Fixing a rule they don’t understand / Making permanent things in anger", "Learn why the rule exists / Teach others to check them", "Magic itself fails / Worshipped, and never told the truth / A continent stops making sense"],
    ["A world the hero has already rewritten / A court that judges gods / The blank place before a world", "The person that rewrite erased / An equal who wants a different world / Their own certainty", "Erasing a problem instead of solving it / Undoing grief", "Give someone else the last word / Live with a flaw", "Erased, and nobody remembers / A perfect world with no one real in it / Has to start again from nothing"]] },
};

// Two complete worlds, each with a place for every domain. Villains are left out on purpose.
const world = (id, name, intro, head, rows, after) => `<section id="${id}"><h3 class="sub">${name}</h3>
${intro}
<table class="ref stack"><thead><tr><th scope="col">Domain</th>${head.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>
${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, j) => `<td data-label="${head[j]}">${c}</td>`).join("")}</tr>`).join("\n")}
</tbody></table>
${after}</section>`;
const HOLLOW = world("hollow", "The Hollow", `<p>A cult lives in a storm-struck forest valley, beside an abandoned mine and dam. A deep ravine cuts it off from everyone else. Magic is secret, wild and learned by trial. Nobody outside knows, and nobody inside is sure what they have found.</p>`,
  ["Where they learn", "Beginner", "Intermediate", "Advanced"], [
    ["Life", "The old forest", "Revive a seedling", "Cure or cause an illness", "Raise a grove"],
    ["Matter", "The mine and quarry", "Crack a stone", "Hold up a tunnel", "Move the dam"],
    ["Energy", "Lightning ridge and the dam", "Catch a spark", "Steer a bolt", "Swallow a storm"],
    ["Mind", "The cult’s gatherings", "Sense a mood", "Break a weak will", "Sway a whole city"],
    ["Space", "The ravine", "Reach across a gap", "Blink over it", "Open a door to the outside"],
    ["Time", "Ruins where days run unevenly", "Slow a falling leaf", "Slow or speed up a person", "Hold a target still, or see years into the past of the ruins"],
    ["Reality", "A boundary stone where rules slip", "Stand on air", "Make a small lie true for minutes", "Turn the valley sideways"],
  ], `<ul class="doc-list">
<li><strong>Beyond Advanced</strong> the valley is too small. The story grows outward, from valley to country to planet to sky.</li>
<li><strong>Pace.</strong> At the standard rate Advanced Reality takes 118 years. Use the ×0.11 school speed, which makes it about 13, or make the elders very old.</li>
<li><strong>Realistic version.</strong> Take out the boundary stone, and let the ruins show the past without letting anyone change it.</li>
</ul>`);
const BRINK = world("brink", "The Brink", `<p>A ring city of forty million people circles a giant black hole. Magic is a licensed trade here, taught in public, taxed, insured and advertised. Everyone knows what everyone can do. The city was built where physics is already strange, so each domain has a district and a job.</p>`,
  ["District and job", "Beginner", "Advanced", "Master"], [
    ["Life", "The garden decks: food, air and hospitals", "Keep a tray of seedlings alive", "Regrow a failing farm deck", "Turn a dead moon into a second garden"],
    ["Matter", "The shipyards and the hull", "Patch a cracked panel", "Reshape a freighter from scrap", "Catch a moon and mine it whole"],
    ["Energy", "The collectors, fed by the glowing gas around the hole", "Balance one lamp circuit", "Soak up a flare before it hits the ring", "Tap the spin of the black hole"],
    ["Mind", "The exchange and the courts", "Tell that a buyer is nervous", "Calm a deck in a panic, with a warrant", "Hold a treaty meeting between star systems"],
    ["Space", "The docks", "Pass a tool across a gap", "Keep a doorway open between two decks", "Hold the gate to the next star"],
    ["Time", "The low vaults, where clocks run slow near the hole", "Slow a dropped cup", "Keep a patient waiting years for a cure", "Bring one age’s people to meet another’s"],
    ["Reality", "The last deck, facing the place where known physics stops", "Make one breath of air solid", "Hold a room where gravity points sideways", "Rewrite what falling in means"],
  ], `<ul class="doc-list">
<li><strong>Beyond Advanced</strong> nothing has to move. The ring already sits beside something bigger than any Master, so all five levels fit in one place.</li>
<li><strong>Pace.</strong> Clocks run slow in the low vaults, so a patron there can wait a few years while an apprentice up on the ring trains for a lifetime.</li>
<li><strong>Realistic version.</strong> Clocks really do run slow near a black hole, and a spinning one really does hold energy that could be drawn off. Close the last deck, and the rest stands.</li>
</ul>`);
const compare = [["Size", "One valley", "A city of forty million"], ["Magic is", "A secret, half understood", "A licensed job"], ["People learn", "By trial, from elders", "In classes, with exams"], ["The setting feels", "Close, old and dark", "Bright, crowded and modern"], ["Power is limited by", "Isolation and ignorance", "Law, money and danger outside the hull"], ["The story grows", "Outward, by leaving", "Inward, toward the black hole"], ["The main question", "What have we found?", "Who gets to use it?"]];

const list = (cell) => `<ul>${cell.split(" / ").map((x) => `<li>${x}</li>`).join("")}</ul>`;
export const worldsPage = () => `
<p class="section-intro">What kind of world, and what kind of trouble, suits each caster? Start with two worlds that hold every domain, then look at each domain alone.</p>
<h2 class="sub" id="shared">Two worlds for all seven domains</h2>
<p>One world can hold every domain if each has a place that calls for it. These two are as different as possible, to show that the setting is yours to choose. Villains are left out.</p>
<nav class="preset-row" aria-label="Example worlds"><a class="ghost-btn" href="#hollow">The Hollow</a><a class="ghost-btn" href="#brink">The Brink</a></nav>
${HOLLOW}
${BRINK}
<h3 class="sub">Side by side</h3>
<table class="ref stack"><thead><tr><th scope="col">Question</th><th scope="col">The Hollow</th><th scope="col">The Brink</th></tr></thead><tbody>
${compare.map(([q, a, b]) => `<tr><th scope="row">${q}</th><td data-label="The Hollow">${a}</td><td data-label="The Brink">${b}</td></tr>`).join("\n")}
</tbody></table>
<div class="notice"><strong>Build your own.</strong> Give each domain a place, a reason to practise there, and something it can’t do alone. If a domain has nowhere to be useful, change the map or leave the domain out.</div>
<h2 class="sub">What makes a good fit</h2>
<ul class="doc-list">
<li><strong>The world supplies the problem.</strong> Batman is a detective, and Gotham never runs out of crime.</li>
<li><strong>The world supplies the tools.</strong> Spider-Man needs something tall to swing from.</li>
<li><strong>The trouble matches the strength.</strong> The Hulk needs an enemy who might win.</li>
<li><strong>The trouble finds the blind spot.</strong> The stronger the caster, the more this matters, because a bigger monster stops being frightening.</li>
</ul>
<h2 class="sub">How trouble grows with the caster</h2>
<ul class="doc-list">
<li><strong>Beginner and Intermediate:</strong> it can simply be stronger than they are.</li>
<li><strong>Advanced:</strong> it matches them, and everyone nearby is in danger.</li>
<li><strong>Expert:</strong> it goes for the blind spot. The <a href="../laws/chain.html">domain above</a> is a natural source.</li>
<li><strong>Master:</strong> the question changes from “can they win?” to “should they, and what will it cost?”</li>
<li><strong>Past Master:</strong> only an equal, or the caster’s own choices, can still threaten them.</li>
</ul>
<h2 class="sub">Trouble for each domain</h2>
<p>Mix one item from each column, or use them to find your own.</p>
<nav class="preset-row" aria-label="Domains">${Object.keys(WORLDS).map((n) => `<a class="ghost-btn" href="#${n.toLowerCase()}">${n}</a>`).join("")}</nav>
${Object.entries(WORLDS).map(([n, d]) => `<section id="${n.toLowerCase()}"><h2 class="sub">${n}</h2>
<p><strong>World:</strong> ${d.fit} <strong>Blind spot:</strong> ${d.blind}</p>${n === "Reality" ? '\n<p class="if-keep">Reality steps outside physics, so a realistic story leaves it out.</p>' : ""}
<table class="ref stack"><thead><tr><th scope="col">Level</th>${COLUMNS.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>
${d.rows.map((r, i) => `<tr><th scope="row">${LEVELS[i]}</th>${r.map((c, j) => `<td data-label="${COLUMNS[j]}">${list(c)}</td>`).join("")}</tr>`).join("\n")}
</tbody></table>
<p class="small-note"><a href="../laws/${n.toLowerCase()}.html">The laws of ${n}</a> · <a href="uses.html#${n.toLowerCase()}">Creative uses of ${n}</a></p></section>`).join("\n")}`;
