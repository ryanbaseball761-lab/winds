# Bug hunt log

Each round runs every test, the full story on all three decision paths at desktop and phone width, edge-case saves and
long random sessions, then fixes what turns up and adds a test that would have caught it.

## Round 1 (December 2026, on 0.99.76)

- **Story test had gone blind.** `tests/playthrough.js` stopped after chapter 1 on every build since 0.99.27 (landing now
  leads to "Continue the story", and later chapters wait for licenses, hours and Heat under 80), but it still reported
  success. It now continues the story, books checkrides, flies ordinary jobs and sleeps to lower Heat, and fails unless
  the story reaches an ending. All three decision paths reach an ending at desktop and phone width.
- **"undefined °C" in the flight briefing.** Weather taken from MSFS kept no temperature or pressure when the data had
  none, and a watched replay flight's made-up weather replaced the briefing's. Synced weather now falls back to the
  briefing's own values, replays never replace it, and saves that already have the gap are repaired on load.
  Test: `tests/edge.js` case "weather missing temperature".
- New tests: `tests/edge.js` (13 extreme or damaged saves, every page and hangar tab, every section opened) and
  `tests/monkey.js` (long seeded random sessions clicking anything on screen). The visual audit also runs the
  invariants, in-flight event, story-flight and server tests, three soak seeds and the monkey.

## Round 2 (Dec 13)
- **Watch mode crashed the page** (found by the random-click test, seeds 9 and 12, phone width and Spanish). "Watch this flight" switched the game to live sim mode and drew the page before the first replay sample existed, so the flight page read `S.sim.motion` of nothing and fell to the "Turbulence in the code" screen, worst when a scene or sheet was open and held the replay. Fix: watch mode builds its first sample before drawing; the flight page and the weather tally check for sim data. Test: `tests/edge.js` case "watch mode held by a scene".
- New coverage: Spanish menus in the edge test (`ES=1`), and a parallel bug-hunt workflow (`.github/workflows/hunt.yml`) with nine 3000-action random sessions at desktop, tablet and phone width, in English and Spanish.

## Round 3 (Dec 13)
- **Pilot page crash** (random-click test, 14 hits). Folding the later ratings into "N more ratings later in your career" used the rung just above the first folded one as the anchor, but that rung could itself be folded, so the page tried to put the fold inside itself. Fix: mark the spot with a placeholder first. Test: `tests/edge.js` case "pilot page, every mix of ratings" (240 mixes); edge now fails on any error the game logs.
- **Phone width** (random-click test now names what is too wide): the header ran off the right edge with Heat and Dirty cash showing (three more fit steps, and the fit only looks at the header); job cards needed 330px; rating ladder, preflight tiles and the Spanish job tabs could not shrink.
- Test changes: random-click sessions report the game's logged errors with their message, check page width, and run 8000 actions on new seeds each round; edge adds a large-text case.

## Round 4 (Dec 14)
- **Big-screen flight display showed raw headings** like "332.91448671618093°" (random-click test). Heading, speed, altitude and vertical speed are now rounded. Tests now flag any number with six or more decimals on screen.
- **Phones and zoomed screens** (360 to 400px wide, with the zoom and large-text settings): card grids (30 of them), settings, Flight Academy and Cup cards, story stats, the story card on the job board, in-flight readouts, the licence card and the header no longer push the page sideways. Edge test adds a zoomed large-text case and a 360px pass. Below 320px of layout (a small phone zoomed in) is treated as unsupported by the width check.

## Round 5 (Dec 14): nothing new found
- 12 fresh random sessions (seeds 43 to 54; widths 360 to 2560; three in Spanish), each from four starts including a new late-career one (every chapter and rating done, Heat 99, cash below zero, day 900+), plus the full audit, playthroughs, soak and edge cases on desktop and phone: no errors, no stray values, nothing pushing the page sideways, screenshots unchanged.
