# 🎮 Aquaveo Picker

A gamified random-selection tool with twenty-five game modes — race cars, battle bots, light cycles, Plinko balls, wall climbers, a battleship grid, a spinning wheel, a kung-fu brawl, a retro Space Invaders assault (as the invaders or the defenders), a one-on-one Street Duel, an alien abduction, a hand of poker, a claw machine, a mallet hunting moles, a slingshot flattening a tower, a line of trick-or-treaters on a lit porch, a pie eating contest, a turkey escape, a corn maze, a snowball fight between two forts, penguins curling for the button, a present unwrapped layer by layer on Christmas morning, Santa's sleigh picking a chimney, or icicles melting over a lodge porch — all sharing the same participant list.

## Game Modes

Pick a mode from the dropdown at the top of the page (use the 🎲 button next to it to jump to a random mode):

- **🏁 Racing** — Vehicle race across the canvas with 11 sub-modes (cars, boats, planes, balloons, rockets, ducks, snails, turtles, cats, dogs, mixed)
- **⚔️ Battle Bots** — Combat-arena elimination with weapons, hazards, takedowns, and instant replays. Last bot standing wins.
- **🏍️ Light Cycles** — Tron-inspired light-cycle elimination with AI personalities and power-ups. Last cycle standing wins.
- **🎯 Plinko** — Plinko ball drop with elemental effects on winners (fire, ice, green, lightning)
- **🧗 Wall Climber** — Vertical wall-climbing race with 10 sub-modes (cars, boats, planes, balloons, rockets, ducks, snails, cats, dogs, mixed)
- **🚢 Battleship** — Each participant gets a ship on an auto-sized grid; rapid-fire cannon, broadside, and depth-charge shots hunt and target ships until the first one is sunk (configurable ship sizes and visibility). Last ship afloat wins.
- **🎡 Wheel** — Classic spin-the-wheel picker; each spin selects and removes a name, with a running leaderboard and selectable tick sounds
- **🥋 Kung Fu** — Fighters brawl on a platform, throwing punches, kicks, flying kicks, and chi blasts to knock opponents off the edge, with instant replays and an optional shrinking sudden-death platform. Last fighter standing wins.
- **👾 Space Invaders** — Participants are the alien formation; an auto-cannon locks on with a target-lock drumroll and picks one off per wave. Features synth arcade sound, an accelerating march that continues across the whole session, and random theatrical powers/protections (shield, blink, rapid-fire, cloak) that never bias the fair pick. Last invader standing wins.
- **🛡️ Space Defenders** — The same engine flipped: participants are the defender cannons along the bottom while a descending alien horde bombs one base per wave. Last defender standing wins.
- **🥊 Street Duel** — Two participants are drawn at random each round for a Street Fighter-style 1v1 while everyone else watches from the crowd; the KO'd fighter is the pick. Each duelist is assigned a character from an 11-strong roster of original archetypes (Yogi, Sumo, Beast, Grappler, Boxer, General, Claw, Lightning, Commando, Kunoichi, Luchadora), each with a signature super unleashed from a fill-up meter — fireballs, flurries, piledrivers, spiral drills, kunai volleys, and more. Rounds cycle through 16 animated stages (city, jungle, space station, desert, dojo, harbor, night market, casino, wrestling arena, volcano, frozen peak, beach, waterfall, train roof, rainy alley, graveyard), each with its own 8-bit chiptune. KOs get an instant replay, and the final leaderboard ranks everyone by total damage inflicted across the session. A **Roster** setting swaps the whole cast for a Star Wars one (Luke, Vader, Yoda, Obi-Wan, Maul, Emperor, Boba Fett, Han Solo, Chewbacca, Leia, a Stormtrooper) with lightsabers, blasters, and Force powers — the fight mechanics are identical, so only the presentation changes. A **Graphics** setting switches between the default vector art and a hand-authored lo-fi pixel-sprite look.
- **🛸 Alien Abduction** — Everyone scatters across the landing site while a saucer prowls overhead with its beam dark, strafing side to side a few times before switching the tractor beam on at a random moment and starting the hunt. Whoever gets pulled into the ship wins; a hard enough gust of wind can shove someone out of the beam and drop them back to safety. **10 locations** — a moonlit pasture, cornfield, desert flats, deep woods, lake shore, frozen tundra, quiet suburb, pumpkin patch, red canyon or drive-in theater — and **7 kinds of weather** — dead calm, wind, rain, thunderstorm with lightning, snowfall, fog or a meteor shower — are drawn fresh each round (or pinned to a favourite in settings), with a title card naming them as the saucer arrives. Only the windy weathers blow abductees out of the beam, so the forecast changes how the round plays, not just how it looks. When only one participant is left un-abducted, the saucer comes for them — and one of two endings plays, drawn at random (or pinned in settings): they are **revealed as an alien** who was in disguise the whole time, or they are taken aboard and whatever they do up there brings the ship down in flames, every participant it ever collected floating back to the field under a parachute while the **hero** drifts down beneath a gold canopy. 11 abductee sub-modes — the default **farm animals** deals each participant a random cow, horse, sheep, pig or chicken, plus single-species options (humans, cows, horses, chickens, sheep, pigs, cats, dogs, robots) and an all-in **mixed** — and synth sound: a wavering tractor-beam hum, capture and escape stings, wind gusts, and an eerie night-sky soundtrack, each toggleable
- **🃏 Poker Night** (seats up to 23 — see below) — Everyone is dealt two hole cards at an oval table and a shared board runs out flop, turn and river; whoever holds the **weakest** hand at showdown busts out, and the last player never busted is champion. Seat tiles show each player's live hand as the board develops, with an **AT RISK** marker that moves between players — someone doomed on the turn can be rescued by the river. Ties for worst (common enough that they fire on roughly a third of hands at a full table) go to a **sudden-death draw** where the lowest card busts; when one decides a hand, the result dialog shows the drawn card and how many players were tied. A collapsible **hand-ranking chart** sits below the table (shown by default) listing all ten hands strongest to weakest with example cards. The final leaderboard ranks everyone by **pots won** (holding the best hand at a showdown), so it reads the same whichever rule is active. A **pick** setting flips the whole rule: leave it on *worst hand busts out*, or switch to *best hand takes the pot*, where the strongest hand is the pick and the first pot won places first — the markers, wording, tie-break direction and standings order all follow. This is the only mode whose pick is fair by construction: an honest shuffle distributes the weakest and strongest hand uniformly alike, so nothing needs to compensate for seating.
- **🕹 The Claw** — The participants are little three-eyed alien toys in an arcade claw machine. Each drop, the claw sweeps the tank a few times before committing, descends on one toy while the others raise their arms in reverence ("OOOOOOH…"), clamps, carries it to the prize chute and drops it out — that toy is the pick. The claw's target is drawn uniformly *before* it starts moving and the whole hunt is choreography, so where a toy sits in the tank has no bearing on whether it gets taken. Speed and sound settings, with a synth cabinet: coin drop, gantry motor, the reverent "oooooh" swell, prong clamp, chute rattle, and an arcade jingle.

