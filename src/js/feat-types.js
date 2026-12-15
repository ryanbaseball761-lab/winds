/* =====================================================================
   AIRCRAFT GUIDES AND TYPE LESSONS (0.94)
   Every plane the story hands you gets a one-page guide (setup, takeoff, climb, cruise, descent, landing,
   common mistakes, checkride tips) and a live lesson the bridge can check: flaps set, gear up, speed held,
   autopilot on, gear down by 1,000 ft.
   Speeds are typical numbers for a medium weight. Heavier days need more: the FMS or EFB has the real ones.
   ===================================================================== */
const TYPE_GUIDES = {
 C172:{ k:'C172', who:'Chapter 1 onward', sum:`The plane you learn everything in. Forgiving, slow and honest.`,
  setup:`Mixture rich, fuel selector BOTH, flaps up (or 10° for a short strip).`,
  to:`Full power, keep it straight with right rudder, rotate at 55 kt.`, climb:`74 kt (best rate) until you're clear, then 80-85 kt to see over the nose.`,
  cruise:`2,300-2,400 RPM, about 110 kt. Lean the mixture above 3,000 ft.`, desc:`Start down 3 nm for every 1,000 ft you need to lose. Slow to 110 kt or less before the first notch of flaps, and 85 kt or less for more.`,
  land:`Downwind 85 kt, base 70 kt with flaps 20, final 65 kt with flaps 30, 60 kt over the fence. Power to idle as you cross the numbers.`,
  oops:[`Floating down the runway because you came in 10 kt fast.`,`Forgetting to lean, then wondering why the engine runs rough at 8,000 ft.`],
  check:`Private Pilot standard (you passed it in flight school): hold altitude within 100 ft and land in the first third of the runway.`, lessons:['L3','L9','L10'] },
 G36:{ k:'G36', who:'Act 1 onward', sum:`Your first complex airplane: retractable gear, constant-speed prop, and it's fast enough to get ahead of you.`,
  setup:`Prop full forward, mixture rich, flaps up. Gear handle DOWN (it should be). Check it anyway.`,
  to:`Rotate at 70-75 kt. Once you have a positive climb and no runway left to land on: gear up.`, climb:`100-110 kt. Pull the prop back to 2,500 RPM after takeoff.`,
  cruise:`About 25 inches and 2,500 RPM gives 165-170 kt. Lean for the cruise.`, desc:`Plan early: it doesn't slow down. Pull power gently, and don't let it run past the yellow arc in bumpy air.`,
  land:`Gear down on downwind below 150 kt and SAY it out loud: "three green". Flaps full below 120 kt, final 85-90 kt, 75-80 kt over the fence.`,
  oops:[`Landing gear up. The co-pilot will shout "Check gear!" at 500 ft. Listen to her.`,`Coming in at cruise speed and running out of runway.`],
  check:`Bonanza checkout: gear up within a few seconds of liftoff and down before 1,000 ft.`, lessons:['TG36'] },
 DA62:{ k:'DA62', who:'Multi-Engine rating', sum:`Two diesel engines, two sets of everything. Smooth, quiet and easy, until one engine quits.`,
  setup:`Both engine masters on, both ECU tests done, flaps T/O (takeoff).`,
  to:`Both power levers forward together. Rotate at about 80 kt (76 with flaps APP for a short runway). Gear up once you can't land on what's left of the runway.`, climb:`Around 90 kt. Watch the blue line (about 85 kt) on the airspeed tape: that's the best speed with one engine out.`,
  cruise:`About 75% power gives 165-175 kt at 8,000-12,000 ft.`, desc:`Reduce both power levers together, slowly. Diesels don't like sudden changes.`,
  land:`Gear down on downwind, flaps APP then LDG on final, 90 kt on final and about 85 kt over the fence.`,
  oops:[`Pulling one power lever further back than the other and fighting the yaw.`,`Getting slower than the red line with one engine out. Lower the nose first.`],
  check:`Multi-Engine checkride: smooth, symmetric power and a stable approach from 1,000 ft.`, lessons:['TDA62'] },
 C208:{ k:'C208', who:'Turbine rating, Act 1-2', sum:`A turboprop pickup truck. Big wing, big prop, lands short, carries anything.`,
  setup:`Fuel condition lever to LOW IDLE for start, then HIGH IDLE before taxi. Prop full forward. Flaps 20° for takeoff.`,
  to:`Bring power up smoothly, watching torque and temperature: stop at the red line. Rotate at about 70 kt.`, climb:`105-115 kt. Flaps up by 85 kt.`,
  cruise:`Set cruise torque (not full), 1,900 RPM. About 160-170 kt at 10,000 ft.`, desc:`It descends easily and slows down easily. No rush.`,
  land:`Flaps full on final, 80-85 kt, about 75 kt over the fence. After touchdown, pull the power lever back past idle into BETA for braking.`,
  oops:[`Over-torquing on takeoff because the power lever is "just a throttle".`,`Taxiing at LOW IDLE and wondering why it won't move.`],
  check:`Turbine checkride: no limit exceedances and a short landing.`, lessons:['TC208'] },
 SF50:{ k:'SF50', who:'Jet rating, Act 2', sum:`A single-engine personal jet with a parachute. Fast, simple and easy to land too fast.`,
  setup:`Flaps TAKEOFF (50%). Autothrottle armed if your version has it. Load the flight plan into the G3000.`,
  to:`Throttle to TO, rotate at about 85 kt, gear up when climbing. Flaps up above 120 kt.`, climb:`170 kt indicated, autopilot on once you're settled. It climbs like nothing you've flown so far.`,
  cruise:`Up to FL310, about 300 kt true. Pull back to MCT (max continuous), not TO.`, desc:`Start down 3 nm per 1,000 ft, and slow to 250 kt below 10,000 ft. It doesn't want to slow down: plan it.`,
  land:`Gear down and flaps 50% at about 150 kt, flaps 100% on final. Vref is on the airspeed tape: usually near 90 kt. No reversers, so touch down on speed.`,
  oops:[`Arriving at 140 kt on a 5,000 ft runway. Slow down early.`,`Leaving the power at TO in the climb and overheating the engine.`],
  check:`Jet checkride: 250 kt below 10,000 ft, a stable approach, and touchdown within 10 kt of Vref.`, lessons:['TSF50'] },
 CJ4:{ k:'CJ4', who:'Jet and Multi-Engine ratings, Act 3', sum:`A real business jet: two engines, an FMS that does a lot for you, and a lot to set up before you move.`,
  setup:`In the FMS: route, PERF INIT, then TOLD for takeoff speeds (V1, VR, V2). Flaps 15°.`,
  to:`Thrust levers to TO. At VR (usually 105-115 kt) rotate to about 10° nose up. Gear up, flaps up at V2+20.`, climb:`240 kt, then Mach 0.64 when it switches over. Autopilot and FLC or VNAV.`,
  cruise:`FL350-450, Mach 0.70-0.72.`, desc:`Let VNAV plan the descent, or use 3 nm per 1,000 ft. 250 kt below 10,000 ft. Speedbrakes if you're high.`,
  land:`Set Vref in TOLD (about 110-125 kt). Gear down and flaps 15° at the final approach fix, flaps 35° when you're on the glide path. Fly Vref+5 to the flare.`,
  oops:[`Skipping TOLD and having no V-speeds on the tape.`,`High and fast on final because the descent started late.`],
  check:`Jet checkride: VNAV or a stable manual descent, speed within 5 kt on final.`, lessons:['TCJ4'] },
 B38M:{ k:'B38M', who:'Airline Transport Pilot, Act 4', sum:`The 737 MAX. Everything is bigger, slower to respond, and set up in the FMC before you push back.`,
  setup:`FMC: route, PERF INIT, TAKEOFF page for V-speeds. Flaps 5. Autobrake RTO. Trim set to the green band.`,
  to:`N1 / TOGA. "V1... rotate": smoothly to 15° nose up at about 2-3° per second. Positive rate: gear up. Flaps up on schedule as speed builds.`, climb:`250 kt below 10,000 ft, then about 280 kt / Mach 0.78. LNAV and VNAV.`,
  cruise:`FL350-390, Mach 0.78-0.79.`, desc:`VNAV plans it. Below 10,000 ft at 250 kt. Speedbrake if you're high: don't dive.`,
  land:`Flaps 30, autobrake 2, speedbrake ARMED. Fly Vref30+5 (about 140-150 kt). Gear down at about 2,000 ft. Flare gently at 20-30 ft.`,
  oops:[`Flaps out above their speed limit: check the placard on the panel.`,`Chasing the glide path with big pitch changes. Small, slow corrections.`],
  check:`ATP checkride: stable by 1,000 ft (gear down, flaps 30, on speed), gentle touchdown.`, lessons:['TB38M'] },
 A320:{ k:'A320', who:'Airline Transport Pilot, Act 4', sum:`The Airbus. The flight computer flies it; you tell the computer what to do through the FCU.`,
  setup:`MCDU: INIT, F-PLN, PERF. CONF 1+F. On the FCU, a knob PUSHED in is "managed" (the computer) and PULLED out is "selected" (you).`,
  to:`Thrust levers to FLX or TOGA. Rotate at VR (about 140-150 kt). Positive climb: gear up. At thrust reduction altitude, "LVR CLB" flashes: thrust levers back to CLB.`, climb:`Managed speed: 250 kt below 10,000 ft, then about 290 kt / Mach 0.78.`,
  cruise:`FL350-390, Mach 0.78.`, desc:`Managed descent from the top-of-descent marker. 250 kt below 10,000 ft.`,
  land:`CONF FULL, autobrake LO or MED, ground spoilers armed. Speed managed (Vapp about 130-140 kt). At 20 ft "RETARD": thrust levers to idle.`,
  oops:[`Leaving the thrust levers in FLX after takeoff.`,`Pulling a knob when you meant to push it, and the plane stops following the route.`],
  check:`ATP checkride: stable by 1,000 ft, thrust to idle at RETARD, touchdown in the zone.`, lessons:['TA320'] },
 A321:{ k:'A321', who:'Act 4', sum:`A longer A320. Same cockpit, more weight, more speed on approach, more care with the tail on landing.`,
  setup:`Same as the A320. Takeoff speeds are higher: let the MCDU work them out.`, to:`VR is usually 150-160 kt. Rotate smoothly: the tail is long.`, climb:`Same as the A320.`, cruise:`Mach 0.78.`, desc:`Start a little earlier than the A320: it's heavier.`,
  land:`CONF FULL, Vapp about 140-145 kt. Don't over-flare: tail strikes are easy in the 321.`, oops:[`Pitching up too much in the flare.`], check:`Same as the A320.`, lessons:['TA320'] },
 B748:{ k:'B748', who:'Act 5 finale', sum:`The 747-8. Four engines, huge momentum, and you sit three stories above the main wheels.`,
  setup:`FMC as in the 737: route, PERF, TAKEOFF speeds. Flaps 10 or 20. Autobrake RTO. Check the trim.`,
  to:`TOGA, rotate at VR (about 155-170 kt) slowly: 2° per second. Gear up on a positive climb. Flaps up on schedule.`, climb:`250 kt below 10,000 ft, then 320 kt / Mach 0.85.`,
  cruise:`FL350-410, Mach 0.85.`, desc:`Start early. It takes a long time to slow down and won't descend and slow at once.`,
  land:`Flaps 30, autobrake 2-3, speedbrake armed, Vref30+5 (about 150-160 kt). Start the flare at about 30 ft: the wheels are much lower than you are.`,
  oops:[`Flaring at 60 ft because the runway looks close. You're higher than you think.`,`Late descent: arriving at the airport at 15,000 ft and 300 kt.`],
  check:`The finale: stable by 1,000 ft and a landing nobody aboard will forget.`, lessons:['TB748'] },
 A5:{ k:'A5', who:'Seaplane rating', sum:`A small amphibian. Water landings, beach landings, and it reminds you to check the gear.`,
  setup:`Gear UP for water, DOWN for a runway. The plane tells you which: say it out loud anyway.`, to:`On water: full power, pull back to get up "on the step", then ease forward. Rotate about 45 kt.`, climb:`About 65 kt.`,
  cruise:`About 85-95 kt.`, desc:`Slow and gentle.`, land:`On water: gear UP, about 55 kt, gentle descent of 100-200 fpm and hold the nose slightly up until you touch.`,
  oops:[`Landing on water with the gear down. It flips.`,`Glassy water: you can't judge height. Set up a slow, steady descent and wait.`], check:`Seaplane checkride: a gentle water landing with the gear up.`, lessons:[] },
};
function guideFor(k){ if(TYPE_GUIDES[k]) return TYPE_GUIDES[k]; const c=(AC[k]||{}).cls; return c==='airliner'?TYPE_GUIDES.A320 : c==='widebody'?TYPE_GUIDES.B748 : c==='jet'?TYPE_GUIDES.CJ4 : c==='turbo'?TYPE_GUIDES.C208 : c==='twin'?TYPE_GUIDES.DA62 : c==='hp'?TYPE_GUIDES.G36 : c==='amph'?TYPE_GUIDES.A5 : TYPE_GUIDES.C172; }
function guideHTMLFor(k, full){ const g=guideFor(k); const n=(AC[k]||{}).n||k; const sameGuide=g.k!==k && AC[g.k] ? `<p class="small muted">No guide for this exact type yet, so here's the ${esc(AC[g.k].n)}. It flies much the same.</p>` : '';
  const row=(t,v)=>v?`<div class="tg-row"><dt>${t}</dt><dd>${esc(v)}</dd></div>`:'';
  return `<article class="tg"><header><p class="tg-who">${esc(g.who)}</p><h3>${esc(n)}</h3><p>${esc(g.sum)}</p></header>${sameGuide}<dl>${row('Before you move',g.setup)}${row('Takeoff',g.to)}${row('Climb',g.climb)}${row('Cruise',g.cruise)}${row('Descent',g.desc)}${row('Landing',g.land)}</dl>
    ${full?`<div class="tg-oops"><b>What goes wrong</b><ul>${g.oops.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div><p class="small"><b>Checkride:</b> ${esc(g.check)}</p>${g.lessons.length?`<p>${g.lessons.filter(id=>LESSONS.some(l=>l.id===id)).map(id=>`<button class="btn sm" data-act="tg-lesson" data-id="${id}">Practice: ${esc(LESSONS.find(l=>l.id===id).n)}</button>`).join(' ')}</p>`:''}`:''}
    <p class="tiny muted">Typical speeds for a medium weight. Your FMS or EFB has the real numbers for today's load.</p></article>`; }
function typesView(){ const st=S.st; const order=['C172','G36','DA62','C208','SF50','CJ4','B38M','A320','A321','B748','A5']; const flown=new Set((st.log||[]).map(l=>l.ac)); const sel=S.tgSel&&TYPE_GUIDES[S.tgSel]?S.tgSel:order.find(k=>!flown.has(k)&&TYPE_GUIDES[k])||'C172';
  return `<main class="wrap stack fade tg-page"><div class="tg-grid"><nav class="tg-list" aria-label="Aircraft">${order.filter(k=>AC[k]).map(k=>`<button class="${k===sel?'on':''}" data-act="tg-sel" data-k="${k}"><b>${esc(AC[k].n)}</b><span>${esc(TYPE_GUIDES[k].who)}</span>${flown.has(k)?'<i>flown</i>':''}</button>`).join('')}</nav><section class="panel">${guideHTMLFor(sel,true)}</section></div></main>`; }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="tg-sel"]'); if(b){ S.tgSel=b.dataset.k; render(); return; } const l=e.target.closest('[data-act="tg-lesson"]'); if(l&&S.st){ const A=acad(S.st); A.cur=l.dataset.id; A.step=0; try{ twSheetClose(); }catch(_){} S.view='academy'; save(); render(); } });

