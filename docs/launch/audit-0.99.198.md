# Calm Hands 0.99.198: deep bug hunt report

## Confirmed bugs (fixed)

### 1. Major: story outcomes describe a landing the player didn't make
- **File / line:** the outcome is picked by `src/js/game-flow.js:67` (`toneOf`) and `:207` (`storyOutcomeText`). The texts live in `src/js/067-core.js` (e.g. line 117) and `017-core.js`.
- **What the player saw:** after a firm landing, *"A smooth landing at Grand Cayman."* After a butter landing on a messy flight, *"A rough landing at Grand Cayman."*
- **Why it's wrong:** the good/okay/bad outcome follows the overall grade (fuel, timing, airmanship and landing), but the text describes the touchdown.
  - With the real scoring, a firm landing with everything else right scores 90 (A) and gets "A smooth landing".
  - A butter landing with low fuel and a slow block time scores 39 (F) and gets "A rough landing".
- **Reproduce:** fly Chapter 12 (Grand Cayman) with a 250 fpm touchdown and a clean flight.
- **Fix (`src/js/zz-why.js`, `LANDING_WORDS` + `landingWords()` + `AFTER_RESULT landingMatchesWords`):**
  - The outcome itself is unchanged; only the words about the landing follow the actual landing (butter/smooth, firm or hard).
  - Covers 22 phrases in 19 chapters, including the Starling story: Grand Cayman, Beef Island, Miami, Cancún, Panama, Montego Bay, Medina's "Rough landing", VJ1, VJ5, VJ8 and SX1.
- **Verified:**
  - Chapter 12, firm landing, A grade → "A firm landing at Grand Cayman."
  - Butter landing, F grade → "A rough flight into Grand Cayman."
  - Butter landing, A grade → "A smooth landing…"
  - Chapter 19, firm → "A firm, tidy landing…"
  - Chapter 20, butter, F → "The wheels touch down at Miami and Castillo wakes."
  - VJ5, butter, F → "It wasn't a tidy flight, but…"
  - The snapshot test shows the same change in Chapters 6 and 12 and nothing else.

### 2. Minor: the main Story button was below the screen at 1280×720
- **File:** Story page hero (`src/js/page-story.js`).
- **What the player saw:** ▶ Play chapter sat below the bottom edge in 13 of 20 chapters (bottom edge at 724–792 px on a 720 px screen), so you had to scroll to find the main action.
- **Fix (`src/js/zz-why.js`, `AFTER_RENDER storyButtonInView`):** on screens 820 px tall or less, if the button row would be below the window, it moves up to just under the chapter summary.
- **Verified:** all 20 chapters at 1280×720; the button is on screen and clickable every time (lowest bottom edge 701 px).

Also changed: `src/js/101-fixes50.js` (version note).

## Checked and clean
- **Pop-ups:** every pop-up reachable from every page and header button (3 career stages) closes with Esc or a Close button. The search palette closes with Esc and by clicking outside.
- **Phone after a character leaves:** old unanswered messages show "No reply. That was a while ago now.", with no reply or call buttons for Dez, Mari or Tico.
- **Weekly reports:** flight counts match the logbook exactly (11 reports, 3 long careers).
- **Sleeping:** the "−$330 rent and upkeep" label matches the ledger.
- **Past-departure jobs:** they show "Now" and can still be flown (by design).
- **Character names and titles:** consistent; an old "Ana Reyes" leftover is already renamed on display.
- **Landing thresholds:** labels, achievement and weekly challenge follow the difficulty setting.
- **Earlier rounds (re-run, still clean):** job feasibility (1,646 jobs), no dead buttons, double-click protection, the demo ending, and the Starling story VJ1–VJ8.

## Test results
- Build and demo build: OK
- `tests/run.js`: ALL PASSED
- `tests/invariants.js`: OK
- `tests/saves.js`: PASS
- `tests/screens.js`: PASS
- `tests/snapshot.js`: only the 2 intended differences above
- `tests/release.js`: full playthroughs, all five endings
- Demo: "Free demo complete" after Chapter 4

**Not run:** live inside Microsoft Flight Simulator.

## Remaining known bugs
None confirmed.