- **🔨 Whac-a-Mole** — The participants are moles in a cabinet full of holes. Each round they bob up and down while a mallet hunts across the board and fakes a couple of swings at empty holes, then commits and slams one. That mole is **knocked out** — this is an elimination mode, so the first mole whacked finishes last and the one the mallet never comes for is the champion. The victim is drawn uniformly *before* the first frame and the hunt is pure choreography, so where a mole sits in the grid has no bearing on whether it gets hit; the fake swings are drawn from a bag that excludes the real target, so they can never hint at it either. Speed, decoy density and sound settings, with a synth cabinet: pops, whiffs, the bonk, and an arcade jingle.

- **🐦 Angry Birds** — A slingshot on the left, a wooden tower on the right, and a sub-mode setting that decides who the participants are. In **Pigs**, they perch in the tower: one bird is launched per round, the structure comes down under real rigid-body physics (matter.js), and the chosen pig pops — an elimination, so the last pig still perched is champion. In **Birds**, they are the flock: every remaining bird shoots in turn at a tower of scenery pigs, a scoreboard ranks the volley, and the best shot is that round's pick, placing first. The result is drawn uniformly before anything moves and the launch is solved to produce it, so the physics is there to look convincing and is never consulted about who was picked. Because the two sub-modes rank opposite ways, this mode renders its own final standings with the sort the current sub-mode needs.