/* the guide on the flight page, and a nudge the first time you fly a new type */
AFTER_RENDER.push(function guideOnFlight(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||S.showResult) return; const m=document.querySelector('main'); if(!m||m.querySelector('.tg-btn')) return; const k=a.job.ac; if(!AC[k]) return; const first=!(st.log||[]).some(l=>l.ac===k);
  const h=`<div class="tg-btn ${first?'first':''}">${first?`<span><b>First time in the ${esc(AC[k].n)}?</b> Two minutes with the guide saves a go-around.</span>`:''}<button class="btn sm ${first?'primary':''}" data-act="tg-open" data-k="${k}">How to fly the ${esc(AC[k].n)}</button></div>`;
  const anchor=m.querySelector('section.panel'); if(anchor) anchor.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('afterbegin',h); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="tg-open"]'); if(!b) return; twSheet(`How to fly the ${(AC[b.dataset.k]||{}).n||b.dataset.k}`, guideHTMLFor(b.dataset.k,true)); });

/* ---- type lessons the bridge can check ---- */
const X8=s=>s.ext||{}; const flapsSet=s=>{ const f=X8(s).flaps; return f ? f.handle>0 : true; }; const gearUp=s=>{ const g=X8(s).gear; return g ? !g.down : s.position.aglFt>400; }; const gearDown=s=>{ const g=X8(s).gear; return g ? g.down : true; }; const apOn=s=>X8(s).autopilot!=null ? !!X8(s).autopilot : true; const flapsFull=s=>{ const f=X8(s).flaps; return f ? f.left>=60||f.handle>=3 : true; };
const air=s=>!s.motion.onGround;
function typeLesson(id, ac, n, min, why, setup, spec){ const T=TYPE_GUIDES[ac]; const fixed=['C208','C172','C152','XCUB','NXCUB','SAVAGE','DHC6','PC6','BEAVER'].includes(ac);
  const steps=[
    {t:`On the runway: ${spec.toCfg}`, check:s=>s.motion.onGround && flapsSet(s) && s.motion.ias>15, live:`Rolling with flaps set`},
    {t:fixed?`Rotate at about ${spec.vr} kt and climb away.`:`Rotate at about ${spec.vr} kt. Once you're climbing: gear up.`, check:s=>air(s) && s.motion.vsFpm>300 && (fixed||gearUp(s)), live:fixed?`Climbing`:`Climbing, gear up`},
    {t:`Hold ${spec.climbTxt} for 45 seconds.`, check:(s,x,m)=>hold(m,'cl'+id, air(s) && s.motion.ias>=spec.climb[0] && s.motion.ias<=spec.climb[1] && s.motion.vsFpm>200, 45), live:`Holding climb speed`},
    spec.ap?{t:`Autopilot on, and let it fly for a minute.`, check:(s,x,m)=>hold(m,'ap'+id, air(s)&&apOn(s), 60), live:`Autopilot flying`}:{t:`Level off and fly straight for a minute within 100 ft.`, check:(s,x,m)=>{ m.alt=m.alt??s.position.altFt; if(Math.abs(s.position.altFt-m.alt)>100) m.alt=s.position.altFt; return hold(m,'lv'+id, air(s)&&Math.abs(s.motion.vsFpm)<200, 60); }, live:`Level`},
    {t:`Come back and set up to land: ${spec.landCfg}. ${fixed?'On speed':'Gear down and on speed'} by 1,000 ft above the ground.`, check:s=>air(s) && s.position.aglFt<1000 && s.position.aglFt>200 && (fixed||gearDown(s)) && s.motion.ias<=spec.vapp+15 && s.motion.ias>=spec.vapp-10, live:`Stable at 1,000 ft`},
    {t:`Land gently (under 300 fpm) and stop on the runway.`, check:(s,x,m)=>{ if(air(s)) m.lastVs=s.motion.vsFpm; return s.motion.onGround && s.motion.gs<20 && (m.lastVs==null || m.lastVs>-400); }, live:`Down and stopped`} ];
  LESSONS.push({id, n, lvl:'Type training', min, icon:'', setup, why, steps, tips:T?T.oops:[], real:T?T.check:'' }); }
