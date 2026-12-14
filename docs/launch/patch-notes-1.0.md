# Calm Hands 1.0: patch notes (draft)

## Fly the story
- **Flight orders.** Some story moments ask you to fly something, and MSFS decides whether you did: climb 3,000 ft away from a shadowing jet, stay under 1,000 ft to dodge a patrol, slow down so customs changes shift, a 40° steep turn all the way around for Castillo, a low pass under 300 ft for the Medinas, holding 15 minutes out of a storm, going dark under the Coast Guard's radar. The order shows on the flight display with a countdown; doing it (or not) changes Power, Heat and the story.
- Act 1 now has three of these (chapters 2, 3 and 4), so new players meet them in the first hour.
- **Bring your own aircraft to the story.** Chapters accept any aircraft in your hangar that fills the role: a business jet for the jet chapters, an airliner for the airline ones, a widebody for the 747 finale. Add payware and mods under Hangar → Bring your own aircraft.
- **Streamer mode.** Hangar → Settings → Let Twitch chat vote. When a story choice comes up, chat types 1, 2 or 3; the winner is picked when the timer runs out, and you can overrule by clicking. Calm Hands only reads chat.
- **Share your ending.** When the story ends, save or copy an ending card: your ending, what became of everyone, and your numbers.
- **In the sim.** The MSFS toolbar panel and the phone companion show story moments you can answer, your current flight order and the chat vote.
- **Recorded voices ready.** The game plays recorded lines when they exist (`docs/voice/`), falling back to speech.
- **Beta:** every chapter's result screen asks "How was this chapter?"; answers go along with bug reports.

## The story
- Every choice now comes back later. Giving the boy oxygen, copying Arnaud's drive, hiding the case on St. Croix, letting Tico sit up front, telling Castillo's lawyer everything, promising Hartwell a way out, and going to war (or waiting) after Cancún all change later scenes or the ending.
- **The Rat**: if you made a deal with Reyes, you now know who the real rat is when Castillo blames Tico.
- Reyes now checks in with her informant during Acts 3 and 4.
- The epilogue tells you what became of Castillo, Reyes, Medina and Hartwell, not just your crew.
- The Witness ending also opens if you kept Arnaud's drive or quietly wrote everything down.
- Prologues no longer repeat themselves, and two chapters no longer give away their twist before takeoff (Reyes now meets you on the St. Croix ramp).

## First ten minutes
- New noir start screen, and the name box is empty instead of pre-filled.
- From "Start the story" to flying in three steps: the Miami cold open, one setup screen (difficulty, MSFS, voices), then chapter 1's opening scene.
- Power, Heat and dirty cash are explained right after you say yes to Castillo, when they start to matter.
- After a flight the main button is always the next story step: the next chapter, the checkride it needs, or a seat to where it starts.
- Story checkrides can be booked straight from "Your path through the story" on the Pilot page.
- The "Skip flight (test)" button is now a setting (Hangar → Settings → Story), off for new careers.

## Clearer story
- "Previously" now tells you what you chose last chapter, not just where you flew.
- Scenes no longer give away what happens in flight: Castillo makes his offer after you land in Antigua, and Hartwell hands over the ledgers in the air.
- The Rat: Tico's plea now happens on the Grand Cayman ramp, with the car waiting.
- Chapters are numbered the same everywhere (Chapter 9 of 20).
- New players see chapter 1's opening scene even if they start it from the setup screen.
- Castillo pays for your jet rating right after The Offer, as he promised.

## Your airline and the economy
- **Caribe Cargo is now a real airline.** When you launch it in chapter 16, it becomes your company: buy aircraft (new or used, with loans), hire pilots and put them on routes that earn while you rest. Find it under **Pilot → Airline**.
- **Smuggling pays, and it's risky.** Network runs pay 2.4x a legit job (was 1.6x) and add more Heat. Players who take every run now reach customs-search Heat (60) and earn more than honest pilots; before, Heat never went past about 25 and crime paid no better than honest work.
- "Earned" on the Profile and Story pages is the same number now (all income, not loans or savings moves).
- Story pay, network bonuses and laundered cash count as income on the Money page instead of as costs.
- The Airline page shows "Demand: High/Shoulder/Low" instead of "Season ×0.95".
- When you hold dirty cash, your story page has a "Launder it" button.