- **🎃 Trick-or-Treat** — The participants are trick-or-treaters lined up in costume on a lit porch, each holding an open bag. A hand reaches out of the doorway, glides over a couple of bags and dips toward them as if deciding, then commits and drops a candy into exactly one — and whoever's bag it lands in is the pick, placing first. The bag is drawn uniformly *before* the hand leaves the doorway and the feints are chosen from everyone else, so where someone stands in the line (or which costume they drew) has no bearing on who gets treated. Seven costumes — ghost, vampire, witch, pumpkin, skeleton, cat and mummy — are assigned round-robin for variety, and a setting wears each participant's own photo as the face under the costume. Pacing and sound settings, with a synth doorstep: the doorbell, a chorused "trick or treat!", the candy landing in paper, a delighted cheer, and a minor-key vamp.

- **🥧 Pie Eating Contest** — The participants sit at long checkered tables in a harvest-fair hall, each behind a pumpkin pie. After a 3-2-1 countdown everyone dives in: pies shrink, crumbs fly, and now and then someone turns green and dizzy from too much pie while the rest pull ahead. The first clean plate is the pick, placing first. The winner is drawn uniformly *before* the countdown and every eater's progress curve is then written to produce it, so where someone sits has no bearing on the result; the eventual winner is deliberately behind a front-runner at the turn, who then gets sick and is overtaken. Pacing, photo and sound settings, with a synth fair: countdown beeps, munching, the bell, a cheer, and a fiddle vamp.

- **🦃 Turkey Escape** — The participants are turkeys loose in a farmyard of hay bales and pumpkins. The gate opens, a farmer runs in with a net and the flock scatters; he closes on a turkey, dives, misses and faceplants, does it again, then runs one down and nets it. That turkey is **caught** — this is an elimination mode, so the first one caught finishes last and the last turkey free is the pardoned champion. The caught turkey is drawn uniformly *before* the gate opens; the chase is a fixed-step steering simulation in which only that turkey can be caught, and the farmer speeds up until he does, so where a turkey happens to be standing never decides anything. Pacing, photo and sound settings, with a synth farmyard: the gate, gobbles, the whoosh and thud of a missed dive, and a banjo vamp.

- **🌽 Corn Maze** — The participants are dropped into a corn maze that is generated fresh every round, with one exit onto a pumpkin patch. The maze is sized to the field — 13×9 for a big group, 9×7 from 18 runners down, 7×5 for the last six — so it starts simple and gets simpler as people get out, and a round lasts 5–10 seconds. They all walk at the same pace, taking wrong turns into dead ends and doubling back, until one finds the way out — and the first one out is the pick, placing first. The pick is drawn uniformly *before* the maze is generated and every route is then written to produce it: nobody walks faster or slower, the others simply lose time to more wrong turns, so a start close to the exit is no advantage. Pacing, photo and sound settings, with a synth field: rustling corn, a puzzled blip, the horn, a cheer, and a plucked vamp.