typeLesson('TG36','G36','The Bonanza: gear and prop',25,`Your first retractable. The whole lesson is about remembering the gear, both ways.`,`Free flight: Beechcraft Bonanza G36 at TNCM runway 10, clear skies.`,{toCfg:`prop full forward, mixture rich, flaps up, then full power.`, vr:75, climb:[95,115], climbTxt:`100-110 kt`, ap:false, landCfg:`gear down, flaps full, about 85 kt`, vapp:85});
typeLesson('TDA62','DA62','The DA62: two engines, one hand',25,`Twins are easy until they aren't. Smooth, matched power levers and a stable approach are the whole job.`,`Free flight: Diamond DA62 at TNCM runway 10.`,{toCfg:`flaps T/O, both power levers forward together.`, vr:80, climb:[85,105], climbTxt:`about 90 kt`, ap:true, landCfg:`gear down, flaps LDG, about 85 kt`, vapp:85});
typeLesson('TC208','C208','The Caravan: flying a turboprop',25,`Torque, condition lever and beta. Once you've got those three, the Caravan is the easiest plane in the game.`,`Free flight: Cessna 208B Grand Caravan EX at TNCM runway 10. Condition lever at HIGH IDLE.`,{toCfg:`flaps 20, condition HIGH IDLE, power up smoothly watching torque.`, vr:70, climb:[100,120], climbTxt:`105-115 kt`, ap:true, landCfg:`flaps full, about 85 kt`, vapp:85});
typeLesson('TSF50','SF50','The Vision Jet: slowing down',30,`Your first jet. The hard part isn't speed, it's getting rid of it before you land.`,`Free flight: Cirrus Vision Jet G2 at TNCM runway 10.`,{toCfg:`flaps TAKEOFF (50%), throttle to TO.`, vr:85, climb:[160,180], climbTxt:`170 kt`, ap:true, landCfg:`gear down, flaps 100%, about 90 kt`, vapp:90});
typeLesson('TCJ4','CJ4','The CJ4: FMS to touchdown',35,`A proper two-engine jet. Set the FMS up before you move, and the airplane rewards you.`,`Free flight: Cessna Citation CJ4 at TNCM runway 10 with a short flight plan to TFFJ or TQPF. Fill in PERF INIT and TOLD.`,{toCfg:`flaps 15, V-speeds set in TOLD, thrust TO.`, vr:105, climb:[225,255], climbTxt:`240 kt`, ap:true, landCfg:`gear down, flaps 35, Vref+5 (about 115 kt)`, vapp:115});
typeLesson('TB38M','B38M','The 737: a stable approach',40,`Airliners are about planning. If you're stable at 1,000 ft, the landing almost does itself.`,`Free flight: Boeing 737 MAX 8 at TNCM runway 10 with a short flight plan. FMC set up, flaps 5, autobrake RTO.`,{toCfg:`flaps 5, autobrake RTO, N1/TOGA.`, vr:145, climb:[230,260], climbTxt:`250 kt (below 10,000 ft)`, ap:true, landCfg:`flaps 30, autobrake 2, speedbrake armed, about 145 kt`, vapp:145});
typeLesson('TA320','A320','The A320: managed and selected',40,`Push for managed, pull for selected. Get that into your fingers and the Airbus is a pleasure.`,`Free flight: Airbus A320neo at TNCM runway 10 with a short flight plan. MCDU set up, CONF 1+F.`,{toCfg:`CONF 1+F, thrust levers to FLX or TOGA.`, vr:142, climb:[230,260], climbTxt:`250 kt managed (below 10,000 ft)`, ap:true, landCfg:`CONF FULL, autobrake LO, about 135 kt managed`, vapp:135});
typeLesson('TB748','B748','The 747: the flare from up high',45,`The 747 lands like a 737 if you remember one thing: start the flare at 30 ft, not when the runway looks close.`,`Free flight: Boeing 747-8 at a long runway (TNCM is tight; try TBPB Barbados or KMIA). FMC set up, flaps 10 or 20.`,{toCfg:`flaps 10 or 20, autobrake RTO, TOGA.`, vr:165, climb:[230,260], climbTxt:`250 kt (below 10,000 ft)`, ap:true, landCfg:`flaps 30, autobrake 2, about 155 kt`, vapp:155});

