/* ===================== THINGS THAT HAPPEN IN THE AIR (0.68) =====================
   All of these need MSFS live; without it nothing fires and nothing is lost.
   - ATC instructions on ordinary flights: a heading for traffic, a new altitude. Fly them.
   - Failures: an oil pressure warning or an electrical problem. Get it on the ground in time.
   - Intercepts: on a network run while you're hot, the Coast Guard comes up alongside.
   - Fuel lies: on some of Castillo's flights the fuel load is short. Check the slip before you go.
   - Contraband weight: what you carry for Castillo weighs something, and you're told what.
   - Night runs are checked against the sim's own clock.
   - Approaches are graded: stable by 500 ft, or not.
   - A customs search plays out as a short scene. */

/* ---------- new order types: heading, altitude, land within N minutes ---------- */
/* judgeOrder (flight-orders.js) hands these three kinds here */
function judgeOrderMore(a, o, s){
  const now=Date.now(), el=(now-o.t0)/1000, rec=simRecFor(a), landed=!!(rec && rec.touchdown && rec.touchdown.t>o.t0) || s.motion.onGround;
  const hold=(cond, need)=>{ if(cond){ o.okSince=o.okSince||now; if((now-o.okSince)/1000>=need) return 'ok'; } else o.okSince=null; return null; };
  if(o.k==='heading'){ if(landed) return 'fail'; const d=Math.abs(((s.position.hdg-o.hdg+540)%360)-180); const r=hold(d<=(o.tol||15), o.sec||90); if(r) return r; return (!o.okSince && el>(o.within||75)) || el>ORDER_LIMIT_SEC ? 'fail' : null; }
  if(o.k==='altitude'){ if(landed) return 'fail'; const d=Math.abs((s.position.altFt||0)-o.alt); const r=hold(d<=(o.tol||200), o.sec||45); if(r) return r; return (!o.okSince && el>(o.within||180)) || el>ORDER_LIMIT_SEC ? 'fail' : null; }
  if(o.k==='landwithin'){ if(landed) return el/60<=o.min ? 'ok' : 'fail'; return el/60>o.min+0.5 ? 'fail' : null; }
  return null; }
/* the live readout on the order chip for those kinds (orderChipHTML calls this) */
function orderChipExtra(o){ if(o.state!=='active') return '';
  let extra=''; const s=S.sim; if(o.k==='heading' && s&&s.position) extra=` · now ${String(Math.round(s.position.hdg)).padStart(3,'0')}°`; if(o.k==='altitude' && s&&s.position) extra=` · now ${Math.round(s.position.altFt||0).toLocaleString()} ft`;
  if(o.k==='landwithin'){ const left=Math.max(0, Math.round(o.min*60-(Date.now()-o.t0)/1000)); extra=` · ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left`; }
  return extra; }

/* ---------- what each flight might throw at you ---------- */
function fevHash(id){ let h=2166136261; for(const ch of String(id)) { h^=ch.charCodeAt(0); h=Math.imul(h,16777619)>>>0; } return h/4294967296; }
function fevPlan(a){ if(a.fev) return a.fev; const j=a.job, c=crime(S.st), r=fevHash(j.id+'|fev'), d=diff();
  let type=null;
  if(j.kind==='gen' && !j.practice){
    const failP = d==='casual'?0 : d==='expert'?0.12 : 0.05;
    if(j.network && c.on && c.heat>=50 && r<0.3) type='intercept';
    else if(r<failP && ['ga','stol','hp','bush','amph'].includes((AC[j.ac]||{}).cls) && j.ac!=='GOOSE') type='failure';   /* the oil-line / alternator failure is a single-piston story */
    else if(r<failP+0.35) type = fevHash(j.id+'|atc')<0.5 ? 'atc-hdg' : 'atc-alt';
  }
  a.fev={type, done:false}; return a.fev; }

function callsign(){ const st=S.st; const co=st.company&&st.company.name ? st.company.name.split(' ')[0] : 'Coral Wing'; const n=String((st.pilot&&st.pilot.name||'X').length*7+21); return `${co} ${n}`; }
const R10=x=>Math.round(x/10)*10;