- **☃️ Snowball Fight** — The participants are kids in winter coats, split between two snow forts facing each other across a pine-lined park (up to 15 a side, and a fight with a single kid still plays). After a 3-2-1-THROW! countdown snowballs fly back and forth in salvos, several kids throwing at once from both forts (two at a time in a small fight, up to six with a full park): some are ducked, some burst on the fort walls or the snowbank, some sail overhead, and the last one lands square on a kid and buries them. That kid is **out** — this is an elimination mode, so the first kid hit finishes last and the last one standing is the champion. The kid who gets hit is drawn uniformly *before* the countdown and the volley is a script written to end on that kid, so which fort a kid stands in, or which rank, decides nothing; every miss is a throw at someone on the other team, and with three or more kids the chosen one is also seen ducking a ball earlier in the fight. Each kid wears their name on a badge on their coat. Pacing, photo and sound settings (the photo option uses each participant's picture as the kid's face), with a synth park: countdown beeps, whooshes, splats, a heavy thump for the hit, and a sleigh-bell vamp.

- **🥌 Penguin Curling** — The participants are penguins queued at one end of a curling sheet, each wearing a name label. They take turns sliding up the ice toward a button painted in the house at the far end, to the sound of sweeping brushes and the odd bonk when one nudges another. The queue empties from the front column back, and slides are laid out so penguins steer clear of each other and of anyone still waiting; only the staged nudges touch. Once the last has settled, a ring is measured out from the button to the nearest penguin and a gold ring marks that penguin — the one closest to the button is the pick, placing first. The pick is drawn uniformly *before* the first throw and the whole end is then scripted backwards from it rather than simulated: every slide and resting spot is written so the pick finishes closest by a clear margin, and the throwing order (front column first, shuffled inside each column) is set without reading the draw, so where a penguin queues or when it throws has no bearing on the result. The one exception is a two-penguin end, where the pick always throws second so it cannot lead early; that changes when it throws, never who is picked. One of three stories plays out, each keeping the pick off the lead until late: the pick throws in the **last wave** and lands on the button; the pick is **bumped in**, left short until a later penguin slides into it and nudges it onto the button; or the pick sits just off the button until a **takeout**, where a hammer knocks the leader away. Other penguins pick up scripted bumps for colour. Pacing (slow, normal, fast), photo and sound settings (effects and music toggled separately), with a synth rink: the ice hiss of each throw, brush strokes, the bonk, a rising ping as the ring is measured, bells for the winner, and a music-box waltz.

- **🎄 Present Unwrap** — The participants are gift tags hung on garlands across a living room on Christmas morning, above one big present on the rug. After a 3-2-1-UNWRAP! countdown the present shakes and a layer of wrapping paper is torn off; with every layer a batch of tags flutters off the garland ("not you… not you…") and the ones still hanging glow a little brighter. With two or more tags the last tear is always a head-to-head between two of them, then the lid pops, and the one tag left flies out of the box — that tag is the pick, placing first. The pick is drawn uniformly *before* the countdown and the tags that survive each layer are then planned around it, so where a tag hangs has no bearing on the result. The present has one layer for one or two tags, two for 3–5, three for 6–12 and four for 13 or more. Pacing, sound, music and photo settings, with synth paper rips, a rising chime per layer, a lid pop and a fanfare.

- **🎁 Santa's Chimney Drop** — The participants are snow-roofed houses along a moonlit street (up to three terraces of ten), each with its owner's photo or initials in the window and a name plate. Santa's sleigh swoops in, hovers over a house and lowers a present on a ribbon while the windows nearby light up in hope — then, with a "ho ho", reels it back in and flies off to try another. After a few teases (none with a single house, one with two, two with three, two or three with more) the ribbon lets go, the present drops down the chimney, and that house lights up — it is the pick, placing first. The house is drawn uniformly *before* the sleigh appears and the whole flight is then scripted around it, so where a house stands has no bearing on the result. Pacing, sound, music and photo settings, with synth sleigh bells, a whoosh per pass, the "ho ho", and a thud and chime on delivery.

