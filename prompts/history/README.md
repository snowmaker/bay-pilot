# Bay Pilot: the real prompt history

These are the actual instructions we gave Astra 6.3 (Persistent mode, OpenAI Codex harness), in order. Text is verbatim except where marked ⟦edit: …⟧, which covers local file paths and ports, budget and cost-tracking instructions, our private render machines, internal ops notes and parts that concern other games. Astra's own replies, code and screenshots are not shown here. The result of all these turns is this repository.

**Before turn 1, a design pass.** Jared and Jared's AI assistant worked out the design on a brief page with a small playable steering demo (a Nomoto-style ship model with a cross-current). Jared played it, liked the difficulty, and then locked a few decisions: direct control instead of giving orders to a helmsman, optional mentor hints, five short vignettes plus a cold open, tugs only in the turning basin, around 1970, and level 1 deliberately easy. Six AI-generated mood frames set the palette. Turn 1 refers to both the brief page and the mood frames (neither is included in this repository).

**One build.** Bay Pilot was a single Astra project in one continuous Codex session from start to finish. "The client" in these turns is Jared, relayed by Jared's AI assistant. Two pure ops turns are left out: a "your process was killed by a host restart, continue" resume (Dec 22) and a note about an extra render machine (Dec 22).

Standing instructions file (AGENTS.md), read by Astra on every turn. It was written for v1 and never updated, so turn 2 overrides its size limit and art direction:

> # AGENTS.md: Bay Pilot
> You are building a beautiful real-time 3D browser game (Three.js) at web/index.html (≤ 10 MB, single self-contained file at ship time).
> 
> Rules:
> 1. After EVERY significant change: serve the build and take screenshots into ./shots ⟦edit: our local serve/screenshot script paths and port removed⟧, then OPEN and CRITIQUE the screenshots (bridge-wing view AND chase view). List 3 concrete visual flaws and fix the worst one before adding features.
> 2. Expose window.__setCam({pos:[x,y,z],look:[x,y,z]}), window.__cams (named presets, including trailer shots), window.__fps, window.__tris, window.__level(n), window.__state().
> 3. Lighting: a stylized real-time look. HDR, tone mapping, fog and sky carry the mood. Baking is optional; don't over-engineer it.
> 4. Era check on every screenshot: around 1970. No screens, tablets, modern ships, Salesforce Tower or the new Bay Bridge east span.
> ⟦edit: rules 9 and 10 removed (cost tracking, and which machines and shared resources to use). The original has no rules 5–8.⟧
> 11. FEEL FIRST: ship handling (direct wheel + telegraph, inertia, current set) must feel right before visual polish milestones. Write tests/autopilot.mjs that passes Level 1 with simple scripted inputs. Level 1 must be passable by a naive player.

---