function fevFire(a){ const s=S.sim, f=a.fev, cs=callsign(); f.done=true; save();
  if(f.type==='atc-hdg'){ const turn=fevHash(a.job.id+'|lr')<0.5?-1:1; const hdg=((R10(s.position.hdg)+turn*40)%360+360)%360||360; const h3=String(hdg).padStart(3,'0');
    showBeat(a,{who:'radio', text:`${cs}, turn ${turn<0?'left':'right'} heading ${h3}, vectors for traffic. Maintain it for one and a half minutes.`}, 'atc');
    startOrder(a,{k:'heading', hdg, tol:15, sec:90, within:75, label:`ATC: fly heading ${h3}`, atc:true, ok:{text:`${cs}, traffic no longer a factor, resume own navigation. Thanks for the help.`}, fail:{text:`${cs}, I said heading ${h3}. Traffic passed a mile off your nose.`}, who:'radio'}); }
  else if(f.type==='atc-alt'){ const alt0=s.position.altFt||0; const up = alt0<8000; const alt=Math.round((alt0+(up?1000:-1000))/500)*500; const fl=alt>=18000?`flight level ${Math.round(alt/100)}`:`${alt.toLocaleString()} feet`;
    showBeat(a,{who:'radio', text:`${cs}, ${up?'climb':'descend'} and maintain ${fl}, traffic at your altitude.`}, 'atc');
    startOrder(a,{k:'altitude', alt, tol:200, sec:45, within:180, label:`ATC: ${up?'climb':'descend'} to ${alt>=18000?'flight level '+Math.round(alt/100):alt.toLocaleString()+' ft'}`, atc:true, ok:{text:`${cs}, thanks, resume own navigation.`}, fail:{text:`${cs}, you're not at the altitude I gave you. Say intentions.`}, who:'radio'}); }
  else if(f.type==='failure'){ const kind=fevHash(a.job.id+'|fk')<0.5?'oil':'elec';
    const text = kind==='oil' ? `Oil pressure is in the yellow and falling. You have maybe twenty minutes of engine left.|Land somewhere. Anywhere with a runway.` : `The alternator light comes on. Battery only from here: you have about twenty minutes of electrics.|Find a runway.`;
    showBeat(a,{who:'self', text}, 'fail');
    startOrder(a,{k:'landwithin', min:20, label:'Land within 20 minutes', fail2:kind, ok:{text: kind==='oil'?`The mechanic finds a cracked oil line. "Another ten minutes and you'd have been swimming."`:`On the ground with the battery at nine volts. The mechanic says it was the regulator.`}, fail:{text:`You stretched it. The engine is worse for it, and so is the bill.`}}); }
  else if(f.type==='intercept'){
    showBeat(a,{who:'radio', timed:30, timedDefault:0, text:(()=>{ const us=['VI','FL','BAH'].includes((AP[a.job.to]||{}).r)||['VI','FL','BAH'].includes((AP[a.job.from]||{}).r); return us?`${callsign()}, this is the U.S. Coast Guard, off your left wing. Reduce speed and maintain your heading.|A white HC-144 is sitting off your wing.`:`${callsign()}, this is the coast guard patrol aircraft off your left wing. Reduce speed and maintain your heading.|A gray patrol plane is sitting off your wing.`; })(), opts:[
      {t:`Comply`, reply:`You pull the power back and keep it straight.`, order:{k:'slow', pct:0.8, sec:120, within:60, label:'Coast Guard: slow down and hold your heading', ok:{text:`They photograph your tail, take their time, and peel away. They'll remember you.`, heat:3}, fail:{text:`You didn't slow down. They follow you all the way to the ground.`, heat:9}}},
      {t:`Run for it`, reply:`Full power. Nose up.`, order:{k:'climb', by:3000, sec:120, label:'Climb 3,000 ft and lose them', ok:{text:`Into the cloud tops and gone. They never got your registration.`, heat:2, power:2}, fail:{text:`A turboprop full of radar beat you. They have your tail number now.`, heat:12}}}]}, 'icpt'); }

  if(a.order && a.order.atc){ setTimeout(()=>toast(`You: "${a.order.label.replace(/^ATC: /,'').replace(/^fly heading/,'Heading')}, ${cs}."`), 2500); } }