document.head.insertAdjacentHTML('beforeend', `<style>
.tg-grid{display:grid;grid-template-columns:260px 1fr;gap:18px;align-items:start}@media (max-width:760px){.tg-grid{grid-template-columns:1fr}}
.tg-list{display:flex;flex-direction:column;gap:4px}.tg-list button{text-align:left;border:1px solid var(--line);background:none;color:inherit;padding:10px 12px;border-radius:6px;cursor:pointer;display:grid;gap:2px;position:relative}.tg-list button span{font-size:12px;color:var(--muted)}.tg-list button i{position:static;justify-self:start;font-style:normal;font-size:11px;color:var(--muted)}.tg-list button i::before{content:'✓ '}.tg-list button.on{border-color:var(--amb,#c8962a);background:rgba(200,150,42,.08)}
.tg header h3{margin:2px 0 6px;font-size:26px}.tg-who{margin:0;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.tg dl{margin:14px 0}.tg-row{display:grid;grid-template-columns:140px 1fr;gap:14px;padding:9px 0;border-top:1px solid var(--line)}.tg-row dt{font-weight:700}.tg-row dd{margin:0}@media (max-width:560px){.tg-row{grid-template-columns:1fr;gap:2px}}
.tg-oops{background:rgba(200,80,60,.08);border-left:3px solid #c8503c;padding:10px 14px;margin:12px 0}.tg-oops ul{margin:6px 0 0;padding-left:18px}
.tg-btn{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 0}.tg-btn.first{padding:12px 14px;border:1px dashed var(--amb,#c8962a);border-radius:6px}
</style>`);
/* a new plane in the next chapter gets a pointer to its guide */
AFTER_RENDER.push(function guideOnStory(){ const st=S.st; if(!st || S.view!=='story' || (S.storyTab&&S.storyTab!=='chapter')) return; const m=document.querySelector('main'); if(!m || m.querySelector('.tg-story')) return; const nx=mainChapters().find(c=>!st.story.done[c.id]); const k=nx&&nx.ac&&nx.ac[0]; if(!k||!AC[k]||(st.log||[]).some(l=>l.ac===k)) return;
  const go=m.querySelector(`[data-act="story-go"][data-id="${nx.id}"], [data-act="accept-story"][data-id="${nx.id}"]`); const h=`<p class="tg-story small" style="margin:10px 0 0">New plane in this chapter. <button class="btn sm ghost" data-act="tg-open" data-k="${k}">How to fly the ${esc(AC[k].n)}</button></p>`; if(go) go.parentElement.insertAdjacentHTML('afterend',h); });
