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