/* fires once, in cruise, when nothing else is going on */
SIM_TICK.push(function flightEvents(){ const a=S.st&&S.st.active; if(!a || !a.started || S.simState!=='live') return; const s=S.sim; if(!s||!s.motion||!s.position) return;
  const rec=s.recorder; if(rec && rec.takeoff && a.toMin==null){ a.toMin=simMinutes(); }
  if(a.job.fuelLie && !a.fuelChecked && !a.fuelLieSaid && rec && rec.takeoff && (Date.now()-rec.takeoff.t)>90000){ a.fuelLieSaid=1; save(); showBeat(a,{who:'self', text:`The fuel gauges read lower than the slip said. A lot lower.|Somebody shorted your fuel. Plan for it.`}, 'fuel'); return; }
  const f=fevPlan(a); if(!f.type || f.done) return; if(a.order && a.order.state==='active') return;
  if(f.type==='intercept' && (!a.cgCall || Date.now()-a.cgCall<60000)) return;   // the radio warning comes first, then the HC-144 shows up
  if(document.querySelector('.beat, .cut')) return;
  if(s.motion.onGround || (s.position.aglFt||0)<1500 || !rec || !rec.takeoff || (Date.now()-rec.takeoff.t)<4*60000) return;
  try{ if(window.speechSynthesis && speechSynthesis.speaking) return; }catch(_){}
  const ph=beatPhase(a); if(!ph || !ph.cruise || ph.descent) return;
  fevFire(a); });

/* ---------- Castillo's fuel lies and the weight of what you carry ---------- */
const STORY_FUEL_LIE = new Set(['CR6','CR8','CR10','CRM','CR11','CRB']);
GEN_JOB_STEPS.push(function contrabandWeight(st, L){ if(!L) return; for(const j of L){ if(j.network && !j.contraband && AC[j.ac]){ j.contraband=Math.round(Math.min(1400, AC[j.ac].useful*0.22)/10)*10; try{ const p=plan(j); const room=Math.round((AC[j.ac].useful-p.total-30)/10)*10; j.contraband=Math.max(0,Math.min(j.contraband,room)); if(!j.contraband) delete j.contraband; }catch(_){} } if(j.network && j.night==null) j.night = j.dep>=1170 || j.dep<330; } return L; });
/* contraband weight and the short-fuel trick on story flights (storyJob in jobs.js calls this) */
function storyJobExtras(st, j){
  if(crime(st).on && AC[j.ac]){ j.contraband=Math.round(Math.min(2000, AC[j.ac].useful*0.25)/10)*10; try{ const p=plan(j); const room=Math.round((AC[j.ac].useful-p.total-30)/10)*10; j.contraband=Math.max(0,Math.min(j.contraband,room)); if(!j.contraband) delete j.contraband; }catch(_){} }
  if(STORY_FUEL_LIE.has(j.story) && fevHash(String(st.pilot&&st.pilot.name)+j.story)<0.5) j.fuelLie=true;
}
/* the fuel truck shorts you on some story flights (loadIntoSim in 061-core.js calls this first) */
async function loadFuelLie(job){ const a=S.st&&S.st.active;
  if(a && job.fuelLie && !a.fuelChecked && S.mcp){ const p=plan(job); const gal=Math.ceil(p.gal*0.68); try{ const r=await S.mcp.callTool(SIM_SERVER,'load_aircraft',{fuelGal:gal},{cache:false}); let o=r.payload; if(typeof o==='string'){ try{o=JSON.parse(o);}catch(_){} } toast(o&&o.ok?`The fuel truck has been and gone. ${o.fuel!=null?o.fuel+' gal':''} on board, says the slip.`:'Couldn\'t load fuel.'); }catch(_){ toast('Couldn\'t reach MSFS to load fuel.'); } setTimeout(()=>simPoll(true),800); renderPreflight(); return true; }
  return false; }

/* ---------- after the flight ---------- */
function approachVerdict(R){ const A=R&&R.approach; if(!A || A.length<20) return null; const low=A.filter(x=>x[1]<=500 && x[1]>20); if(low.length<8) return null;
  const speeds=low.map(x=>x[2]).sort((a,b)=>a-b); const med=speeds[Math.floor(speeds.length/2)];
  const bad=low.filter(x=> x[3]<-1100 || x[3]>-150 && x[1]>80 || Math.abs(x[2]-med)>12 ).length; const pct=Math.round(100*(1-bad/low.length));
  return {pct, stable:pct>=80, med:Math.round(med)}; }
