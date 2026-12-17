# Calm Hands: bug-fix report and extended audit (0.99.196 + 0.99.197)

## Part 1: the five confirmed bugs (shipped in 0.99.196)

| # | Sev. | File:line | What the player saw | Fix | Verified by |
|---|---|---|---|---|---|
| 1 | Minor | `src/js/zz-why.js:622` | Ferry North said "your first flight into the United States" after flights to San Juan or St. Thomas | Check uses `ZONE(AP[k].c)==='US'`; AB1 still excluded | Text test: none → original line; TJSJ / TIST / KFLL → "It isn't your first time…"; AB1 only → original line |
| 2 | Minor | `zz-why.js:674-681` (Dez's r4d1 text, `feat-r4.js:105`) | "sunglasses in the cessna" even if Chapter 2 was flown in a DA40 or G36 | `earlyAcWord('CR2')` → cessna / diamond / bonanza, applied through `TEXT_FIX` | Text test for C172, C152, DA40 and G36 |
| 3 | Minor | `zz-why.js:674-683` (Ch. 5 prologue, `078-core.js:20`) | "a Cessna with a cracked seat" for every player | Name the Chapter 1 aircraft; the cutscene wrapper maps it before the line types out | Text test for all four aircraft |
| 4 | Minor | same (Ch. 16 prologue, `078-core.js:56,76`) | "a taped box in a Cessna" in both versions | Same mapping | On-screen cutscene test: with Mari, without Mari, DA40, G36, C172 |
| 5 | Minor | `zz-why.js:624, 664-671` | Mari quoted the oldest *surviving* logbook entry as your first flight | `st.firstFlight` recorded on the first flight (`AFTER_RESULT`). Old saves are migrated: if no flight has dropped off the logbook, use the oldest entry; otherwise `{lost:true}` and Mari says "one of your early logbook pages" | New career records the real first flight; 320-flight career with save/reload; trimmed and untrimmed old saves |

Also fixed while doing #2–#4 (same problem): Castillo's Chapter 17 line "Remember that Cessna with the cracked seat?" (`feat-next.js:30`) and Mari's text "the Cessna still has your seat set" (`feat-r4.js:116`).

`game-flow.js` was not changed: all the logic is in `zz-why.js`, which loads last, so nothing overrides it.

## Part 2: new bugs found in the extended hunt (0.99.197)

| # | Sev. | File:line | What the player saw | Fix | Verified by |
|---|---|---|---|---|---|
| 6 | Major | `src/js/zz-why.js:682-689` | Every "click again to confirm" button could be confirmed with a double-click: a double-click bought a $75,000 property or started New Game+ immediately | Window capture listener: a click on an armed button within 450 ms of the previous one is ignored. Applies to every confirm in the game | Real mouse test: click = asks; double-click = nothing happens; click, wait, click = done (property, safehouse, New Game+) |
| 7 | Minor | `zz-why.js:686-688` | Buying a safehouse ($25,000) happened on one click, unlike every other purchase | Same "Buy it? Click again" confirm | Same test |
| 8 | Minor | `src/js/feat-world.js:446` | Mari texted "First time into X? Some of those approaches look easier on the chart" for every new airport (10 times in 2 weeks in a test career, including San Juan Intl) | Only for land strips under 4,000 ft, at most once every 4 days | Long-career bot runs; tests pass |
| 9 | Minor | `zz-why.js:691-693` | Dez's "you left your sunglasses in the plane again. third pair" could arrive on day 1 | In the first week the text drops "again. third pair" | Text test: day 1 / day 3 short version; day 12 full joke; aircraft name still correct |

Test changes: `tests/run.js:36,70` now confirm with a deliberate second click, because a double-click no longer confirms (that's #6).

## Checked and found working as intended (no change)
- **Generated jobs (1,646 jobs, every airport, 3 career stages):** seats, payload, range, runway length at both ends, water airports, rating requirements and pay all fit the aircraft.
  - "Checkout" jobs for planes you aren't rated on are flown with an instructor on board, which is realistic training.
  - The 5 "departs in the past" jobs are fixed-time side stories that roll to the next day.
- **Fuel price check (`008-core.js:19`):** only mainland US gets cheaper fuel. San Juan and St. Thomas pay island prices in real life too. This is about prices, not customs.
- **Demo:** has no Starling chapters and no buttons into cut content. Shows "Free demo complete" after Chapter 4 (fixed in 0.99.195).
- **Starling story:** VJ1–VJ8 all start, play and complete. VJ8 unlocks Starling trips in the CJ4.
- **Character messages:** three long career runs (≈300 actions each) had no duplicate texts and no texts from characters who had left. Story-timed texts arrived after their chapters.

## Test results (all actually run)
- `tools/build.sh` and `tools/make-demo.js`: build fine
- `tests/run.js`: ALL PASSED
- `tests/invariants.js`: OK
- `tests/saves.js`: PASS
- `tests/screens.js`: PASS (1280×720, 1366×768, 1920×1080)
- `tests/snapshot.js`: 0 differences
- `tests/release.js`: full playthroughs, all five endings (kingpin, witness, ghost, walk, home)
- Starling VJ1–VJ8 playthrough; demo end check; all targeted tests listed above

## Not run
- Inside Microsoft Flight Simulator itself (the sim link). Everything above runs in a browser with flights auto-completed.

## Known issues deliberately not fixed
- None confirmed.