/* types that used to borrow a guide that didn't fit them (the A330 got the 747's four engines, the DC-3 got the DA62's diesels,
   the Goose got the little ICON A5) */
Object.assign(TYPE_GUIDES, {
 A333:{ k:'A333', who:'Airline Transport Pilot', sum:`The A330: two big engines, the same Airbus cockpit logic as the A320, and a lot more airplane behind you.`,
  setup:`MCDU: INIT, F-PLN, PERF. CONF 1+F or 2. Managed (pushed) vs selected (pulled) works exactly as in the A320.`,
  to:`FLX or TOGA. Rotate at VR (about 150-160 kt) smoothly: it's long. Positive climb: gear up. "LVR CLB" at thrust reduction: levers to CLB.`, climb:`250 kt below 10,000 ft, then about 300 kt / Mach 0.82.`,
  cruise:`FL350-410, Mach 0.82.`, desc:`Managed descent from the top-of-descent marker. It's heavy: start on time, not late.`,
  land:`CONF FULL, autobrake LO or MED, ground spoilers armed. Vapp about 135-145 kt. "RETARD" at 20 ft: thrust idle.`,
  oops:[`Descending late and fighting to slow down with a heavy widebody.`,`Over-flaring a long fuselage.`], check:`Same standard as the A320: stable by 1,000 ft, touchdown in the zone.`, lessons:['TA320'] },
 DC3:{ k:'DC3', who:'Multi-Engine and Instrument ratings', sum:`A 1930s airliner: two radial engines, a tailwheel, and no computer to help you.`,
  setup:`Mixtures rich, props full forward, cowl flaps open for the ground. Tailwheel lock on for takeoff. Start one engine at a time.`,
  to:`Ease the throttles up together, keep it straight with rudder, raise the tail at about 60 kt and let it lift off near 85 kt.`, climb:`About 105-110 kt, power and props back to climb settings.`,
  cruise:`About 150 kt at 6,000-8,000 ft. Lean the mixtures and close the cowl flaps.`, desc:`Plan it early and reduce power gradually so the radials cool slowly.`,
  land:`Gear down on downwind, flaps on base, about 85 kt on final. Wheel landing or three-point, then keep it straight: it's a tailwheel twin.`,
  oops:[`Big power changes that shock-cool the engines.`,`Letting the tail swing on rollout.`], check:`Multi-Engine standard: symmetric power and a stable approach.`, lessons:['TDA62'] },
 GOOSE:{ k:'GOOSE', who:'Multi-Engine and Seaplane', sum:`A 1930s twin-engine flying boat. Runways and water, two radials, and a hull that wants a careful touch.`,
  setup:`Gear UP for water, DOWN for a runway. Say which out loud. Mixtures rich, props forward.`,
  to:`On water: power up together, yoke back to get on the step, then ease forward and let it fly at about 70 kt.`, climb:`About 100 kt.`,
  cruise:`About 145 kt. Lean the mixtures.`, desc:`Gentle and early. Keep the engines warm.`,
  land:`On water: gear UP, about 80 kt, a steady 100-200 fpm until the hull touches. On a runway: gear DOWN and three green.`,
  oops:[`Landing on water with the wheels down.`,`Glassy water: set a steady descent and wait for it.`], check:`Seaplane standard: a gentle water landing with the gear up.`, lessons:['TDA62'] },
 KA350:{ k:'KA350', who:'Turbine, Multi-Engine and Instrument ratings', sum:`A twin turboprop business plane: two PT6s, pressurized, and flown like a small airliner.`,
  setup:`Condition levers to LOW IDLE for start, HIGH IDLE to taxi. Props forward. Flaps APPROACH for a short runway, else up.`,
  to:`Power levers up together to takeoff torque, watching ITT. Rotate at about 100 kt. Gear up with a positive climb.`, climb:`About 160 kt, then cruise climb.`,
  cruise:`FL240-FL300, about 300 kt true.`, desc:`3 nm per 1,000 ft, 250 kt below 10,000 ft.`,
  land:`Gear down, flaps APPROACH then DOWN, Vref about 105 kt. Props forward, then beta and reverse on the rollout.`,
  oops:[`Uneven power levers and a yaw you have to fight.`,`Forgetting the props before landing.`], check:`Turbine standard: no limit exceedances and a short landing.`, lessons:['TC208'] }
});
TYPE_GUIDES.DHC6=Object.assign({}, TYPE_GUIDES.KA350, { k:'DHC6', sum:`The Twin Otter: two PT6s, a fixed gear and a big wing. Unpressurized, slow and happy on very short runways.`, cruise:`About 150 kt at 6,000-10,000 ft. It isn't pressurized.`, land:`Flaps full on short final, about 75 kt, aim for the numbers, then beta to stop.`, to:`Power up together, rotate at about 75 kt.`, climb:`About 100 kt.` });
/* backcountry types got the Cessna 172 page ("it flies much the same"); a taildragger on a 600 ft strip doesn't */
TYPE_GUIDES.XCUB={ k:'XCUB', who:'Bush strips', sum:`A STOL backcountry airplane: huge wing, big tires, and it lands in less space than a tennis court. The XCub and Savage are taildraggers; the NXCub has a nosewheel.`,
  setup:`Flaps as the strip needs (often 1 notch for takeoff). Mixture rich. Taildraggers: stick back for taxi to keep the tail planted.`,
  to:`Full power, keep it straight with your feet, let the tail come up, and it lifts off at about 40 kt.`, climb:`About 60-70 kt for the steep climb out.`,
  cruise:`About 100 kt. Lean above 3,000 ft.`, desc:`Plan to arrive slow. These airplanes are draggy and slow down fast.`,
  land:`Full flaps, about 50 kt on short final, power to control the descent. Touch down on the first stripe and use your feet until it stops.`,
  oops:[`Lazy feet after touchdown in a taildragger: it swaps ends.`,`Arriving fast and floating past the whole strip.`], check:`Short-field standard: touch down near your aim point and stop well within the strip.`, lessons:[] };