AFTER_RESULT.push(function flightAftermath(st, job, f, res){ if(job.practice) return; const a=S._lastActive; const o=st.last&&st.last.out; if(!o) return; const c=crime(st);
  // ATC and failures
  if(a && a.order && a.order.label && /^Coast Guard|^Climb 3,000 ft and lose/.test(a.order.label)) o.notes.push(a.order.state==='ok' ? `Coast Guard intercept: ${a.order.label.startsWith('Coast')?'you complied, and they let you go':'you outran them'}.` : `Coast Guard intercept: it didn't go your way.`);
  if(a && a.order && a.order.atc){ if(a.order.state==='ok'){ st.reputation=Math.min(100,st.reputation+1); o.notes.push('You followed ATC to the letter. Reputation +1.'); } else if(a.order.state==='fail'){ o.notes.push('ATC filed a note about you not following instructions.'); } }
  if(a && a.order && a.order.k==='landwithin'){ const mine=!!(job.company || (st.owned && st.owned[job.ac])); if(a.order.state==='ok' && mine){ o.notes.push(`You handled the failure and got her down in time. It's your airplane, so nobody pays you for that, but the repair bill is a small one.`); } else if(a.order.state==='ok'){ const b=R10(job.pay*0.3); txn(st,b,'Tips & bonuses','Handled an in-flight failure'); o.pay+=b; o.notes.push(`You handled the failure and got her down in time: ${money(b)} from the owner, who'd rather pay you than an insurer.`); }
    else if(a.order.state==='fail'){ const cost=Math.max(800, R10(job.pay*0.5)); txn(st,-cost,'Repairs','Engine damage after a failure'); o.costs+=cost; o.notes.push(`You pushed a sick airplane too far. Repairs: ${money(cost)}.`); } }
  // fuel
  if(job.fuelLie){ if(a && a.fuelChecked){ if(c.on) crBump(c,'power',1); o.notes.push(`You caught the short fuel load before engine start. The loader swore it was a mistake. Power +1.`); }
    else o.notes.push(`Someone shorted your fuel and you flew it anyway. Next time, read the slip.`); }
  // night
  if(job.network && job.night && a && a.toMin!=null){ const m=a.toMin; const dark = m>=1170 || m<330; if(dark){ crBump(c,'heat',-2); o.notes.push('You flew it in the dark like you were told. Heat −2.'); } else { crBump(c,'heat',4); o.notes.push('A night run, flown in broad daylight. Anyone could have seen you. Heat +4.'); } }
  // approach
  const R=st.last.replay; const v=approachVerdict(R); if(v && !res.crash){ st.last.approachV=v; if(v.stable){ o.notes.push(`Stable approach: ${v.pct}% of the last 500 ft inside the limits at about ${v.med} kt.`); if(o.score!=null) o.score=Math.min(100,o.score+2); }
    else o.notes.push(`Unstable approach: only ${v.pct}% of the last 500 ft inside the limits. Sink under 1,000 fpm, speed within 10 kt.`); }
});

/* ---------- a customs search plays out as a scene ---------- */
AFTER_RENDER.push(function customsScene(){ const st=S.st, L=st&&st.last; if(!S.showResult || !L || !L.out || document.querySelector('.cut') || crime(st).ending || (L.job && L.job.kind==='story')) return; const key=(L.job&&L.job.id)+'|cs'; st._csSeen=st._csSeen||{}; if(st._csSeen[key]) return; st._csDay=st._csDay||{}; const dayK=L.job.to+'|'+st.day;
  const n=L.out.notes||[]; const searched=n.find(x=>/^Customs searched/.test(x)), waved=n.find(x=>/^Customs came out to the plane/.test(x)), busted=n.find(x=>/^BUSTED/.test(x)); if(!searched && !waved && !busted) return;
  st._csSeen[key]=1; const ks=Object.keys(st._csSeen); if(ks.length>30) delete st._csSeen[ks[0]]; if(st._csDay[dayK]){ save(); return; } st._csDay[dayK]=1; save(); const lt=(L.f&&L.f.landedAt)||L.job.to; const to=(typeof placeName==='function')?placeName(lt):lt;   /* where you landed, if you diverted */
  const shots = busted ? [[`Ramp, ${to}`,'radio',`${callsign()}, shut down where you are. Do not taxi.`],[`Ramp, ${to}`,null,`Four cars. Blue lights. Someone already has the cargo door open.`],[`Ramp, ${to}`,null,`A dog finds the panel behind the seats in under a minute.`]]
    : searched ? [[`Ramp, ${to}`,'radio',`${callsign()}, customs requests you hold position after landing.`],[`Ramp, ${to}`,null,`Two officers with a flashlight and a lot of time. One of them taps the cargo floor with his knuckles.`],[`Ramp, ${to}`,null,`A phone call later, they're gone. Your people paid. It won't be cheap.`]]
    : [[[`Ramp, ${to}`,null,`An officer walks out to the plane at ${to}, clipboard first.`],[`Ramp, ${to}`,null,`He reads every line of the paperwork. Then he looks at you for a long time.`],[`Ramp, ${to}`,null,`"Welcome back," he says, and walks away.`]],
       [[`Ramp, ${to}`,null,`Customs at ${to} sends the young one this time. He's nervous. So are you.`],[`Ramp, ${to}`,null,`He opens the cargo door, looks for exactly two seconds, and closes it again.`],[`Ramp, ${to}`,null,`Someone already had a word with him.`]],
       [[`Ramp, ${to}`,null,`A customs van parks nose to nose with your plane at ${to}.`],[`Ramp, ${to}`,null,`The officer inside finishes his sandwich, waves, and drives away.`]]][Math.floor(fevHash(key)*3)];
  setTimeout(()=>{ try{ const night=st.clock>=1110||st.clock<390; cutscene({shots, art:(typeof SCENES!=='undefined'&&SCENES.ramp)?(night&&SCENES.cockpit?SCENES.cockpit():SCENES.ramp()):'', replay:true}); }catch(_){} }, 1500); });