- **Bigger airline, more to spend on.** Your company can now buy the ES-30, A320neo, 737 MAX 8 and A321LR (hired crews fly them until you hold the ATP). Build six facilities (maintenance hangar, marketing office, revenue manager, pilot training center, premium lounge, VIP charter desk), open bases at other hubs, and refit cabins. The Airline page shows your company's value.
- Each route now has a limited number of travelers a day, shared by your aircraft on it, so big jets need busy hub routes and smart fares.
- Four new airline achievements.
- Each route shows its daily travelers and how many of your aircraft share them. The DC-3's maintenance is higher, so a $1.2M vintage plane no longer out-earns a $6.5M Twin Otter.
- "Find the best route" on each hired aircraft tries every destination at its best fare and picks the winner, or keeps the charter pool if that pays more.
- Fixed: bringing on crew from the story page crashed if you owned an airline (an old button handler was still listening).
- Airline balance: passengers cost $14 plus 18% of the fare (handling, taxes, booking), airliner crews $22,000 a day, and cheap fares grow a route's market by at most 60%. An A320neo on its best route nets about $44,000 a day after its loan; business jets only pay in the charter pool.

## Flying and grading
- Touchdown grading uses the size of the reading, so a bridge that reports descent as a negative number can't turn a hard landing into a butter one.
- Expert difficulty: skipping the checklist now always costs the 10 points it should.
- One flight never costs more than 12% airframe health (unless you crash); aircraft at 25% or more are never grounded; the damage deductible matches the damage.
- Overnight repairs are applied once (12% a day, 24% while grounded).
- Checkrides show the full flight details again (weather, weights, route), without repeating the task list.

## Interface
- Better contrast on story buttons, the license card header and filter counts; tables that scroll sideways can be scrolled with the keyboard; menus are labelled for screen readers.
- US spelling throughout: "Licenses", "travelers", "gray".
- With an MSFS Bridge older than 1.5, the clock, fuel and move-to-gate buttons say the bridge needs updating instead of showing "Unknown tool".
- Hangar → MSFS connection: in the Calm Hands app it now says how the app connects to MSFS, instead of the Claude-desktop setup steps meant for the web version.
- Flight mode: the flight timer shows MSFS block time when the sim is recording (so sim rate counts) instead of switching between that and real time every few seconds.
- Phones: the checklist tabs wrap so the current one is always visible.
- Flight mode: the "Course to" arrow on the flight display now turns with your heading (it always pointed straight up).
- Flight mode: the checklist moves on by itself (start, taxi, takeoff, then the approach list in cruise, then landing); it never jumps back, and a tab you choose stays until the next phase.
- Flight mode: the phase panel no longer repeats the flight display's numbers; it shows airspeed, vertical speed and heading.
- The live MSFS weather line skips temperature or pressure when the sim doesn't send them, instead of printing "undefined".
- Dollar amounts starting with $1 (like $1,800 upkeep) no longer lose their first digits on the Money page and the Pilot page.
- The Power and Heat bars after a chapter include what your choice changed, and are shown once.
- The flight page opens at the top after a chapter's opening scene.
- A fast double click on New day, Accept, a choice or a purchase only counts once.
- The Hangar tabs are at the top on every tab.
- The chapter label on the ticket no longer reads "Ch 0" for chapters changed by earlier choices.
- On a phone-width window, the cabin panel in flight mode no longer pushes the page sideways.

- Phone: job cards show the full title, with Accept below the price; Pilot tabs scroll to the one you're on.
- Academy and Butter Cup headers match the rest of the game, and so does the launch splash.
- The Butter Cup asks you to connect MSFS before starting an attempt it can't score.