(function(){ const g=guideFor; guideFor=function(k){ if(TYPE_GUIDES[k]) return TYPE_GUIDES[k]; const c=(AC[k]||{}).cls; if(c==='stol' && k!=='PC6') return TYPE_GUIDES.XCUB; if(k==='BEAVER') return TYPE_GUIDES.XCUB; if(k==='PC6') return TYPE_GUIDES.C208; if(k==='DHC6') return TYPE_GUIDES.DHC6; return g.apply(this, arguments); }; })();
TYPE_GUIDES.ES30={ k:'ES30', who:'Airline Transport Pilot', sum:`An experimental electric-hybrid regional airliner: 30 seats, quiet, and a short range on batteries alone.`,
  setup:`Check battery charge before anything else: you need at least 20% left on landing. Flaps for takeoff, systems per its EFB.`,
  to:`Power up smoothly and rotate at about 110 kt.`, climb:`About 160 kt.`, cruise:`About 200 kt, low and short: watch the battery, not the fuel.`,
  desc:`Plan the descent early; it's a heavy airplane with long wings.`, land:`Flaps full, about 105 kt on final, a stable approach and a firm-but-gentle touchdown.`,
  oops:[`Running the batteries below the reserve on a long leg.`], check:`ATP standard: stable by 1,000 ft.`, lessons:[] };
