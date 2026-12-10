/* ===================== 50 FIXES (Nov 9, second sweep) ===================== */
/* 1 (setup pitch), 14 (quiet mode wording) and 15 (title Settings) were fixed in their own files. */



/* 5 + 6. pop-ups really sit bottom-right; achievements show one at a time, after any cutscene */
const ACH_Q=[]; let achBusy=false;
function achPop(a){ ACH_Q.push(Object.assign({_t:Date.now()}, a)); achPump(); }
function achPump(){ if(achBusy||!ACH_Q.length) return; if(document.querySelector('.cut') || (!S.showResult && !document.querySelector('.title-screen') && ACH_Q[0]._t && Date.now()-ACH_Q[0]._t<10*60000)){ setTimeout(achPump,1500); return; }   /* they wait for the result screen (or 10 minutes), never over the page you're using */ achBusy=true; achPopBase(ACH_Q.shift()); setTimeout(()=>{ achBusy=false; achPump(); }, 4400); }

/* 7. network runs have no airline flight number on the ticket */
function flightNo(job){ return job && job.network ? 'Unlisted' : flightNoBase(job); }






/* 16. Butter Cup cards get the same noir treatment as everything else */
/* (CSS below) */

/* 17 + 18 + 19. phone-width fixes: tabs scroll, the flight display wraps, the bottom menu is dark */
/* (CSS below) */


document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-ac"]'); if(!b||!S.st) return; S.st.hangar=S.st.hangar||{}; S.st.hangar[b.dataset.v]=true; save(); toast(`Added the ${AC[b.dataset.v].n} to your hangar list.`); S.keepScroll=true; render(); });


/* 23. Esc also closes the notifications list */
window.addEventListener('keydown', e=>{ if(e.key==='Escape'){ document.querySelectorAll('.notif-pane').forEach(p=>p.remove()); } });


/* 25 + 26. flight-display progress label and map "Next" label are easier to read */
/* (CSS below) */




/* 31. Esc closes the person card, the shortcut list and What's new */
window.addEventListener('keydown', e=>{ if(e.key!=='Escape') return; const w=document.querySelector('.pc-wrap'); if(w){ w.remove(); e.stopImmediatePropagation(); } }, true);




/* 36. laundering says what it did to your Heat */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="launder"]'); if(!b||!S.st) return; const o=launderOpts(S.st).find(x=>x.id===b.dataset.v); if(o&&o.heat) setTimeout(()=>toast(`Heat +${o.heat} from laundering.`), 700); });


window.addEventListener('click', e=>{ if(!e.target.closest('[data-act="cancel-yes"]')||!S.st||!S.st.active) return; if(S.st.active.job.kind==='story') setTimeout(()=>{ if(!S.st.active){ go('story'); } }, 50); }, true);



/* 44. at Heat 80+ (the feds are looking) the Heat chip pulses */
/* (CSS below) */


/* 46. clicking a speaker's portrait in a scene doesn't skip the line you're reading */
document.addEventListener('click', e=>{ if(e.target.closest('.cut-who')) e.stopPropagation(); }, true);



/* 49. "What's new" lists this sweep */
WHATS_NEW.unshift(['0.43','50 fixes: the new-career screen fits the story, Heat in the header, one-click "I own this aircraft", clearer checkride and job lists, phone-width fixes, and more.']);