- **🧊 Icicle Drop** — The participants are bundled-up figures under the eaves of a log lodge (up to three tiers of ten), with a fringe of icicles hanging along each eave. After a 3-2-1 countdown the sun comes out, everything starts to melt, and everyone runs back and forth beneath the icicles, each on their own beat and at their own pace: drips quicken, the icicles rock harder, and every so often the one over some runner cracks with a creak and hangs on while they duck (up to four cracks a round, and the gaps between them shrink). Then one lets go and buries the runner passing below in a puff of snow — that figure is out, and the last one never iced is the champion. Who gets iced is drawn uniformly *before* the countdown; the runs and cracks are scripted around it so the drawn runner is under the icicle as it lands with nobody else beside them, and where a figure starts or how fast they run has no bearing on the result. Pacing, sound, music and photo settings, with synth drips, cracks and creaks, a shatter and a thump.

All modes share the same participant list and saved groups. Modes with a 🎛 Settings button (Racing, Wall Climber, Battleship, Wheel, Kung Fu, Space Invaders, Space Defenders, Street Duel, Alien Abduction, Poker Night, The Claw, Whac-a-Mole, Angry Birds, Trick-or-Treat, Pie Eating Contest, Turkey Escape, Corn Maze, Snowball Fight, Penguin Curling, Present Unwrap, Santa's Chimney Drop, Icicle Drop) expose extra per-mode options in the ☰ header menu, which also holds the participant manager and a global sound mute. Switching modes mid-race prompts a confirmation and resets the current race.

## Christmas Mode

Turn it on from the **🎄 Christmas** item in the ☰ header menu; the choice is remembered between visits. It changes appearance only: no pick, timing or result ever reads it, so it has no effect on who wins. Everywhere in the app it adds falling snow, a green header with a string of twinkling lights, a 🎄 in the title, red-and-green winner cards with festive confetti, and red-and-green borders on the settings, participant and standings dialogs (snow and lights stop under reduced-motion). Every mode except Trick-or-Treat also gets touches on the canvas itself:

- **🏁 Racing** — Santa hats on the racers, snow along the track edges
- **🎯 Plinko** — pegs become coloured baubles, balls wear hats
- **🧗 Wall Climber** — Santa hats on the climbers and snowfall over the wall
- **🎡 Wheel** — red, green, cream and gold segments
- **⚔️ Battle Bots** — hats on the bots and snowfall over the arena
- **🕹 The Claw** — snow on the cabinet roof, a string of lights over the tank, hats on the toys
- **🔨 Whac-a-Mole** — a snow-dusted lawn and hats on the moles
- **🥧 Pie Eating Contest** — a light string either side of the banner title and hats on the eaters
- **❄️ Snowball Fight** — Santa hats in place of the kids' bobble hats, baubles on the pines, and a string of lights between the forts' flagpoles
- **🥌 Penguin Curling** — a Santa hat on each penguin and lights along the far snowbank
- **🎄 Present Unwrap** — baubles hanging from the garlands between the tags (where the tags leave room)
- **🛷 Santa's Chimney Drop** — lights along every house's roof; the chosen house swaps to its own delivery lights and glow
- **🧊 Icicle Drop** — Santa hats in place of the bobble hats (also on a buried figure's mound) and lights under each eave
- **🏍️ Light Cycles** — every trail is a string of twinkling bulbs, and a crash scatters snowflakes
- **🚢 Battleship** — bulbs from bow to stern on ships that are shown (never on hidden ones), snowflake misses and red-bauble hits
- **🥋 Kung Fu** — hats on the fighters, bulbs round the pillar and snowfall over the arena
- **👾 Space Invaders / 🛡️ Space Defenders** — hats on every participant, candy-cane shots and snow on the bunkers
- **🥊 Street Duel** — hats on both fighters (vector and pixel graphics), lights across the stage, snow along the ground and snowfall
- **🛸 Alien Abduction** — hats on the abductees, snowflakes rising in the beam and Christmas colours on the saucer's rim lights
- **🃏 Poker Night** — hats on the players, bulbs round the table rail, red hole-card backs and green community-card backs
- **🐦 Angry Birds** — hats on the birds and pigs, snow on the blocks and the ground, a bauble on each beam
- **🦃 Turkey Escape** — hats on the turkeys, snow on the fence rails and lights along the barn roof
- **🌽 Corn Maze** — snow along every corn row, hats on the runners and lights over the exit

## Screenshots

### Racing Game
![Racing Game](screenshots/racing.png)

### Winner Announcement
![Winner Announcement](screenshots/winner.png)

### Final Standings
![Final Standings](screenshots/standings.png)

## About

Aquaveo Picker is a web application that gamifies random selection. Instead of simply picking names from a list, participants compete in one of several animated game modes where the winner of each round is eliminated (or, in survival modes, the last one standing wins). This continues until all participants have been ranked, creating an engaging and fun way to determine winners or process selections.

## Features

- **Racing Modes**: Toggle between car, boat, plane, hot air balloon, rocket, duck, snail, turtle, cat, and dog modes
   - **Car Mode**: Classic Mario Kart-style racing with detailed car models
   - **Boat Mode**: Nautical racing with sailboats complete with sails and bow waves
   - **Plane Mode**: Aerial racing with airplanes featuring wings and contrails
   - **Balloon Mode**: Hot air balloons with baskets and rope rigging
   - **Rocket Mode**: Sleek rockets with fins, nose cone, and flame exhaust
   - **Duck Mode**: Cute ducks with beaks and wings
   - **Snail Mode**: Snails with shells and antennae
   - **Turtle Mode**: Turtles with shells and legs
   - **Cat Mode**: Cats with ears and tails
   - **Dog Mode**: Dogs with ears and wagging tails
   - **Mixed Mode**: A randomized mix of all racer types in a single race
   - Easy one-click toggle in the mode selector to switch between all modes
- **Interactive Racing Track**: Canvas-based 2D overhead view with racers moving to the finish line
- **Dynamic Speed Mechanics**: Each racer experiences 2-4 random speed changes throughout the race (200-400 px/s) for unpredictable outcomes
- **Visual Effects**: 
  - Smoke particles emit when racers slow down significantly
  - Blue NOS-style flame particles when racers accelerate
  - Spinning effects during deceleration for realism
- **Persistent Track Layout**: All participants keep their lane visible throughout the tournament, even after elimination
- **Win Tracking**: Displays participant rankings (1st, 2nd, 3rd, etc.) on the track
- **Final Standings Dialog**: Shows all participants ranked by finish order when the tournament completes
- **Group Saving**: Save multiple participant lists to use later
  - Save current participant list with a custom name
  - View and manage saved groups
  - Load any saved group to quickly switch participant lists
  - Delete groups no longer needed
  - All groups persist with localStorage
- **Local Storage**: Participant list and groups are automatically saved and persist across sessions
- **Responsive Design**: Works on different screen sizes with a sidebar participant manager

## How to Use

### Switching Racing Modes

- Use the **Racing mode** selector to choose between cars, boats, planes, balloons, rockets, ducks, snails, turtles, cats, dogs, or mixed
- The header emoji and racer visuals update instantly

### Running Races

1. **Add Participants**: Enter names in the sidebar and click "Add" (up to 30 participants)
2. **Start a Race**: Click "🏁 Start Race" when ready
3. **Watch the Race**: The canvas shows all participants racing to the finish line
4. **View Winner**: When someone crosses the finish line, their name appears as the winner
5. **Continue**: Click "▶ Next Race" to continue with remaining participants, or "Final Standings" when only one remains
6. **See Rankings**: View the final standings showing all participants in order

### Managing Groups

1. **Save a Group**: 
   - Build your participant list in the sidebar
   - Enter a name in the group name input field (or leave blank for auto-name)
   - Click "Save Current Group"
   
2. **Load a Group**:
   - Click "View Groups" to see all saved groups
   - Click "Load" on any group to switch to that participant list
   
3. **Delete a Group**:
   - Click "View Groups" 
   - Click "Delete" on any group to remove it
   
4. **Switch Between Groups**:
   - Groups can be switched at any time
   - When you load a group, the race state resets automatically

## Technology Stack

- **React 19** with TypeScript (strict)
- **Vite 7** for fast build and HMR
- **HTML5 Canvas** for race animations (60fps via `requestAnimationFrame`)
- **CSS3** with gradients and animations
- **localStorage** for data persistence (no backend)

## Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+ (required by Vite 7)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will start at `http://localhost:5174`

### Building

```bash
npm run build
```

## Architecture

- **App.tsx** — Owns all mode-agnostic state (participants, groups, current mode, `eliminatedIds`, `winOrder`, current winner) and the mode dropdown. The active mode is rendered with a `key` of `${gameMode}-${resetKey}`, so switching mode or resetting fully remounts the mode component.
- **components/EntryManager.tsx** — Participant list with per-entry image upload (max 30 participants, from `src/constants.ts`)
- **components/ManagementDialog.tsx** — Modal wrapping the participant manager and saved-group controls
- **components/FinalStandingsDialog.tsx** — Shared standings dialog used by all modes (reverses order for survival modes)
- **components/modes/&lt;ModeName&gt;/** — Each game is a self-contained mode under its own folder:
  - `RacingMode/` — vehicle race + 11 sub-mode toggle
  - `BattleBotsMode/` — combat arena (takedowns, replays, hazards)
  - `LightCyclesMode/` — Tron-style light cycles (AI personalities, power-ups)
  - `PlinkoMode/` — ball drop with elemental winner effects
  - `WallClimberMode/` — wall-climb race + 10 sub-mode toggle
  - `BattleshipMode/` — grid-based battleship picker (cannon/broadside/depth-charge shots, hunt+target AI, configurable ship sizes and visibility)
  - `WheelMode/` — spin-the-wheel picker with leaderboard and selectable sounds
  - `KungFuMode/` — platform brawler (moves, knock-offs, instant replay, optional shrinking platform)
  - `SpaceInvadersMode/` — retro Space Invaders family: **Space Invaders** (participants are the aliens) and **Space Defenders** (participants are the cannons) share one canvas engine, `SpaceGame`, parameterized by variant — target-lock suspense, synth sound, an escalating session-long march, and random powers
  - `DuelMode/` — Street Fighter-style 1v1 (11-character roster with signature supers, 16 chiptune-scored stages drawn from a no-repeat shuffle bag, instant replay, damage-based final standings)
  - `AlienAbductionMode/` — saucer tractor-beam hunt over a night field (wind rescues, alien-in-disguise finale, 9 abductee sub-modes)
  - `SnowballFightMode/` — two snow forts trading salvos; one scripted hit a round, last kid never hit is champion
  - `PenguinCurlingMode/` — penguins slide for the button; the end is scripted backwards from the pick, with lane-aware resting spots
  - `PresentUnwrapMode/` — gift tags shed layer by layer until one is left on the garland
  - `ChimneyDropMode/` — Santa's sleigh teases a few houses, then drops the present down one chimney
  - `IcicleDropMode/` — melting icicles crack and creak until one falls; last figure never iced is champion
- **components/modes/types.ts** — `ModeViewProps` contract every mode implements
- **components/modes/registry.ts** — `MODE_REGISTRY` wires each mode's view, optional settings panel, winner theme, label, and `survivalOrder` flag in one place
- **components/modes/themes.ts** — Per-mode `WinnerTheme` color/typography tokens
- **components/shared/** — `WinnerDialog` (themed winner card) and `SettingsModal` reused across modes
- **hooks/** — `useWinnerLifecycle` (winner-dialog expand/auto-minimize) and `useReplayRecorder` (generic ring-buffer replay for canvas modes)
- **utils/** — `colors`, `array` (shuffle), `storage` (safe localStorage helpers), `entryImages` (image-field accessors)

Each mode keeps its own persisted settings in a `*SettingsStore.ts` module (a singleton backed by `useSyncExternalStore`), rather than lifting that state into `App`.

## Future Enhancements

- Customizable race parameters
- Export results functionality
- Multiplayer network support
- Advanced car customization