- Airline: a facility or new base you can't afford yet says how much more you need, instead of an empty button.
- Phones: the result screen puts the grade above the flight title, the story path on the Pilot page is a tidy list, the flight ticket's details line up in two columns, and Money-page buttons keep their label on one line.
- Job board: a network run's "dirty · Heat +5" note no longer breaks over two lines.
- Readable buttons: Buy on the job board and in lists, and Start the story, no longer blend into their background.
- Logbook number columns are plain text again, and the profile's Hours by aircraft rows put each plane's name above its bar.
- Airline: a used aircraft you can't afford says how much more the down payment needs, and the loan pickers line up with their labels.
- Money: the income chart always shows 14 days, its labels are readable on a phone, and achievement pop-ups sit centred at full width.
- Character portraits never show as empty boxes while the painted ones download (or offline); the drawn portrait stays until the picture is ready.
- The plane on the flight ticket is no longer clipped at the top, collapsed sections like Dispatch sit tidy, and the Airline demand label matches the other stats.
- Phones and tablets: every job on the board shows where it goes, the aircraft and the flight time again, right under its title.
- Phones: the flight ticket's art no longer sits on the airline name, its pilot, seat and date line up in three columns, and the story card has no empty band above the chapter title.
- Flight Academy lessons are numbered in the cockpit's own type instead of emoji that looked different on every system, and finished ones show a green tick.
- Saves & help: the backups panel lines up with the panels above it.
- Briefing weather: the METAR line no longer reads "undefined °C" after the weather syncs from the sim or after watching a replay flight, and older saves with the gap are repaired on load.
- Watch mode: "Watch this flight" no longer crashes the flight page ("Turbulence in the code") when a scene or menu is open as the replay starts.
- Pilot page: no longer falls to the "Turbulence in the code" screen for some mixes of earned and locked ratings.
- Phones: the header steps its readouts aside until it fits, and job cards, the rating ladder, preflight tiles, the Spanish story and job tabs and long aircraft lists no longer push the page wider than the screen.
- Big-screen flight display: heading, speed, altitude and climb rate show whole numbers instead of long decimals.
- Small or zoomed phone screens: the job and aircraft cards, settings, lessons, Cup, story stats, in-flight readouts and licence card no longer push the page sideways.

## Under the hood
- **Saves repair themselves.** A save with missing or broken parts (no story, an unknown airport, a missing cash value, a flight to an airport that no longer exists) is filled in when it loads instead of crashing pages. A save that can't be read at all is kept aside and the newest backup loads.
- If storage is full, older backups are trimmed to make room; if it still can't save, you're told to export your career instead of losing progress silently.
- Security check: names, company names, registrations and journal text can't inject code anywhere they're shown.
- Developer setup: `package.json`, GitHub Actions running every test on each push, an accessibility test (`tests/a11y.js`), a rewritten README, and a safer `tools/ship.sh` (refuses older versions, saves the screen baseline).
- The last patched-over audio functions (sound volume, character voices, the "Previously on" timer) are single definitions now.
- The MSFS Bridge README says Calm Hands app players need no setup, lists every bridge tool, and describes auto-start and auto-finish.
- `docs/launch/launch-checklist.md` lists what's left before strangers can install the game.
- New click-everything test (`tests/fuzz.js`) presses every button on every page in an early and a mid-game career and reports script errors.
- Code cleanup, round 2: 71 patched-over functions down to 9, each screen drawn by one function. Dead code from retired features (passenger chatter, the end-of-day recap) is gone.
- Title screen: "Resume flight" shows the route and job cleanly instead of running it into the chapter name.
- New automatic checks: the MSFS clock lands on the planned time whatever offset the sim applies, the airline (airliners, facilities, bases, refits, shared routes), and "Earned" matching between pages.
- The game's code was reorganised into clear files by area (jobs, flight results, live sim, each page, cutscenes). Behaviour was checked screen by screen against the previous version, and with a full simulated MSFS flight.