/* beat options are equal choices too */
(function(){ const s=document.createElement('style'); s.textContent=`html.ckp .beat .bt-o .btn{background:transparent!important;border-color:var(--line-2)!important;color:var(--ink)!important}html.ckp .beat .bt-o .btn:hover{border-color:var(--amb)!important;color:var(--amb)!important}`; document.head.appendChild(s); })();

/* ===================== guided flight: step-by-step help for people new to MSFS =====================
   Offered on chapter 1 (and switchable in Settings). A card on the Flight page follows the sim and says the
   one thing to do next, from starting the engine to parking. Each new step is also spoken and toasted once. */
function guidedOn(a){ return !!(a && a.guided!==false && (a.guided || (S.st.ui&&S.st.ui.guided) || (diff()==='casual' && ['CW1','CW2'].includes(a.job.story) && !(S.st.ui&&S.st.ui.guideAsked)))); }
function guideStep(a){ const s=S.sim; if(!s || S.simState!=='live' || !s.motion) return {k:'wait', t:`Start MSFS and load into the ${AC[a.job.ac].n} at ${a.job.from}. This card will tell you what to do, one step at a time.`};
  const job=a.job, m=s.motion, pos=s.position||{}, sys=s.systems||{}, rec=simRecFor(a)||{};
  const vapp=vappOf(job.ac)||65, vr=Math.max(50, Math.round(vapp*0.85)), alt=(typeof cruiseAltFor==='function'?cruiseAltFor(job):2500);
  const dist=(!job.local && AP[job.to] && pos.lat!=null) ? distNm({lat:pos.lat,lon:pos.lon},AP[job.to]) : null, agl=pos.aglFt||0;
  if(rec.touchdown && m.onGround) return m.gs>3 ? {k:'landed', t:`You're down. Brakes, slow to a walking pace, and leave the runway at the next taxiway.`} : {k:'park', t:`Park, set the parking brake and shut the engine down. Calm Hands finishes the flight by itself.`};
  if(m.onGround && !rec.takeoff){
    if(!sys.engineRunning) return {k:'start', t:`Start the engine. In MSFS, Ctrl+E starts it for you.`};
    if(m.gs<1 && sys.parkingBrake) return {k:'brake', t:`Release the parking brake, then taxi to the runway. Follow the yellow line and keep it under 15 knots.`};
    if(m.gs<30) return {k:'taxi', t:`Line up on the runway centerline. When you're straight, push the throttle all the way in.`};
    return {k:'roll', t:`At ${vr} knots, ease back on the yoke and let it fly.`}; }
  if(!m.onGround && agl<1200 && (dist==null || dist>6)) return {k:'climb', t:`Climb at about ${Math.round(vapp*1.15)} knots. Keep the wings level.`};
  if(dist!=null && dist>8) return {k:'cruise', t:`Level off at ${alt.toLocaleString()} feet and follow the magenta line to ${job.to}. ${Number(Math.round(dist)).toLocaleString()} nm to go.`};
  if(dist!=null && agl>1200) return {k:'descend', t:`Start down now, about 500 feet per minute. Aim for 1,000 feet above the field about 3 miles out.`};
  return {k:'final', t:`Line up with the runway. Slow to ${vapp} knots and put the flaps down. Touch down gently on the main wheels.`}; }