(function(){ const s=document.createElement('style'); s.textContent=`
#toasts{transform:none!important;align-items:flex-end!important;width:auto!important}
.cup-grid .card > :first-child, .cup-card > :first-child, main .cup svg, .cup-art{filter:saturate(.5) brightness(.72) contrast(1.08)}
.subtabs{overflow-x:auto;scrollbar-width:none;white-space:nowrap}.subtabs::-webkit-scrollbar{display:none}.subtabs button{flex:none}.subtabs.more{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}
.fhud-route{min-width:0}.fhud-route b{font-size:clamp(20px,6vw,30px)}.fhud-route i{flex:1 1 40px;min-width:20px}.fhud-route span{flex-basis:100%;margin-left:0}
@media (min-width:900px){.fhud-route span{flex-basis:auto;margin-left:auto}}
.mrail{background:#0b0b0d!important;border-color:#222!important}.mrail{justify-content:space-around}.mrail button,.mrail a{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border:0!important;border-radius:9px;background:transparent!important;color:#bdb6a8!important;font:600 11px var(--f-ui,inherit)}.mrail button svg,.mrail a svg{width:20px;height:20px}.mrail .on,.mrail [aria-current=page]{color:#e0b24a!important;background:rgba(224,178,74,.08)!important}
.cut.hint-off .cut-hint{opacity:0;transition:opacity .6s}
.fhud-prog span{top:auto;bottom:10px}
.map-next{paint-order:stroke;stroke:#0a0a0c;stroke-width:5px}
.sh-act-h{display:block!important;font-family:var(--f-mono);font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--c);margin-top:6px;cursor:default!important}
.heat-chip{display:inline-grid;line-height:1.1;text-align:left;border:1px solid var(--line);border-radius:10px;padding:4px 10px;cursor:pointer;background:var(--surface);color:var(--ink)}.heat-chip span{font-size:10px;letter-spacing:.12em;text-transform:uppercase}.heat-chip b{font-family:var(--f-mono);font-size:13px}
.heat-chip.cool span{color:#7cbf6f}.heat-chip.warm{border-color:#6b4e1a}.heat-chip.warm span{color:#e0b24a}.heat-chip.hot{border-color:#6b2a20;background:rgba(194,58,43,.12)}.heat-chip.hot span{color:#e5533d}
@keyframes heatp{50%{box-shadow:0 0 0 4px rgba(229,83,61,.18)}}.heat-chip.hot{animation:heatp 1.6s ease-in-out infinite}
.jr-m{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:600px){.if-phases{flex-wrap:wrap;overflow:visible!important}}
button.on small{color:inherit!important}
.scroll-x:focus-visible{outline:2px solid var(--c,#e0b24a);outline-offset:2px}
.chapter-hero .ch-in{gap:8px!important;padding:18px 26px 18px!important}.chapter-hero .ch-art{opacity:.6}
.ch-tip{margin:0;font-size:13.5px;color:rgba(255,255,255,.78);max-width:760px}.ch-tip span{font-family:var(--f-mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--arc,#e0b24a);margin-right:8px}
.setup2{padding:0!important;margin:-8px!important;width:calc(100% + 16px)}.setup2 .setup-hero{min-height:100vh;align-items:center;padding:48px 0;border-radius:0}
.setup2 .s2-grid{position:relative;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,400px);gap:56px;align-items:center;width:100%}
.setup2 .setup-copy h1{margin:8px 0 16px}.setup2 .lede{margin:0 0 22px}
.setup2 .s2-feats{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:14px 28px;max-width:720px}
.setup2 .s2-feats li{border-left:2px solid #e0b24a;padding-left:12px}.setup2 .s2-feats b{display:block;font-size:14px;margin-bottom:3px;color:#f1e9d8}.setup2 .s2-feats span{font-size:13px;line-height:1.45;color:rgba(241,233,216,.72);text-shadow:none}
.setup2 .setup-card{background:rgba(14,13,12,.88);backdrop-filter:blur(6px);border:1px solid rgba(224,178,74,.25);box-shadow:0 20px 60px rgba(0,0,0,.5);text-shadow:none}
.setup2 .import-row{margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;text-shadow:none}
@media (max-width:900px){.setup2 .s2-grid{grid-template-columns:1fr;gap:28px}.setup2 .s2-feats{grid-template-columns:1fr}.setup2 .setup-hero{padding:32px 0}}
.avatar.art-av{box-shadow:0 0 0 2px rgba(224,178,74,.55),0 2px 8px rgba(0,0,0,.4)}
.chapter-hero .pro-replay{float:none!important;position:absolute!important;top:12px;right:12px;z-index:2}
@media (max-width:600px){.chapter-hero .pro-replay{position:relative!important;top:auto;right:auto;margin:12px 0 0 18px}}
@media (max-width:900px){.setup2 .s2-grid{display:flex;flex-direction:column;align-items:stretch}.setup2 .setup-copy{display:contents}.setup2 .s2-side{order:2}.setup2 .s2-feats{order:3}}
.ac-hero{background:radial-gradient(120% 120% at 100% 0%,rgba(124,191,111,.18),transparent 55%),linear-gradient(135deg,#101413,#0b0b0d)!important;border:1px solid #23302b}
.cup-hero{background:radial-gradient(120% 120% at 0% 0%,rgba(224,178,74,.22),transparent 55%),linear-gradient(135deg,#17130c,#0b0b0d)!important;border:1px solid #3a2f18}`; document.head.appendChild(s); })();
WHATS_NEW.unshift(['0.50','Every story choice now comes back later, a fuller epilogue, Caribe Cargo becomes your own airline (Pilot → Airline), smuggling pays more and draws more Heat, and many fixes.']);
WHATS_NEW.unshift(['0.51','Clearer story: "Previously" remembers your choices, no spoilers before takeoff, consistent chapter numbers. Castillo pays for your jet rating, and the MSFS clock is set correctly.']);
WHATS_NEW.unshift(['0.52','A faster start: a new start screen, one setup screen, then chapter 1. The next story step is always the main button, checkrides can be booked from your story path, and many fixes.']);
WHATS_NEW.unshift(['0.53','Money fixes: "Earned" matches everywhere, story pay and laundered cash count as income on the Money page, plainer Airline stats, and a "Launder it" shortcut on your story page.']);
WHATS_NEW.unshift(['0.54','Your airline grows: buy airliners (ES-30, A320neo, 737 MAX, A321), build six facilities, open bases at other hubs, refit cabins, and track company value. Plus phone fixes for the job board and Pilot tabs.']);
WHATS_NEW.unshift(['0.55','Behind the scenes: most of the game\'s code is now one clean definition per screen, which makes future fixes safer. The title screen shows your flight in progress properly, and new automatic checks cover the MSFS clock and the airline.']);
WHATS_NEW.unshift(['0.56','Airline balance: every route has a limited number of travelers, passengers cost handling and taxes, and airliner crews cost what they should, so a big jet is a strong investment but not a money printer.']);
WHATS_NEW.unshift(['0.57','Airline: "Find the best route" picks the most profitable destination and fare for a hired aircraft (or tells you the charter pool pays more). Fixed a crash when bringing on crew while you own an airline.']);
WHATS_NEW.unshift(['0.58','Flight mode: the "course to" arrow now points where you need to turn (it was stuck pointing up), the checklist follows your flight phase on its own, duplicate numbers are gone from the phase panel, and the live weather line no longer shows "undefined".']);
WHATS_NEW.unshift(['0.59','The flight timer no longer flickers between real time and sim time (it uses MSFS block time when the sim is recording), and the checklist tabs wrap on phones.']);
WHATS_NEW.unshift(['0.60','Hangar → MSFS connection explains how the Calm Hands app connects (no Claude setup steps), and touchdown grading ignores the sign of the reading.']);
WHATS_NEW.unshift(['0.61','Airline: each route shows how many travelers it has and how many of your aircraft share them, and the DC-3 costs more to keep flying. Older MSFS Bridges now say "update to 1.5" instead of "Unknown tool". Audio code cleaned up.']);
WHATS_NEW.unshift(['0.62','Release prep: a damaged save repairs itself (or the newest backup loads), a full disk no longer loses your progress silently, better contrast and keyboard access, and consistent US spelling (Licenses tab).']);
WHATS_NEW.unshift(['0.63','Fly the story: some story moments now give you an order to fly (climb away, stay low, slow down, a steep turn for Castillo, a low pass), judged live from MSFS. Any aircraft in your hangar that fits the role can fly a chapter, Twitch chat can vote on your choices, you can share your ending, and the in-sim panel lets you answer story moments without alt-tabbing.']);
WHATS_NEW.unshift(['0.64','Smoother story flow: a cutscene never plays twice or stacks on another, "Previously on" follows one rule, painted scenes behind cutscenes and chapter banners, a redesigned start screen, a cleaner flight page with Start flight up top, book a checkride straight from the Story page, and the coach no longer nags during Castillo\'s steep turn.']);
WHATS_NEW.unshift(['0.65','A new look: a glass-cockpit design across the whole app. Sharp edges, one amber color for the thing to do next, avionics-style readouts, a slim top bar instead of the sidebar, a full-scene chapter screen, a cleaner job board, flight strip and in-flight view, and equal-looking story choices.']);
WHATS_NEW.unshift(['0.66','Less noise: plain labels instead of tiny capitals everywhere, about half the helper text gone, a shorter start screen, and a little film grain.']);
WHATS_NEW.unshift(['0.67','Every character sounds more like themselves: Dez loose and warm, Castillo smooth and cold, Tico talking too fast, Reyes clipped, Hartwell rambling. Two repeated lines fixed. The job board now reads like a departures board, and your license sits next to your story path.']);
WHATS_NEW.unshift(['0.68','A phone full of texts that want answers. Islands that remember you. Weekly events, a fixer on every island, bribes, Castillo\'s loans, properties that clean dirty money, named airplanes. In the air: ATC instructions, failures, Coast Guard intercepts, short fuel loads, contraband weight, graded approaches and customs scenes.']);
WHATS_NEW.unshift(['0.69','Dispatch paperwork before every flight (weights, fuel, NOTAMs, the fuel slip). A live route strip and weather radar in the air. Your home and the case Reyes is building, on the Story page. Phone buzz and result stamp sounds, optional ramp ambience, number keys for every choice, a big-screen mode for a second monitor, and texts in the MSFS panel.']);
WHATS_NEW.unshift(['0.70','The story remembers: later chapters mention what you did. Timed choices in the air. Two new endings (Walk Away, Coming Home). Halcón, Medina\'s pilot, races you. Reyes sits you down for an interview. A secret chapter for players who earned it. In New Game+, the leak is someone else. Save a picture card of every chapter.']);
WHATS_NEW.unshift(['0.71','Butter Cup codes to race your friends, ten secret achievements, photo moments on famous approaches, Twitch tips, a guided first ten minutes, Heat that follows your difficulty, Spanish menus (beta), crash reports with the last 50 events, and a save folder you can point at OneDrive or Dropbox (desktop app).']);
WHATS_NEW.unshift(['0.72','Hull insurance (it pays 80% of a crash), accident investigators who ask about your cargo, and the story notices when you fly through real weather.']);
WHATS_NEW.unshift(['0.73','Polish: the dispatch weights now add up (you count, and so does your cargo), the result screen\'s Heat change includes everything, achievements from the new systems pop, tables fit on phones, small print is readable, weekly events vary properly, Halcón no longer interrupts another instruction, and a few words fixed.']);
WHATS_NEW.unshift(['0.74','The top bar fits every screen size (it ran off the edge on laptops once Heat and dirty cash appeared). Property income comes as a weekly bank text instead of a pile of pop-ups.']);
WHATS_NEW.unshift(['0.75','Focus: the Story page shows what matters now (next chapter, your people, the last three chapters); the operation panels moved to Money. New systems appear one at a time, each introduced by a text. Dispatch folds away unless something needs you. The outdated welcome tour is gone. The result shows how your pay splits into base pay and bonuses. Daytime chapters end on the ramp, not a night cockpit. Customs is less predictable above 60 Heat, and above 75 only an A landing talks you out of a search.']);
WHATS_NEW.unshift(['0.76','Polish: the Airline page says how much more you need for a facility instead of showing empty buttons, phone layouts fixed on the result screen, the story path, flight tickets and money rows, and no more failed voice-file request at startup.']);
WHATS_NEW.unshift(['0.77','Polish: readable Buy and Start the story buttons, plain logbook columns, tidy Hours by aircraft rows, used aircraft say how much more the down payment needs, a steadier income chart, and centred achievement pop-ups.']);
WHATS_NEW.unshift(['0.78','Polish: no more empty portrait boxes while the painted portraits load, the flight ticket plane is no longer clipped, and tidier collapsed sections.']);
WHATS_NEW.unshift(['0.79','Phones and tablets: the job board shows each job\'s destination, aircraft and flight time again. Tidier flight ticket and story card on phones.']);
WHATS_NEW.unshift(['0.80','Polish: Flight Academy lessons are numbered instead of using emoji, and the Saves page lines up. The whole 20-chapter story was played through by clicks at desktop and phone width with no errors.']);
WHATS_NEW.unshift(['0.81','A still title screen and fifty fixes and upgrades: sort the job board, mute with M, sell property, name your planes on the pass, timed choices that pause while you\'re in MSFS, phone tidy-ups, new stats, credits and more. Full list in docs/launch/patch-0.81.md.']);
WHATS_NEW.unshift(['0.82','A radio call or cabin line no longer knocks an unanswered question (like the Coast Guard) off the screen; it waits its turn.']);
WHATS_NEW.unshift(['0.83','A tidier game: one Property list on the Money page (your home, safehouses and businesses together), one phone for texts and notifications, the Coast Guard radio warning now leads into the intercept instead of being a separate scare, and a lot of old code cleaned out underneath.']);
WHATS_NEW.unshift(['0.84','Daytime scenes now show a sunlit ramp with the plane you actually flew, instead of the rainy night jet. The result screen splits story money from tips, property income counts as income on the Money page, the transaction list starts short, and confetti is saved for butter landings. Fixed a rare crash when clicking a choice as a scene ended.']);
WHATS_NEW.unshift(['0.85','Free public beta. Report a problem now opens a GitHub issue with your report filled in. Map labels no longer pile on top of each other, the boarding pass tags stay readable over the sky, and the in-sim panel says plainly that it is coming in a later beta.']);
WHATS_NEW.unshift(['0.86','Landings now matter: pay follows your grade (115% for an A, 35% for an F), and a customs search at high Heat seizes the load. The opening scene has a real 747, choices read like the story instead of stat changes, the Flight tab always shows what to fly next, and the Hangar and Pilot pages are cleaner. Fewer pop-ups over buttons, and nothing you need to read is smaller than 12px.']);
WHATS_NEW.unshift(['0.87','Big update. Seven chapters get a third choice, and what you choose comes back later. Endings now depend on how you played. A guided first flight for MSFS beginners, live scoring while you fly, bush runs to short strips, investigations at high Heat, deadlines from Castillo, a savings goal for your own aircraft, a theme for each act, larger-text and colour-blind settings, and a mini window that stays on top of MSFS (new installer).']);
WHATS_NEW.unshift(['0.87.1','Castillo\'s deadline now starts only once you can actually fly the chapter.']);
WHATS_NEW.unshift(['0.88','Story page tabs (Chapter, Case, People) and an endings tracker. Up to four careers under Careers on the title screen. Buy your own plane: it costs upkeep but pays 20% more. Customs odds shown before you fly, and landing tips after. Contacts open up with their own stories. Difficulty now matters: shorter deadlines, harder customs and IFR limits on Expert, guided flying on Casual. Share chapter cards and Butter Cup times to Discord. Cutscenes get an Auto button and screen reader support.']);
WHATS_NEW.unshift(['0.89','Pick a backstory when you start. Story side jobs while you build hours for a rating. Halcón now steals runs from Act 1. A daily forecast, with storm pay. Long-leg warnings with a fuel stop on the way. Night network runs face lighter customs. Investments to spend your money on, including buying out Castillo. Logbook filters and totals. More story choices come back chapters later. Everyday texts from the cast, and a phone split into People and Business. A short scene when a load is seized. Favourite airports, sorted nearest first. Next achievements on the Pilot page, keyboard access everywhere, ambience that changes by page, and an epilogue line for everyone.']);
WHATS_NEW.unshift(['0.90','Story polish: tighter briefings that don\'t spoil the reveal, fixed continuity (Tico, Mari and Dez only show up when they still can), a stronger finale at Miami, and Halcón gets his own entrance. Your backstory comes back in Acts 2 and 4. New: Coral Wing group chat, Mari\'s night and low-cloud lessons, milestone cards, examiner debriefs after a failed checkride, network runs of different kinds, island perks, a flight school you can buy, a cash chart, storm landing bonuses, clients who change plans, a compact jobs view, achievement rewards, plane names, a network guide, an airline career after the ending, and photo mode in the desktop app.']);
WHATS_NEW.unshift(['0.91','Press ? for a glossary and keys. Weekly reports from the office. You vs Halcón and career stats on the Pilot page. A trophy shelf in the hangar. Notes on logbook flights. A different ringtone for each person. A teaser for the next chapter. An easy-read font option. A first-week checklist. Airport details on the map. Best deal of the day, and Carnival week on St. Martin. Castillo\'s mood on the People tab. An endings gallery across all your careers. More texts that react to your big choices, including Reyes when you\'re her informant. And a button to get back to your flight from any page.']);
WHATS_NEW.unshift(['0.92','Planes you own wear out: repair them in the Money page. Cheapest fuel nearby on the map. Reyes warns you before customs sets up, if she trusts you. Your history with each person on the People tab. Sitting on lots of dirty cash now draws Heat. Rolling credits after an ending. A birthday, with cake. Traffic on the map. Weather for each island on the forecast. More of the jobs you pick most. A quick start that skips the prologue. Expert players get a gold licence and two new achievements. Call Mari or Dez from the phone. Pop-ups now wait their turn. Coral Wing liveries in Settings. And "your story so far" before the last flight.']);
WHATS_NEW.unshift(['0.93','A calmer game: the Money page is split into four tabs, duplicate boxes are gone, the forecast lives in the This week card, and the endings list shows which way you\'re leaning. New: regular clients who remember you, a cover story for network runs, your approach drawn from MSFS on the result page, crosswind bonuses using MSFS weather, passengers who react to hard landings, Tico\'s postcards, three Legend achievements, a three-day streak bonus, phone search, a scene for your first night run, musical stings, new office, beach bar and Miami scenes, a night look for night results, share buttons on achievements, an album of chapter cards in the hangar, and recurrent checks on Expert.']);
WHATS_NEW.unshift(['0.94','New look: Coral Wing colours, real fonts built in (no more Windows defaults), a paper chart with actual islands on the map, memos on paper, and a departures board for jobs. New Learn tab: a guide for every plane the story puts you in, from the 172 to the 747, plus live lessons for the Bonanza, DA62, Caravan, Vision Jet, CJ4, 737, A320 and 747 that check your flaps, gear and speeds in MSFS. Flying a type for the first time? The flight page offers its guide. Tidier: jobs show two tags at most, achievements fold away, and Business and Notifications share one inbox. Fixed: the testing "Skip flight" button no longer turns itself on after your first flight.']);
WHATS_NEW.unshift(['0.95','The Market is coming: play against other pilots for market share and turf, with two-week seasons, weekly contracts and AI rivals (Jobs, Market). The full story is getting a one-time unlock at launch; during the beta everything stays free. Cutscenes got the new lettering too.']);
WHATS_NEW.unshift(['0.96','Every heading, tab and button now uses the new lettering, and the title screen got a note from Mari. The Butter Cup scenes each have their own time of day. Lessons and Butter Cup only highlight the next one to try. Storm-day forecasts stop repeating themselves. The testing shortcut is hidden from Settings.']);
WHATS_NEW.unshift(['0.97','Money has its own tab now, and clicking your cash or location in the top bar takes you there. The jobs board keeps the deadline, checkride and weather on one memo. The Story page shows just the chapter; endings, evidence and home moved to the Case file. Profile shows four numbers instead of ten. Story: smoother links between chapters, a few continuity fixes, and if you made a deal with Reyes, chapter 11 knows it.']);
WHATS_NEW.unshift(['0.98','The flight page reads top to bottom while you fly, with no repeated numbers. Settings fold into groups. The phone-size layout fits all the tabs and the money tiles. A few story lines now agree with each other.']);
WHATS_NEW.unshift(['0.99','Skipping a scene now skips the one that follows straight after, too. The story takes the stage: each chapter opens with its title up front and a line from the person who needs you, the jobs board leads with them too, and in-flight story lines show as subtitles with faces.']);
WHATS_NEW.unshift(['0.99.1','After a side job, the result screen shows who is waiting for you in the story. Round portraits in story quotes.']);
WHATS_NEW.unshift(['0.99.2','New first lesson: how Calm Hands follows your flight. Controller support (D-pad, A, B, LB/RB). If MSFS crashes mid-air, your flight goes on hold instead of failing; a crash in a story chapter costs no fine and has a one-click retry. Six new jobs for jets and airliners: air ambulance, team charters, cruise crew changes, racehorses, relief cargo and offshore crew changes. Cloud saves are ready for launch.']);
WHATS_NEW.unshift(['0.99.3','Tidier: your Profile shows a passport stamp for every island you have landed on, empty charts stay hidden until there is something to show, and the raw save text is tucked under Advanced.']);
WHATS_NEW.unshift(['0.99.4','A cleaner look: one header row, no boxes around every panel, quieter labels and tags, simpler tables and a comfortable reading width. Pop-ups now keep keyboard focus inside them.']);
WHATS_NEW.unshift(['0.99.5','More story in the air: radio calls, texts and passengers on ordinary flights, and new moments in nine chapters. "Your path" in the Case file shows every decision and the roads you didn\'t take. Getting raid-level Heat now brings a raid scene with three ways out; crashing or going broke gets a scene and a way back. Steel pan and guitar in the music, a real phone buzz, radio squelch. Optional anonymous play stats. Español (beta) for menus and buttons. Cleaner first flight page.']);
WHATS_NEW.unshift(['0.99.6','The free story is now five chapters, and chapter 5 ends on a cliffhanger: somebody was watching in San Juan. Chapter 1 now ends with your first choice. Quieter lesson cards in the flight school.']);
WHATS_NEW.unshift(['0.99.7','Story: Mari confronts you after the ramp check, and she remembers what you said much later. Chapter 1\'s money now comes after the flight. A clue in the San Juan hangar, and a woman who smells like floor cleaner. Chapters you haven\'t unlocked no longer have Castillo\'s deadline on them. Launch price shown in the store.']);
WHATS_NEW.unshift(['0.99.8','Story: Reyes keeps closing in after chapter 9, with texts, a ramp inspection and a warning you should have listened to. Mari is there through the middle of the story. New decisions in chapters 7, 8, 10 and 18, and endings now depend on what you did along the way. Tico gets to be your friend before he becomes "the rat".']);
WHATS_NEW.unshift(['0.99.9','Story: a warm morning with Mari, a reason to fear Castillo, and the free story now ends two years later on the Miami ramp. The offer shows your own choices and what they\'ll cost you. The Market grows up: after the story your ending picks a side, routes go up for auction every two days, and up to five companies can form an alliance.']);
WHATS_NEW.unshift(['0.99.10','Trade Winds is now called Calm Hands. Your career, licence and settings carry over. Jobs spread across far more of the Caribbean, with new airports paying 15% more on your first visit. And once a day you can pick your own destination from the Jobs board.']);
WHATS_NEW.unshift(['0.99.11','Castillo now pays a cash cut for his jobs, so the money matches the story (launder it on the Money page). Your profile is a pilot licence and your grade is a stamp. The header no longer runs off the screen with large text. Story texts no longer get lost if you close the game right after a chapter.']);
WHATS_NEW.unshift(['0.99.12','Fixes: a touchdown no airframe survives now counts as a crash; story chapters only count if you land where the story happens (otherwise you can fly them again, free); a crashed chapter no longer bills you for repairs; "softest landing" records only for real landings; the game tells you when MSFS has you at the wrong airport. Credits and notices updated.']);
WHATS_NEW.unshift(['0.99.13','Fixes: big logbooks load 200 flights at a time. "click again to confirm" buttons (New Game+, deleting a career, restoring a backup) no longer reset themselves before your second click. Background updates no longer jump the page back to the top. The Money page now shows when network pay goes into your dirty cash.']);
WHATS_NEW.unshift(['0.99.15','Fixes: you can type spaces in every text box again; number keys 1 to 7 open all seven pages; a typo in a manual flight log can\'t add a thousand hours anymore; The Market no longer hammers the server and flickers when it\'s offline, and tells you why joining failed; cloud saves say when the cloud is unreachable.']);
WHATS_NEW.unshift(['0.99.16','Fixes: New Game+ replays the story\'s texts and the chapter 5 cliffhanger instead of skipping them. Story chapter results talk about Castillo\'s fee, not "the client".']);
WHATS_NEW.unshift(['0.99.17','Watch mode: no simulator connected? The flight page offers to fly the booked flight for you in about a minute, with the takeoff, the radio, the story in the air and the landing, so anyone can follow the story. Watched flights are marked in your logbook and stay out of The Market, the landing league and your records. Turn it off in Settings.']);
WHATS_NEW.unshift(['0.99.18','Fixes: anything you type (the debrief, bank amounts, your own aircraft, a friend code) survives a phone message or sim update arriving mid-sentence; a flight that has landed is never put "on hold" when MSFS closes; story texts that were due when you closed the game arrive next time; the raid cannot be dismissed by accident; fresh destinations favour airports you have not flown to lately (it was looking at your oldest flights); Watch mode lands on the aiming point with the right speeds and fuel, finishes checkrides through the debrief, survives a reload, and never counts as an MSFS flight; perfect centerlines read properly; the first-week card retires itself; career files are now named CalmHands-save.json; job tags stay visible on phones.']);
WHATS_NEW.unshift(['0.99.19','You decide what goes on board. Before every ordinary flight there is a load sheet: fish on ice that has to arrive cold, a crate of glass that has to land soft, a full hold of machine parts or the island mail; champagne service for passengers; and on night runs, the extra package nobody wrote down, or only what you saw packed. A printed waybill, moments in the air, a text from whoever gets it, and the logbook remembers. Every mission has its own look: each story act, night runs, medical flights, VIP charters, storm days, with a mission banner and fitting music before the flight. Story continuity: Tico and Hartwell remember you, the Citation stays yours through Act 3, Mari flies with you in the old Cessna, Medina explains Cancún, and Castillo explains the 747 run. Creator codes unlock the full game for streamers.']);
WHATS_NEW.unshift(['0.99.20','The Island Gazette: a headline on the Jobs page every day, following the story and your choices. Come back after a few hours and a card reminds you where you left off. Deliver the same kind of load well three times and that shipper makes you their regular, for a little extra. Passengers can ask for the scenic way round. Mari or Dez gives you a line before each flight, and every kind of charter has its own moment at the ramp. Old choices come back: the boy from Tortola, Medina\'s money, the bundle from Nevis. Story continuity: San Juan, not Juliana, in chapter 7; Tico from the Tortola night; Castillo\'s villa is in Montego Bay; Mari only sits in the right seat if she\'s your partner; the ledgers are only yours if you kept them. Story missions show their chapter in the banner, and the result screen keeps the mission\'s look. Fix: island reputation from the mail sack.']);
WHATS_NEW.unshift(['0.99.21','31 fixes. A chapter decision is never skipped if the game closes on it, and you can\'t book past it. Chapter-end texts now follow the choice you just made. Dez in prison and Mari once she has left no longer text or coach you; island news comes from the ops desk instead. The chapter 5 ending plays first and is never dropped. Story continuity: Castillo gives his name in chapter 4, a consistent two-year timeline, chapter 6 leaves on time, no repeated lines in chapters 14 and 15, place names read naturally. Castillo\'s loan is no longer counted as income. The scenic route is in the flight plan, "Fill the hold" stays selected, load outcomes show near the top of the result, regulars are paid what they\'re promised. The unused light theme setting is gone. Safer loading of damaged saves.']);
