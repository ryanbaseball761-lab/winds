# The release gate

"Can Claude still find bugs?" will always be yes, so it isn't the test. A build is ready when it passes this gate.

## What counts
| Level | Examples | Ships? |
|---|---|---|
| **Blocker** | Crash or script error, getting stuck, a chapter you can't finish, lost or broken save, story out of order, wrong money or license math | No |
| **Major** | Something a normal player notices on the main story path: a contradiction, wrong teaching info, a broken-looking screen | No |
| **Minor** | Wording, rare combinations, realism nitpicks | Yes: fix in a patch |

## The checks (all must pass)
```bash
bash tools/build.sh && node tools/make-demo.js
node tests/run.js            # unit tests
node tests/invariants.js     # game rules that must always hold
node tests/saves.js          # old saves load, mid-story saves survive, demo careers carry over, a damaged save doesn't crash
node tests/screens.js        # every page at 1280x720, 1366x768 and 1920x1080: no errors, no sideways scrolling, no broken text
node tests/release.js        # the whole story played six times with different choices; every run must reach an ending
```

## Then real players
Beta with 5-10 testers. The build ships when a full week passes with no blocker or major reported.

## Cut from 1.0 (switched off in `zz-why.js`, `CUT_10`; the code stays for a later update)
Spanish menus · The Market · premium AI voices · businesses and investments (housing and safehouses stay).