/* the 152 and the DA40 used to borrow the 172's page: wrong speeds for the 152, and a mixture lever the diesel DA40 doesn't have */
Object.assign(TYPE_GUIDES, {
 C152:{ k:'C152', who:'Chapter 1 onward', sum:`The two-seat trainer: lighter and slower than the 172, and it feels every gust.`,
  setup:`Mixture rich, fuel shutoff valve ON, flaps up (or 10° for a short strip). Carb heat cold for takeoff.`,
  to:`Full power, keep it straight with right rudder, rotate at about 50 kt.`, climb:`67 kt (best rate) until you're clear, then 75-80 kt to see over the nose.`,
  cruise:`About 2,400 RPM for 90-95 kt. Lean the mixture above 3,000 ft.`, desc:`Start down 3 nm for every 1,000 ft you need to lose. Flaps only below 85 kt.`,
  land:`Downwind 75-80 kt, base 65-70 kt with flaps 20, final 60-65 kt with flaps 30, about 55 kt over the fence. Carb heat on when you pull the power back.`,
  oops:[`Fighting a gusty crosswind with too little rudder: the 152 gets pushed around.`,`Coming in 10 kt fast and floating halfway down the runway.`],
  check:`Private Pilot standard (you passed it in flight school): hold altitude within 100 ft and land in the first third of the runway.`, lessons:['L3','L9','L10'] },
 DA40:{ k:'DA40', who:'Chapter 1 onward', sum:`A diesel single with long glider-like wings. One power lever: the engine computer handles the rest.`,
  setup:`No mixture or prop lever: the FADEC runs the engine. Fuel pump on, flaps T/O, and run the ECU test before you take the runway.`,
  to:`Full power, keep it straight with right rudder, rotate at about 59 kt.`, climb:`72 kt (best rate), flaps up once you're climbing.`,
  cruise:`Set about 75-90% load for 125-130 kt. Nothing to lean.`, desc:`Start down early: it's slippery and hard to slow. T/O flaps below 108 kt, landing flaps below 91 kt.`,
  land:`Final about 73 kt with flaps LDG. Those long wings float in ground effect, so get the speed right and be patient in the flare.`,
  oops:[`Arriving 5-10 kt fast and floating the length of the runway.`,`Reaching for a mixture lever that isn't there instead of flying the airplane.`],
  check:`Private Pilot standard (you passed it in flight school): hold altitude within 100 ft and land in the first third of the runway.`, lessons:['L3','L9','L10'] },
});
/* the PC-6, PC-12 and TBM used to borrow the Caravan's page, with the Caravan's speeds (rotate at 70 kt, cruise at 165 kt) */
Object.assign(TYPE_GUIDES, {
 PC6:{ k:'PC6', who:'Turbine rating', sum:`A turbine taildragger built for strips nobody else can use. Huge flaps, a big prop and beta to stop.`,
  setup:`Start on the condition lever per the checklist, then prop full forward. Flaps about 20° for a short strip. Stick back while you taxi to keep the tail down.`,
  to:`Power up smoothly, watching torque and temperature, keep it straight with your feet, raise the tail and it lifts off near 50 kt.`, climb:`About 70-80 kt.`,
  cruise:`About 110-120 kt. Set cruise torque and pull the prop back a little.`, desc:`It slows down quickly with power off. Plan to arrive slow.`,
  land:`Full flaps, 55-60 kt on final, touch down on the first stripe, then pull the power lever into BETA and use your feet until it stops.`,
  oops:[`Lazy feet after touchdown: a taildragger swaps ends.`,`Over-torquing because short strips make you want all of it.`],
  check:`Turbine checkride: no limit exceedances and a short landing.`, lessons:['TC208'] },
 PC12:{ k:'PC12', who:'Turbine and Instrument ratings', sum:`A pressurized single turboprop that flies like a small airliner. One engine, a lot of airplane.`,
  setup:`Follow the start checklist on the condition lever, flaps 15° for takeoff, pressurization set for your cruise altitude.`,
  to:`Bring the power up smoothly and watch torque. Lots of right rudder. Rotate at about 85-90 kt.`, climb:`About 120-130 kt in the climb. Check the cabin altitude as you go up.`,
  cruise:`FL250-280 for about 270-280 kt.`, desc:`Plan it early: about 3 nm per 1,000 ft. Keep it under the barber pole.`,
  land:`Flaps 40 on final at about 95-100 kt, about 85 kt over the fence. Power lever to BETA after touchdown.`,
  oops:[`Forgetting the pressurization until the cabin altitude warning goes off.`,`Over-torquing on takeoff because the power lever feels like a throttle.`],
  check:`Turbine checkride: no limit exceedances, stable by 500 ft and a landing in the zone.`, lessons:['TC208'] },
 TBM:{ k:'TBM', who:'Turbine and Instrument ratings', sum:`The fastest single turboprop you'll fly. Very fast, very torquey, and it'll get ahead of you.`,
  setup:`Start per the checklist, flaps T/O, trim set for takeoff, pressurization on.`,
  to:`Bring the power up smoothly: the torque pulls hard left, so lead with right rudder. Rotate at about 90 kt.`, climb:`About 125 kt for best rate, 170 kt cruise climb once clear.`,
  cruise:`FL280-310 for about 300-320 kt.`, desc:`It's slippery: start down early and slow down before the gear and flaps. Gear below 178 kt.`,
  land:`Gear down, flaps LDG, final about 85-90 kt. Power lever to idle in the flare, then BETA on the ground.`,
  oops:[`Running out of right rudder on the takeoff roll.`,`Arriving at pattern speed 50 kt too fast because it never wants to slow down.`],
  check:`Turbine checkride: no limit exceedances, stable by 500 ft and a landing in the zone.`, lessons:['TC208'] },
});
/* the Beaver used to borrow the XCub's page (lifts off at 40 kt, "the NXCub has a nosewheel") */
Object.assign(TYPE_GUIDES, {
 BEAVER:{ k:'BEAVER', who:'Bush strips and floats', sum:`A radial-engine bush legend: six seats, a big round engine and a lot of torque. On floats it lands on water.`,
  setup:`Mixture rich, prop full forward, fuel on the front tank, flaps to the takeoff setting (you pump them down by hand). On floats: water rudders up before the takeoff run.`,
  to:`Ease the power up, lots of right rudder for the torque, let the tail come up and it lifts off near 55 kt.`, climb:`About 70-80 kt, then reduce to climb power and RPM.`,
  cruise:`About 105-110 kt. Lean the mixture and keep an eye on the cylinder temperatures.`, desc:`Reduce power gradually so the radial cools slowly.`,
  land:`Full flaps, about 60 kt on final. On land a three-point touchdown and busy feet; on water a nose-slightly-up attitude and a steady 100-200 fpm.`,
  oops:[`Not enough right rudder on the takeoff roll.`,`Chopping the power and shock-cooling the radial.`],
  check:`Short-field standard: touch down near your aim point and stop well within the strip.`, lessons:[] },
});