function guideHTML(a){ const g=guideStep(a); return `<section class="panel guide-card" aria-live="polite"><p class="label">Step by step <button class="btn ghost sm" data-act="guide-off" style="margin-left:10px">Turn off</button></p><p class="guide-t">${esc(g.t)}</p></section>`; }
SIM_TICK.push(function guidedTick(){ const a=S.st&&S.st.active; if(!guidedOn(a)) return; const g=guideStep(a); const el=document.querySelector('.guide-card .guide-t'); if(el && el.textContent!==g.t) el.textContent=g.t;
  if(a._gk!==g.k){ a._gk=g.k; if(g.k!=='wait'){ toast(`Step by step: ${g.t}`); try{ if(typeof voiceOn==='function'&&voiceOn()&&window.speechSynthesis){ const u=new SpeechSynthesisUtterance(g.t); u.volume=(typeof voiceVol==='function'?voiceVol():1); speechSynthesis.speak(u); } }catch(_){} } } });
AFTER_RENDER.push(function guideCard(){ if(S.view!=='flight' || !S.st) return; const a=S.st.active, main=document.querySelector('main'); if(!a || !main || main.querySelector('.guide-card,.guide-offer')) return;
  const anchor=main.querySelector('.pass, .brief, section'); if(!anchor) return;
  if(guidedOn(a)) anchor.insertAdjacentHTML('beforebegin', guideHTML(a));
  else if(a.job.story==='CW1' && !a.started && !(S.st.ui&&S.st.ui.guideAsked)) anchor.insertAdjacentHTML('beforebegin', `<section class="panel guide-offer row between"><div><b>First time flying MSFS?</b><p class="small muted" style="margin:2px 0 0">Turn on step-by-step help: start the engine, taxi, take off, find Anguilla and land.</p></div><div class="row"><button class="btn primary" data-act="guide-on">Turn on</button><button class="btn ghost" data-act="guide-no">I know how to fly</button></div></section>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="guide-on"],[data-act="guide-no"],[data-act="guide-off"]'); if(!b||!S.st) return; const a=S.st.active; S.st.ui=S.st.ui||{}; S.st.ui.guideAsked=1;
  if(b.dataset.act==='guide-on' && a) a.guided=true; if(b.dataset.act==='guide-off'){ if(a) a.guided=false; S.st.ui.guided=false; } save(); S.keepScroll=true; render(); });
(function(){ const c=document.createElement('style'); c.textContent='.guide-card{border-left:3px solid var(--amb)}.guide-card .guide-t{font-size:19px;line-height:1.45;margin:6px 0 0}.guide-offer{gap:16px;flex-wrap:wrap;border-left:3px solid var(--amb)}'; document.head.appendChild(c); })();

/* ===================== live grading: what's counting while you fly ===================== */
function liveScoreRows(a){ const C=a.cab||{}, comfort=C.comfort, t=C.tally||{}, p=plan(a.job), rec=simRecFor(a)||{};
  const elapsed=rec.blockMinutes!=null?Math.round(rec.blockMinutes):0, est=p.est||60;
  const warn=(t.stall||0)+(t.overspeed||0)+(t.flapOver||0)+(t.gearOver||0);
  const rows=[
    ['Smooth flying', comfort==null||comfort>=75, comfort==null?'Waiting for takeoff':`Passenger comfort ${Math.round(comfort)}%${comfort<75?' (under 75 costs 5 points)':''}`],
    ['No warnings', !warn, warn?`${warn} warning${warn>1?'s':''} so far (stall, overspeed, flaps or gear)`:'None so far'],
    ['Time vs plan', elapsed<=est*1.25, elapsed?`${elapsed} of ~${est} min${elapsed>est*1.25?' (running long)':''}`:`~${est} min planned`]];
  if(diff()==='expert') rows.unshift(['Checklist', checklistDone(a), checklistDone(a)?'Done':'Not done yet (costs 10 points on Expert)']);
  rows.push(['Landing', null, 'Under 200 fpm in the touchdown zone, on the centerline, for full marks']);
  return rows; }
function liveScoreHTML(a){ return `<section class="panel live-score"><div class="section-title"><h2>Scoring as you fly</h2></div><ul class="ls-list">${liveScoreRows(a).map(r=>`<li class="${r[1]===true?'ok':r[1]===false?'bad':''}"><b>${esc(r[0])}</b><span>${esc(r[2])}</span></li>`).join('')}</ul></section>`; }
AFTER_RENDER.push(function liveScoreCard(){ if(S.view!=='flight' || !S.st) return; const a=S.st.active, main=document.querySelector('main'); if(!a || !a.started || !main || main.querySelector('.live-score')) return; const anchor=main.querySelector('.guide-card, .pass, section'); if(anchor) anchor.insertAdjacentHTML('afterend', liveScoreHTML(a)); });
SIM_TICK.push(function liveScoreTick(){ const a=S.st&&S.st.active, el=document.querySelector('.live-score'); if(!a||!el) return; const now=Date.now(); if(now-(a._lsT||0)<3000) return; a._lsT=now; el.outerHTML=liveScoreHTML(a); });
(function(){ const c=document.createElement('style'); c.textContent='.ls-list{list-style:none;margin:0;padding:0}.ls-list li{display:grid;grid-template-columns:150px 1fr;gap:12px;padding:8px 0;border-top:1px solid var(--line)}.ls-list li:first-child{border-top:0}.ls-list li b{font-weight:600}.ls-list li.ok b::before{content:"✓ ";color:var(--good,#6fbf73)}.ls-list li.bad b::before{content:"✗ ";color:var(--bad,#d0643a)}.ls-list li span{color:var(--muted)}'; document.head.appendChild(c); })();

/* ===================== the mini window (desktop app) =====================
   A button on the Flight page opens a small always-on-top window over MSFS with the story moments, orders and
   checklist, so you answer without alt-tabbing. It opens by itself when a flight starts if you've used it before. */
function miniAvail(){ return !!(window.twNative && twNative.mini); }
function miniOpen(on){ if(!miniAvail()) return; twNative.mini(on); S._miniOn=!!on; const u=S.st.ui=S.st.ui||{}; u.mini=!!on; save(); }
if(window.twNative && twNative.onMiniClosed) twNative.onMiniClosed(()=>{ S._miniOn=false; });
AFTER_RENDER.push(function miniButton(){ if(!miniAvail() || S.view!=='flight' || !S.st || !S.st.active) return; const main=document.querySelector('main'); if(!main || main.querySelector('.mini-btn')) return;
  const bar=main.querySelector('.guide-card, .live-score, .pass, section'); if(!bar) return;
  bar.insertAdjacentHTML('beforebegin', `<div class="row mini-row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sm mini-btn" data-act="mini-toggle" title="A small window that stays on top of MSFS: story moments, orders and the checklist">${S._miniOn?'Close the mini window':'Open the mini window over MSFS'}</button></div>`); });
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="mini-toggle"]')||!S.st) return; miniOpen(!S._miniOn); S.keepScroll=true; render(); });
SIM_TICK.push(function miniAuto(){ const a=S.st&&S.st.active; if(!miniAvail() || !a || !a.started || a._miniTried) return; a._miniTried=1; if(S.st.ui&&S.st.ui.mini && !S._miniOn) miniOpen(true); });

/* ===================== customs odds, out loud ===================== */
function customsOdds(st, ap){ const c=crime(st); if(!c.on) return 0; const w=st.w||{}; if(w.bribes&&w.bribes[ap]&&((w.bribes[ap].until!=null?w.bribes[ap].until:w.bribes[ap])>=st.day)) return 0;   /* a bribe is {until, used} */
  if(typeof invNow==='function' && invNow(st) && invNow(st).ap===ap) return 1;
  const floor=customsFloor(c)+nightEdge(st.active&&st.active.job), base=floor-10; if((c.heat||0)<floor) return 0; return Math.min(0.75, Math.max(0.15, ((c.heat||0)-base)/45)); }
function customsLine(st, job){ const c=crime(st); if(AP[job.from]&&AP[job.to]&&ZONE(AP[job.from].c)===ZONE(AP[job.to].c)) return (c.heat||0)>=40 ? `Domestic flight: no customs at ${job.to}.` : ''; const p=customsOdds(st, job.to);
  if(p>=1) return `Customs at ${job.to} will search the plane: the airport is under investigation.`;
  if(!p) return (c.heat||0)>=40 ? `Customs at ${job.to} shouldn't bother you at Heat ${c.heat}. Searches start at Heat ${customsFloor(c)}.` : '';
  return `About a ${Math.round(p*100)}% chance customs searches you at ${job.to} (Heat ${c.heat}).${(c.heat||0)<75?' An A or B landing gets you waved through.':' At this Heat only an A landing gets you waved through.'} A search on a network run loses the load.`; }
AFTER_RENDER.push(function customsNote(){ if(S.view!=='flight'||!S.st) return; const a=S.st.active, main=document.querySelector('main'); if(!a||!a.job.network||!main||main.querySelector('.cs-odds')) return; const t=customsLine(S.st,a.job); if(!t) return;
  const pass=main.querySelector('.pass'); if(pass) pass.insertAdjacentHTML('afterend', `<p class="cs-odds small" style="margin:10px 0 0;color:${customsOdds(S.st,a.job.to)>=0.4?'var(--bad,#d0643a)':'var(--muted)'}">${esc(t)}</p>`); });
AFTER_RENDER.push(function heatTitle(){ const h=document.querySelector('.heat-chip'); if(!h||!S.st) return; const c=crime(S.st); const p=Math.min(0.75, Math.max(0, ((c.heat||0)-(customsFloor(c)-10))/45)); h.title=(c.heat||0)<customsFloor(c)?`Heat ${c.heat}: customs leave you alone below ${customsFloor(c)}`:`Heat ${c.heat}: about ${Math.round(Math.max(0.15,p)*100)}% chance of a customs search on each run`; });

/* ===================== landing coach: flare, float, speed and bounces, not just the descent rate ===================== */
function landingTips(L){ if(!L||!L.replay||!L.replay.td) return []; const td=L.replay.td, job=L.job, out=[];
  const ap=(L.f&&L.f.landedAt)||job.to, A=touchdownAnalysis(ap, td), vapp=vappOf(job.ac)||65, ap2=L.replay.approach||[];
  // flare: how much the descent eased between ~50 ft and the ground
  const at50=ap2.filter(x=>x[1]>30&&x[1]<70).map(x=>x[3]).filter(v=>v!=null); const vs50=at50.length?Math.abs(at50.reduce((a,b)=>a+b,0)/at50.length):null;
  if(vs50!=null){ if(td.fpm>vs50*0.8 && td.fpm>250) out.push(['Flare', false, `You came down at about ${Math.round(vs50)} fpm at 50 ft and touched at ${td.fpm}. Start easing back around 20 ft and hold it off.`]);
    else if(td.fpm<vs50*0.5) out.push(['Flare', true, `Good flare: ${Math.round(vs50)} fpm at 50 ft down to ${td.fpm} at touchdown.`]); }
  if(A && A.runway){ if(A.zone==='long') out.push(['Float', false, `You touched down ${A.fromThr.toLocaleString()} ft past the threshold, past the touchdown zone. Close the throttle earlier and let it settle.`]);
    else if(A.zone==='short') out.push(['Short', false, `You touched down before the runway. Aim for the markers about 1,000 ft in.`]);
    else out.push(['Touchdown spot', true, `${A.fromThr.toLocaleString()} ft past the threshold, in the touchdown zone.`]);
    if(A.center==='wide'||A.center==='off') out.push(['Centerline', false, `${Math.abs(A.xt)} ft ${A.xt>0?'right':'left'} of the centerline. Small rudder corrections on short final.`]); }
  if(td.ias!=null){ const d=Math.round(td.ias-vapp); if(d>12) out.push(['Speed', false, `${Math.round(td.ias)} kt at touchdown, ${d} kt over the ${vapp} kt target. That's where the float comes from.`]); else if(d<-12) out.push(['Speed', false, `${Math.round(td.ias)} kt at touchdown, slow for this aircraft. Keep ${vapp} kt until the flare.`]); }
  const b=(L.f&&L.f.simBounces)||0; if(b) out.push(['Bounce', false, `${b} bounce${b>1?'s':''}. After touchdown, hold the nose where it is and don't push forward.`]);
  return out; }
AFTER_RENDER.push(function landingCoach(){ if(!S.showResult||!S.st||!S.st.last) return; const main=document.querySelector('main'); if(!main||main.querySelector('.ld-coach')) return; const T=landingTips(S.st.last); if(!T.length) return;
  const anchor=main.querySelector('details, .panel:last-of-type'); const h=`<section class="panel ld-coach"><h3>How the landing went</h3><ul class="ls-list">${T.map(r=>`<li class="${r[1]?'ok':'bad'}"><b>${esc(r[0])}</b><span>${esc(r[2])}</span></li>`).join('')}</ul></section>`;
  if(anchor) anchor.insertAdjacentHTML('beforebegin', h); else main.insertAdjacentHTML('beforeend', h); });