## Turn 1: the brief (Dec 20)
> # BAY PILOT: full v1 build (Astra prompt, Persistent mode⟦edit: "budgeted" removed⟧)
> 
> Build **Bay Pilot**, a browser 3D game where you steer a giant 1970 container ship through San Francisco Bay. Ship it as a single self-contained HTML file (target ≤ 15 MB) using Three.js (WebGPU with a WebGL2 fallback), with assets generated in code. Work in Persistent mode for up to ~10 hours. Build in web/⟦edit: local port removed⟧. Report as soon as Level 1 is playable (write a progress note), then keep improving.
> 
> ## The one-sentence pitch
> You've seen container ships slide under the Golden Gate. Now you're at the wheel of one in 1970. It's a quarter-mile of steel that answers your helm a long, terrifying moment late, while the tide shoves you sideways toward the bridge towers.
> 
> ## What makes it fun (protect this above everything)
> The ship is **massive and slow to respond**. You crank the wheel and nothing happens… nothing… then far too much happens. Every input is a bet on where the ship will be 20–40 seconds from now. The current pushes the whole ship sideways, so you have to crab through gaps at an angle. Momentum carries you long after you cut the engine. Satisfaction comes from small, early, calm corrections. Panic-steering makes the ship zigzag. Keep the physics honest in character but **about 3× faster than reality** so it stays playable.
> 
> ## Setting & look (around 1970)
> - Era: around 1970, the early container era. Oakland is becoming a major container port. There are **no screens, tablets or computers** anywhere. The pilot works by eye: landmarks, range markers, the bow staff sliding against the skyline, a compass, the feel of the deck.
> - Skyline: the Transamerica Pyramid is **under construction** (an Easter egg). The Bay Bridge has its **old cantilever east span**, and the Golden Gate is International Orange. Alcatraz, Fort Point, Treasure Island and Oakland's early container cranes are all present.
> - Geography: **stylized but recognizable**. Shape the coastline and the main channels from real map outlines and simplify everything else. Landmarks must read instantly. Don't model the city building by building.
> - Art direction: a stylized real-time 3D look, slightly chunky and readable, with painterly skies, volumetric fog that rolls through the Gate, and believable water with specular glints, swell outside the Gate and a foam wake. Palette: International Orange, deep bay navy, fog white, dawn amber, sodium-vapor orange, brass and teak. The bridge interior has a wooden wheel, a brass engine telegraph, a rudder-angle indicator and a compass binnacle. People wear peacoats and flat caps.
> - Study real photos of SF Bay around 1970, the Golden Gate, the old Bay Bridge east span, and early container ships (Matson / Sea-Land era) for scale and light.
> 
> ## The ship (one ship the whole way)
> - One early container ship, about 200–250 m long, with an aft bridge house and containers stacked on deck. Give it a name painted on the stern.
> - The finale swaps the cargo for four giant container cranes standing on deck. It's the same hull, so the ship feels like a character.
> - Physics model: 3 degrees of freedom (surge, sway, yaw). Use a simplified Nomoto- or MMG-style steering model, **not** a rigid-body engine. Include:
>   - rudder angle that moves toward the wheel position at a visible rate
>   - turn rate that builds slowly, with turning power scaling with water speed past the rudder plus prop wash (a burst of engine restores steering at low speed)
>   - heavy momentum in speed: engine changes take many seconds to show
>   - **current from a flow field** (strongest mid-Gate, eddies near the shore) that adds to the ship's velocity, so heading and track visibly separate
>   - wind push on the container stack (light touch)
>   - tugs as forces applied at a lever arm (turning-basin level only)
> - Tune it so the first level is forgiving, with a turning circle of roughly 3–4 ship lengths.
> 
> ## Controls (desktop first)
> - **A/D or ←/→**: turn the wheel (it stays where you leave it, with a visible wheel and rudder-angle needle). **Space**: center the wheel (midships).
> - **W/S or ↑/↓**: engine telegraph in steps (Full Astern … Stop … Full Ahead), with a brass telegraph ring sound.
> - **Mouse drag** on the wheel works too.
> - **C**: toggle between the bridge-wing view and a high chase camera behind the stern.
> - **H**: ask the mentor for a hint (see below).
> - **Shift (hold)**: fast-forward ×4 on calm stretches. It drops back to 1× automatically near hazards.
> - Touch controls are optional and come later.
> 
> ## Camera
> - Default: first person on the **bridge wing**, so you get the scale. Long deck forward, the bow staff out front, the city at eye level.
> - **C** toggles a high chase/stern camera that shows the stern swinging. Players will need it in tight spots.
> - Expose `window.__setCam({pos,look})` and `window.__cams` presets for trailer shots.
> 
> ## Mentor hints (optional, on request)
> A gruff old 1970 bar pilot rides along. He's **silent unless you press H**. Then he gives one short, situational line based on what the physics is doing right now, for example:
> - "She's swinging. Meet her. Ease the wheel back now."
> - "Tide's setting you south. Aim above the gap, not at it."
> - "You're too slow, she won't steer. Give her a kick ahead."
> - "Too late for small corrections. Hard over, and full ahead to bite."
> 
> Show each line as a subtitle, plus a short radio-style TTS line if one is available (subtitles alone are acceptable). Using hints is free, but it caps that level at 2 stars. Occasionally, without being asked, he'll make a dry remark about real pilots never touching the wheel.
> 
> ## Structure: 5 vignettes + a cold open (1–3 minutes each)
> 0. **Cold open: the ladder (about 20 s, not a scored level).** Night swell, the pilot boat surging alongside, a rope ladder up a dark hull. Press Space at the crest to climb. You can't really fail it: a mistimed press just means a splash and a retry. Then cut to the bridge.
> 1. **The Gate at dawn (HERO, intentionally easy).** Inbound under the Golden Gate on a gentle flood. A wide gap, a mild current, generous margins. Teaches the delay: the opening wheel crank shows "nothing happens… then it does." **Most players should pass on the first or second try**, so the game starts with a win. End with the ship gliding under the bridge at sunrise, the tweet shot.
> 2. **Threading the Bay Bridge (fog).** Night fog, outbound under the old Bay Bridge. Visibility drops. Foghorns sound from the bridge piers in stereo, and a fuzzy orange radar scope is the only instrument. Range lights appear and disappear. Teaches trusting landmarks and sound and correcting early.
> 3. **Fleet Week: hold her here.** The harbor patrol orders you to wait while the airshow box is closed. Hover the ship against the ebb (speed through the water, zero over the ground) without drifting into sailboats or the shoal. Jets pass overhead. Teaches the difference between speed through the water and speed over the ground.
> 4. **The Oakland turning basin (tugs).** Spin the ship end-for-end in a basin barely longer than the ship and put her alongside the berth. Two tugs (bow and stern) that you **click-drag to push or pull**, plus your wheel and engine. Your wake leaves a glowing tracing on the water. Teaches the pivot point and leverage.
> 5. **Finale: the cranes come by sea.** The same ship, now carrying four giant container cranes standing on deck. Pass under the Bay Bridge at slack low water with inches to spare. An inset camera looks straight up from the highest crane, and the clearance ticks down. Arrive too early or too late on the tide and the cranes won't fit. End on the cranes rising into the Oakland skyline. **Then link to the sister game:** a final card reads "She's alongside. Now somebody has to unload her." with a **Play: Cargo Ship Crane Operator →** button. Use the placeholder URL `CRANE_GAME_URL` (a single constant at the top of the file). This is the only link between the games; otherwise Bay Pilot stands alone.
> 
> Progression: linear unlock, with every level replayable. A short title card between levels (name, place, time, conditions).
> 
> ## Scoring & failure (never discouraging)
> - **3 stars per level**, judged on time, number of corrections (fewer, smoother inputs is better), and scrapes. Show the star thresholds before you start.
> - **Scrapes are not game over.** A bump costs repair money, makes a crunch sound, adds a dent decal and knocks off a star. Only a hard collision (with a bridge pier or tower, or running aground at speed) ends the run, followed by a **slow-motion replay and instant retry (one key, under 2 s)**.
> - Level 1 must be almost impossible to fail outright.
> - End-of-level card: stars, a top-down "postcard" of your track (a clean arc beats a zigzag), your number of corrections, and one dry line from the mentor.
> 
> ## Audio (generated in code, WebAudio)
> A diesel thrum that follows engine RPM with a lag, the brass telegraph ring, the creak of the wheel, the hull groaning in hard turns, gulls, foghorns (spatial, from the bridge piers), tug whistles (a double toot when they let go), and a crunch for scrapes. Subtitles for all voice.
> 
> ## Onboarding
> No text walls. Level 1 *is* the tutorial. Controls appear as small brass plaques the first time each one is relevant ("A/D: wheel", "W/S: telegraph"). The first time the player cranks the wheel hard, the game briefly highlights the rudder needle moving while the bow does nothing, then the bow starts to swing. A loading-screen line reads: *"In real life, pilots never touch the wheel. They call orders to a helmsman. We're letting you cheat."*
> 
> ## Engineering contract
> - Single `index.html`, no external network requests at runtime. Target 60 FPS on a mid-range laptop GPU.
> - Expose `window.__setCam`, `window.__cams`, `window.__fps`, `window.__tris`, `window.__level(n)` (jump to a level), and `window.__state()` (ship position, heading, speed, rudder, level status) so we can QA and capture a trailer.
> - Record a replay of each run (state at about 10 Hz) to drive the slow-mo crash replay and the end-of-level postcard.
> - After every significant change: serve the build, take screenshots from several angles plus the bridge view, then **look at them and critique them**. List 3 concrete visual flaws and fix the worst one before adding features. Also playtest every level programmatically through `__state()` and confirm that level 1 can be passed with simple inputs.
> - Keep a CHANGELOG.md and save versioned snapshots.
> 
> ## Priorities if time runs short
> 1. Level 1, fully polished: physics feel, the Gate, water, fog, sunrise, wheel and telegraph, stars.
> 2. The cold open and level 4 (the tugs give the most new gameplay).
> 3. Levels 2, 3 and 5.
> 4. Mentor voice, the postcard, polish.
> 
> ## References in this folder
> - refs/concepts/*.jpg: approved AI mood frames. bp_01_bridge (bridge wing, peacoat pilot, brass telegraph, bow staff on the Gate), bp_02_gate (crabbing under the Gate; the cyan ghost hull in that frame is NOT in the game, ignore it), bp_03_ladder (cold open), bp_04_basin (turning basin with tugs and the glowing wake tracing), bp_05_fog (1970 wheelhouse in fog, orange radar scope), bp_06_cranes (finale). Match their palette and mood, not their exact composition. Some details are modern (container-ship size, the skyline in bp_04): follow the era rules above where they conflict.
> - refs/prototype/brief-with-demo.html: the design brief page. Its demo has the ship model the client played and liked for difficulty (Nomoto steering: K=2·Ue/L, T=2.2·L/Ue, where Ue includes prop wash; slow surge; a cross-current that is strongest mid-channel). **Note what changed since then:** the client chose DIRECT control. There is no helmsman order delay; the player turns the wheel and works the telegraph themselves. The ship should respond about 3× faster than that demo's time constants (still clearly massive and late). Ignore the brief page's helmsman, PPU and Cosco Busan content; this prompt supersedes it.
> 
> ⟦edit: a "COST RULES" section removed: a spending checkpoint, a per-area budget split, our cost-tracking script and subagent limits⟧
> 
> ## Working method
> - Order: physics + greybox Level 1 (playable, ugly is fine) → autopilot test passing → Gate/bay world + water + sky → bridge-wing view and wheel/telegraph → Level 1 polish (hero) → cold open → Level 4 (tugs) → Levels 2, 3, 5 → mentor, postcard, audio → QA.
> - After each milestone, write `progress/NN-<scene>.md` with 2–3 screenshots (progress/NN-*.jpg) and one paragraph on what changed and what's next. I post these to the client.
> - Keep CHANGELOG.md. Follow ./AGENTS.md.
> - When done, write `READY.md`: how to run it, test results, known issues, the trailer camera presets you added, and a list of v2 ideas.

---

## Turn 2: V2 overhaul after the client played v1 (Dec 21)
> STEER 02: V2 OVERHAUL. The client played v1 end to end. The physics feel is good. Everything else needs a big step up. ⟦edit: budget remark removed⟧ quality is the goal now. Read this whole message before you start.
> 
> ## A. Fidelity: from "stylized" to as photorealistic as a browser allows (TOP PRIORITY)
> The client's verdict: "way too cheap, 1990s graphics. We need a lot more polygons and much higher fidelity scenery. The scenery, ship and Golden Gate all need to be much more photorealistic."
> - Drop the old "stylized, slightly chunky" art direction. The new target is photorealism, period-accurate for 1970, at real-world scale.
> - Constraints lifted: the single-file / ≤10 MB limit is gone. Ship web/ as a folder (index.html + assets). Total budget is ≤150 MB, using glTF/GLB with Draco/Meshopt compression and KTX2 textures. Load progressively behind a period loading screen.
> - Allowed: CC0 assets downloaded at build time and bundled into web/ (Poly Haven HDRIs, textures and models; ambientCG materials; CC0 human/character bases such as Quaternius). Also real elevation data (USGS DEM) for the Marin Headlands, Presidio, SF hills, Angel Island, Alcatraz and Yerba Buena. Blender on THIS host (CPU) is allowed for modeling, baking lightmaps/AO, rigging and animation. Run one Blender job at a time because the machine is shared.
> - Golden Gate: accurate tower geometry (the stepped portals and the recessed panel bays), main cables with real sag, suspender ropes, a stiffening truss with visible lattice, rivet/panel detail that reads up close, correct International Orange with weathering, fog interaction, and lights.
> - Water: high-quality ocean (FFT or many-band Gerstner) with real reflections of the sky, bridge and city, foam from bow wave and wake, swell outside the Gate and chop inside, depth-tinted color, and no tiling seams. Fix the hard water seam seen in the chase shot.
> - Ship (Pacific Lark): a proper hull form with flare and sheer, plating seams, weld lines, rust streaks, draft marks, a boot-topping, and a detailed bridge house and bridge wing. The containers need real corrugation, door ends, varied period lines and dirt. Use ONE fictional line livery everywhere (remove "MATSON" and "BAY LINE" from the boarding scene and anywhere else).
> - Land and city: DEM terrain with photo-textured grass, chaparral and rock, plus Fort Point, the Presidio, the 1970 skyline with the Transamerica Pyramid under construction, the Ferry Building, the Embarcadero Freeway, the old Bay Bridge east span (cantilever plus the long truss run to Yerba Buena), Alcatraz and Angel Island. No flat faceted hills.
> - Lighting: physically based, with HDRI/sky, sun, real shadows, AO, volumetric marine layer, and bloom on lights. Dawn should look like a photograph.
> - Remaining items from earlier reviews: change the neon tug traces to foam wake trails; make time-of-day consistent within a level; build the real old East Span profile; make the fog in Voyage 2 thick enough that radar actually matters.
> - Performance: target 60 FPS at High on a recent laptop (Apple M-series / RTX laptop). Keep a Low preset. Keep WebGPU with WebGL2 fallback.
> - Review loop: compare your screenshots against REAL photos (Golden Gate from the water, 1970 SF skyline, 1970s container ships, pilot ladders). Save the references in refs/photos/. Critique side by side and fix the biggest gap first.
> 
> ## B. Cold open: high-quality character + seamless flow
> - The pilot climbing the ladder must be a high-quality human: realistic proportions, high-poly, a properly skinned rig, a face, and a cloth-like peacoat and cap. The climb animation must be natural, hand over hand, with IK on hands and feet to the rungs, weight shifts, and a look up at the deck. Real pilot ladders have ROPE sides with wooden steps (fix the rigid ladder). Frame the shot to flatter the character.
> - After a successful climb, go STRAIGHT into Voyage 1 with a short in-world transition (e.g. stepping onto the bridge as the captain says "Pilot's aboard. She's yours."), followed by Voyage 1's objective card. NEVER return to the title screen mid-flow. The client thought the game was broken.
> 
> ## C. Objectives and learning by doing
> - Every voyage opens with ONE clear sentence of objective on a period card. Example: "Bring Pacific Lark in under the Golden Gate and follow the channel to the anchorage. Keep off the piers and the shoals."
> - Voyage 1 becomes a guided lesson that REQUIRES at least one correction. Today it can be passed by doing nothing, which teaches the wrong lesson. Set up the current so that holding a straight course drifts gently off the route. At the right moment the mentor prompts the exact correction with an on-screen key hint ("Tide's setting you south. Give her a touch of port: hold ←"). Then he prompts meeting the swing ("Now she's turning. Ease her back to midships: Space"). Celebrate when the player does it ("That's it. You've got the feel.") Build a positive reinforcement loop: prompt → act → visible result → praise. Voyage 1 must still be close to impossible to fail outright. Later voyages fade the prompts out (H still asks for a hint).
> 
> ## D. Longer, coherent routes with an intended course
> - Each voyage is a coherent passage of about 3–5 minutes at normal pace (Shift time compression on calm legs), not just one gate. It should have at least one turn after the key obstacle, so the angle you exit at matters. Example for Voyage 1: Mile Rock → under the Gate → swing to starboard along the City Front to the anchorage off the Ferry Building. Redesign the others the same way, e.g. Voyage 2 runs outbound from Oakland under the East Span and then turns toward the Gate.
> - The client's East Bay run exited the span at a bad angle, heading straight toward land, and still scored 3 stars. That must be impossible now. Score on the whole passage.
> - Show the intended route on a PAPER CHART (a period nautical chart): the pilot's penciled course line, numbered waypoints/turn marks, the channel and the buoys. Show it on the objective card and as a toggleable inset during play (Tab). Optional in-world aids: range markers/leading lights.
> - Scoring: cross-track deviation from the intended route over the whole passage, heading at each waypoint, staying in the channel, no contact. Leaving the channel or heading for the shore is a heavy penalty, and grounding is a fail.
> - The end-of-voyage chart shows the intended route (pencil) against your actual track (red), with the worst deviations highlighted and short notes ("Late on the turn at Alcatraz").
> 
> ## E. Buoys that mean something, and get explained
> - Use the US lateral system, "red right returning": inbound, keep RED buoys to starboard and GREEN to port (the reverse outbound). Buoys mark the channel edges in every voyage. Passing on the wrong side counts as out of channel.
> - Teach it in Voyage 1 with one mentor line plus a chart legend. Number the buoys on the chart and in the world.
> 
> ## F. Controls (client standing preference for ALL games)
> - Steering: LEFT/RIGHT ARROW keys (A/D may remain as alternates). Engine telegraph: UP/DOWN ARROW keys. Space: midships.
> - Show an always-visible key legend in the HUD (brass plaques) listing EVERY shortcut: ←/→ wheel, ↑/↓ telegraph, Space midships, Shift fast-forward, C camera, Tab chart, H hint, M sound, Esc pause. Update the onboarding plaques and all tests.
> 
> ## G. Process
> - ⟦edit: spending checkpoint and cost-tracking instructions removed⟧ Spend where fidelity comes from: world, ship, character, water.
> - Up to ~24 hours of work. Order: (1) controls + flow fixes + Voyage 1 route/lesson/chart (gameplay first, quick), (2) Golden Gate, water and terrain fidelity, (3) ship fidelity, (4) the character and the climb, (5) routes, charts and buoys for Voyages 2–5, (6) city and Bay Bridge, (7) performance + QA.
> - Keep writing progress/NN-*.md notes with screenshots, keep CHANGELOG.md, and update READY.md at the end (v2). Keep all tests green, and add tests for: Voyage 1 requires a correction (doing nothing must miss the 3-star route or trigger the guided prompt), bad exit angles are penalized, and the arrow keys work.

---

## Turn 3: a delivery deadline (Dec 22)
> STEER 04 (from the client, relayed by the client's assistant, 04:40 UTC Dec 22). ⟦edit: ops note about re-checking an in-flight render removed⟧
> 
> NEW SCHEDULE (replaces the Dec 22 20:25 UTC deadline in STATUS.md):
> - TARGET: a complete, integrated, shippable V2 build by 16:00 UTC (8am PT).
> - HARD CUTOFF: 18:00 UTC (10am PT). The process will be stopped then. Whatever is archived and passing at that moment is what ships.
> 
> Right-size the level of detail for every remaining part to fit this window. Before doing more work, write work/v2/PLAN-deadline.md: list the remaining V2 items, an honest time estimate for each, and what you'll cut, simplify or do at lower fidelity so the whole thing lands by 16:00. Integration, a working end-to-end flow, passing tests, and READY.md come before extra polish on any single area. Don't spend hours perfecting one scene while others are unfinished.
> Archive a shippable snapshot after every milestone (as you already do), so a good build always exists. By 15:30 UTC stop starting new features: final full test run, final archive, update READY.md with what's in V2, what was cut, and known issues. Between 16:00 and 18:00 do only low-risk polish and re-archive; never leave the build broken.
> Add the time to every STATUS.md entry and a short line on whether you're on schedule.

---

## Turn 4: the trailer brief (Dec 22, shared by the series)
Bay Pilot had no trailer yet. This turn recorded one from the sealed V2 build, a few hours before turn 5's usability fixes.

> Your gameplay run has ended. The client wants a video trailer for every game in the How the Bay Works series (howthebayworks.com). The trailer comes *after* gameplay, never instead of it.
> 
> ## Step 0: is gameplay actually done?
> Check your brief, latest steer and STATUS/READY files. If your run was cut off before your gameplay deadline with gameplay work still unfinished, finish that first: ship and snapshot the gameplay build, then come back here. Don't touch gameplay code for the trailer except to fix a real blocker bug (and re-run your QA if you do).
> 
> ## Step 1: does a current trailer already exist?
> If this project already has a trailer recorded from the **final** gameplay build (same visuals and mechanics as what ships), verify it plays, write or refresh TRAILER_READY.md and stop. If the existing trailer comes from an older build whose visuals or mechanics have changed meaningfully, re-record it on the final build, reusing your existing edit, cameras and pipeline where you can.
> 
> ## Deliverables (in `trailer/` at the project root)
> - `<slug>-trailer-1080p.mp4`: 30–60 s, 1920×1080, 30 or 60 fps, H.264 High + AAC stereo 48 kHz, about −16 LUFS integrated, `+faststart`.
> - `<slug>-trailer-clean.mp4`: the same cut without end card or title overlays. It goes into the series promo reel.
> - `poster.jpg`: one strong 1920×1080 frame.
> - `TRAILER_READY.md` at the project root: links to the files, runtime, shot list, how it was recorded and the cost.
> - A 4K master is optional. Make one only if it's cheap.
> 
> ## Creative rules
> - Use real in-engine footage from the shipped build only: no faked gameplay, no video-gen upscaling. Scripted or replayed inputs and cinematic cameras are fine.
> - Within the first 3 seconds, show the core verb (what the player physically does) and why it's hard.
> - Keep text minimal and classy. Use one or two short captions at most, in the game's own lettering. End card: the game title plus **howthebayworks.com**.
> - Sound: use the game's own sound design. If you add music, it must be classic, warm and grounded in SF history (brass, trad jazz, ragtime, period orchestral). The client dislikes modern, generic or "cheap promo" music, so no EDM or stock corporate tracks.
> - Show the real Bay Area landmarks your game already contains.
> 
> ## Compute
> ⟦edit: private GPU render box, SSH and locking instructions removed. In short, record captures on a machine with a real GPU and check proof frames before any full render.⟧
> 
> ## Done
> Finish with TRAILER_READY.md written and a short summary as your final message.

---

## Turn 5: V2.1 playtest fixes (Dec 22)
> STEER 05: V2.1 PLAYTEST FIXES. The client played V2 and likes it: "much better this round, the graphics look good now." Do NOT start new world or scenery work. This is a focused usability pass on four issues, then re-verify and ship. Keep every existing test green.
> 
> ## 1. Rename "Telegraph" to "Engine" (plain language everywhere)
> Normal people don't know what a telegraph is.
> - Everywhere the player sees it (HUD labels, key legend, onboarding plaques, mentor lines, chart footers, the helm card, READY/play guide), call it **Engine** or **Speed**. Key legend: "↑↓ Engine speed".
> - Settings read as plain speeds, not jargon. Show the brass dial with friendly labels plus a nautical subtitle, e.g. "Full ahead" / "Half ahead" / "Slow ahead" / "Stop" / "Slow astern (reverse)". Next to the dial, show the actual result in knots ("ordered: Half ahead → 8 kn").
> - You may keep the brass telegraph PROP in 3D and the bell ring. One optional tooltip line: "On real ships this brass dial is called the engine telegraph."
> - First-time plaque: "↑ / ↓ : engine speed. The ship takes a while to speed up or slow down."
> 
> ## 2. Tug controls in the turning basin: rebuild for reliable fine control
> Bug: clicking a running tug to adjust its 0–100% effort resets the effort to an unpredictable value. Fine adjustment is impossible.
> - Replace click-to-set with a stable control per tug: a vertical slider/lever (or ± step buttons) in a fixed HUD panel for each tug (BOW tug, STERN tug), showing Push ⇄ Pull and an exact % readout. Clicking a tug in the 3D view only SELECTS it (highlight); it never changes power.
> - Changes are relative and predictable: each step is ±10%, with shift-step ±25% and drag for continuous. A click never jumps to an absolute value. There's a clear 0% "Let go" button per tug.
> - Keyboard path (the rest of the game is keyboard). In the basin: **1 / 2 select bow / stern tug; ↑ / ↓ adjust the selected tug's power in 10% steps; ← / → switch it between Push and Pull; Space = both tugs stop; Enter or L = let go when alongside.** Mouse controls stay as an equal alternative. Put all of these in the on-screen key legend for this level. (The client's standing rule: arrow keys by default, every shortcut on screen.)
> - Wheel and engine still work in the basin. If you need ↑↓/←→ for tugs, use a clear mode switch (Tab or T = "Tug control" vs "Ship control") with a big visible mode indicator, and default to tug mode only once the tugs are made fast. Pick whichever scheme tests best, document it, and make it obvious.
> - Add tests: repeated clicks on a running tug never change its power; ±step changes are exact; keyboard-only completion of the basin earns 3 stars.
> 
> ## 3. Make the switch to tugs obvious, and redirect wrong input
> The client first tried the arrow keys on the tugs and didn't realise the controls had changed.
> - When the tugs make fast, pause briefly (or slow time) with a clear 1–2 sentence card: "The tugs are fast. Steer her with the tugs now: [the controls]." Show an animated arrow or highlight on the tug panel and the tugs.
> - If the player presses an input that does nothing useful in the current mode (e.g. ←/→ when the rudder has no steerage at low speed, or ship keys while in tug mode), show a friendly redirect toast within 0.3 s, e.g. "At this speed the rudder won't turn her. Use the tugs: 1/2 to pick a tug, ↑↓ for power." Rate-limit it (no more than once every 4 s) and stop after the player has used the tugs successfully.
> - Test: pressing ←/→ in the basin with tugs fast produces the redirect toast.
> 
> ## 4. Teach "red right returning" in the 3D view, at the buoys
> The client wants it explicit in the 3D world, not only in pre-lesson text or on the chart.
> - In Voyage 1, as the first buoy pair comes into view, place in-world labels anchored to the buoys themselves (period-styled callout tags or floating brass labels that track the buoys): on the green "KEEP GREEN ON YOUR LEFT ⬅", on the red "KEEP RED ON YOUR RIGHT ➡", plus a centre banner: "Red Right Returning: coming in from sea, keep red buoys on your right." Optionally a faint dotted "go between" gate line on the water between the pair.
> - Keep the labels until the ship passes that pair, then fade them. On the next one or two pairs show smaller reminder tags (just "⬅ green" / "red ➡"), then none.
> - Outbound voyages (fog run) get a one-time in-world reminder at the first pair: "Heading out to sea, it flips: red on your LEFT."
> - If the player is heading for the wrong side of a buoy, the buoy's tag pulses with a warning ("Wrong side! Keep red on your right") before scoring happens.
> - These labels must be readable in the bridge view at 1280×720 and must not hide the bow staff. Respect the Low quality preset.
> 
> ## Process
> - ⟦edit: cost-tracking script and spend limit for this pass removed⟧ No new scenery.
> - Write progress/NN-*.md notes with screenshots for each item: the engine label, the tug panel, the redirect toast, and the buoy labels in 3D.
> - Then: full test suite, a browser playthrough on WebGPU and WebGL2 (fresh logbook, all 5 voyages), a rebuilt release, and an updated READY.md (V2.1 section) and play guide/helm card. Stop when done.

---

## Turn 6: make it work on phones (Dec 23)
This brief was shared by all six games in the series. It produced V2.2, the build in this repository: the same desktop game plus a separate touch mode of five short watches.

> You are resuming your own game project. Gameplay and trailer work are done or paused. This is the next job: **make this game genuinely fun on a phone.**
> 
> ## Who it's for
> Very casual players who tap a link on X or howthebayworks.com from their phone and try the game for ~2 minutes. No keyboard, one or two thumbs, often one-handed, often in portrait. Jared tested on a Pixel: graphics render fine, but the controls are unusable because everything is keyboard-driven.
> 
> ## The core principle (most important)
> **Adapt the gameplay to the phone; don't paste a virtual keyboard on top of desktop gameplay.** For every scene/level, ask: "what does this moment become when the input is a thumb?" It is fine — encouraged — to make a touch mode with simpler or different mechanics, fewer simultaneous controls, auto-assists (auto-steer, auto-align, snap, slow-mo, generous tolerances), a shorter first session, or a subset of levels/modes. A mobile player who has fun in 2 minutes beats a faithful port nobody can control. If a mode can't be made fun on touch, hide it on mobile and say so in a friendly way ("Advanced mode is desktop-only").
> 
> ## Orientation
> **Support portrait whenever the gameplay makes it feasible** (Jared's call: portrait is what drive-by users hold). Reframe the camera / FOV / HUD for a tall screen rather than letterboxing. Use landscape only where portrait truly can't work, and then show a clean "rotate your phone" prompt. If you support both, both must be polished. Decide this per scene and record why.
> 
> ## Series-wide conventions (keep the six games consistent)
> - Touch mode activates on `matchMedia('(pointer: coarse)')` / first touch event, NOT user-agent sniffing. `?touch=1` forces it on desktop, `?touch=0` forces it off.
> - **Desktop must be unchanged.** Keyboard/mouse play, existing tests and desktop look are not regressed.
> - Thumb-zone layout: primary controls bottom-left / bottom-right, ≥ 48 CSS px targets, clear of the home-indicator; respect `env(safe-area-inset-*)`.
> - Control vocabulary to reuse: virtual stick, vertical/horizontal slider or lever, hold-to-act button, tap, swipe/flick, drag-to-move, pinch to zoom, two-finger drag to orbit. Prefer direct manipulation (touch the thing) over abstract buttons.
> - On touch, **never show keyboard prompts** ("press Space", "WASD") — every tutorial/coach line must have a touch wording. Grep for key names in UI strings.
> - Kill browser gestures inside the canvas: `touch-action: none`, no pull-to-refresh, no double-tap zoom, no text selection / long-press callout; lock page scroll while playing.
> - Audio unlocks on first tap. Optional light haptics via `navigator.vibrate` (Android) for clunks/collisions.
> - Offer a fullscreen button where supported (Android); iOS Safari has no fullscreen for canvas, so design for the visible viewport (`100dvh`, handle the URL bar resizing).
> - Performance on phones: cap devicePixelRatio (≤ 2, lower if needed), a mobile quality tier (shadows/particles/draw distance), keep GPU memory modest — **iPhone Safari silently reloads the tab when WebGL memory is too high**. Handle `webglcontextlost` gracefully. First interaction within ~10 s on a phone connection; show a loading progress bar.
> - Pause on `visibilitychange`; resize/orientation changes must not break the camera or HUD.
> 
> ## Testing loop (tight, local, free)
> Use Playwright device emulation (browsers already installed; use your project's existing browser wrapper, e.g. scripts/one-browser.sh, and `nice` — the host is shared). Minimum matrix:
> - **Pixel 7** (Chromium) portrait + landscape
> - **iPhone 15** (WebKit engine — this is our iOS Safari proxy; treat WebKit failures as real bugs) portrait + landscape
> - one small phone (iPhone SE / 375×667) portrait
> Use real touch input (`hasTouch`, `page.touchscreen`, CDP touch for multi-touch/drags), not mouse clicks. Write a scripted **touch-only playthrough** of the first-session experience (title → tutorial → first level/shift → completion screen) and run it on every device. Check: no console errors, all controls reachable and ≥ 48 px, nothing under notches/home bar, no keyboard prompts visible, frame time reasonable with the mobile tier.
> Emulation can't measure real phone GPU speed or feel — note anything you suspect needs a real-device check in MOBILE_READY.md. Jared's AI assistant will run real-device spot checks (Jared's Pixel + an iPhone) after you deliver.
> ⟦edit: pointer to our private GPU machines removed⟧
> 
> ## Steps
> 1. **MOBILE_PLAN.md first (short):** per scene/level — orientation, the touch control scheme, and what gameplay changes for mobile (and what is hidden on mobile). Then build it.
> 2. Implement the touch mode + mobile quality tier.
> 3. Run the device matrix; iterate until the touch-only playthrough is clean on all devices and desktop tests still pass.
> 4. Package the release build the same way as your last release (same folder/zip conventions), as the next version.
> 
> ## Deliverables
> - `MOBILE_READY.md` in the project root: orientation decisions, control scheme per scene, gameplay changes, devices tested + results, known issues / needs-real-device notes, path of the release build.
> - `work/mobile/sheet-<device>-<orientation>.jpg` contact sheets from the touch playthroughs.
> - `work/mobile/touch-demo.mp4` — ~20–30 s capture of touch play in portrait (or landscape if that's the decision) with visible touch indicators.
> - Do not remote-publish or touch domains; do not re-render the trailer. Jared's AI assistant reviews and publishes.
> 
> ## Game-specific starting ideas from Jared's AI assistant (you know your game better — override freely)
> - **Cargo Ship Captain:** throttle lever left, rudder wheel/slider right, tugs/radio as a compact button bar; consider an assisted helm on touch.
> 
> ⟦edit: starting ideas for the other five games in the series removed⟧
