/* ===================== POLISH: look & feel, onboarding, boarding pass, cockpit companion ===================== */
const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M5 19c4-1 7-1 11 0s7 1 11 0" fill="none" stroke="var(--coral)" stroke-width="2" stroke-linecap="round"/><path d="M16 6l2.2 7.5 7.3 1.8-7.3 1.6L16 24l-2.2-7.1-7.3-1.6 7.3-1.8z" fill="currentColor"/></svg>`;

/* ---------- scenery ---------- */



/* ---------- start screen ---------- */
function setupView(){
  const feats=[['A story you fly','Twenty chapters in five acts. Every chapter is a real flight in MSFS, with scenes before and after, phone calls in the air, and a choice at the end that the story remembers.'],
    ['Power and Heat','Every run makes you stronger and more wanted. Push too hard and customs starts searching your plane.'],
    ['Cessna to 747','Earn your licenses with real checkrides as the story moves you from a borrowed Cessna to the Vision Jet, the CJ4, the 737 and the 747.'],
    ['Graded by the sim','Calm Hands follows your flight live and grades the touchdown, the centerline, the fuel and the airmanship by itself.']];
  /* one screen: the scene behind, the pitch on the left, the name form on the right (stacked on phones) */
  return `<main class="setup-wrap setup2">
    <section class="setup-hero noir">
      <div class="sh-art" aria-hidden="true">${typeof SCENES!=='undefined'?SCENES.ramp():''}</div><div class="sh-shade" aria-hidden="true"></div>
      <div class="wrap s2-grid">
        <div class="setup-copy">
                    <h1>Calm Hands</h1>
          <p class="lede">A fresh license and a cheap job flying a Cessna in St. Martin. Then the mechanic asks you for a small favor. Five acts later you're flying a 747 full of contraband, and either running the Caribbean or running from it.</p>
          
        </div>
        <div class="s2-side">
          <form id="setup-form" class="panel stack setup-card">
            <h2>Who's flying?</h2>
            <label class="field"><span>Your name</span><input id="pname" type="text" placeholder="Your name" maxlength="40" required autofocus></label>
            <label class="field"><span>Callsign or nickname <small>(optional)</small></span><input id="pcall" type="text" placeholder="e.g. Maverick" maxlength="30"></label>
            ${backstoryField()}<fieldset class="field setup-diff"><legend>Difficulty</legend><div class="diff">${Object.keys(DIFF).map(d=>`<label><input type="radio" name="pdiff" value="${d}" ${d==='standard'?'checked':''}> ${DIFF[d].n}</label>`).join('')}</div><p class="small muted setup-diff-d" style="margin:8px 0 0">${esc(DIFF_SHORT.standard)}</p><span class="tiny muted">You can change it any time in Settings.</span></fieldset>${shortStartField()}
            <button class="btn action big" type="submit">Start the story</button>
            
          </form>
          <div class="import-row"><span class="small muted">Already flying Calm Hands somewhere else?</span><button class="btn sm" type="button" data-act="import-file">Import career file</button></div>
        </div>
      </div>
    </section></main>`;
}

/* top of the Flight page when no flight is booked: the setup screen for a new career (the old tour was retired in 0.75) */
function tourHTML(st){ const wiz = st && ((!st.tourDone && (st.flights||0)===0) || S.wizOpen);
  return wiz ? wizardHTML(st) : ''; }


/* ---------- today hero on the board ---------- */


/* ---------- boarding pass ---------- */
const ICAO_TYPE = {C152:'C152',C172:'C172',DA40:'DA40',G36:'BE36',BEAVER:'DHC2',GOOSE:'G21',PC6:'PC6T',C208:'C208',DA62:'DA62',DHC6:'DHC6',PC12:'PC12',TBM:'TBM9',KA350:'B350',DC3:'DC3',SF50:'SF50',CJ4:'C25C',A320:'A20N',B38M:'B38M',A321:'A21N',A333:'A333',B748:'B748'};
function flightNoBase(job){ let h=0; for(const ch of job.id) h=(h*31+ch.charCodeAt(0))%900; if(job.lend) return job.tail||'N50VL'; return (job.company?'':'CW ')+(100+h); }
function planLinks(job){
  if(job.local || AP[job.to].water) return '';
  const t = ICAO_TYPE[job.ac]; const sb = `https://dispatch.simbrief.com/options/custom?orig=${job.from}&dest=${job.to}${t?`&type=${t}`:''}`; const sv = `https://skyvector.com/?fpl=${job.from}%20${job.to}`;
  return `<div class="row small"><a class="btn sm ghost" href="${sb}" target="_blank" rel="noopener">Plan in SimBrief ↗</a><a class="btn sm ghost" href="${sv}" target="_blank" rel="noopener">View on SkyVector ↗</a></div>`;
}

/* ---------- score ring ---------- */
function scoreRing(res){ const r=46, c=2*Math.PI*r, off=c*(1-res.score/100);
  return `<div class="ring g${res.grade}"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${r}" class="ring-bg"/><circle cx="55" cy="55" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 55 55)"/></svg><span class="grade ${res.grade}">${res.grade}</span></div>`; }

/* ---------- pilot license card ---------- */
function licenseCard(st){
  const rated = RATING_ORDER.filter(r=>st.ratings[r]); let h=7; for(const ch of st.pilot.name+st.created) h=(h*33+ch.charCodeAt(0))%999999;
  return `<section class="license">
    <div class="lic-top"><span>${LOGO} Eastern Caribbean Civil Aviation</span><span class="mono">No. EC-${String(h).padStart(6,'0')}</span></div>
    <div class="lic-body">
      <div class="lic-photo">${esc(st.pilot.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div>
      <div style="min-width:0"><p class="label">Pilot license</p><h2>${esc(st.pilot.name)}${st.pilot.call?` <span class="muted">"${esc(st.pilot.call)}"</span>`:''}</h2>
        <p class="small">${esc(rankOf(st).name)} · ${(st.minutes/60).toFixed(1)} h flown here · ${st.flights} flight${st.flights===1?"":"s"} · reputation ${st.reputation}</p>
        <div class="row" style="gap:6px;margin-top:8px">${rated.map(r=>`<span class="stamp">${RATINGS[r].code}</span>`).join('')}</div></div>
    </div></section>`;
}

/* ---------- cockpit companion ---------- */
function speedsOf(a){ const out={}; for(const part of a.v.split('·')){ const m=part.trim().match(/^([A-Za-z\- ]+?)\s*~?\s*(M?[\d.]+)/); if(m) out[m[1].trim().toLowerCase()]=m[2]; } return out; }
function cockpitPhasesBase(st, job){
  const a=AC[job.ac]; const p=plan(job); const sp=speedsOf(a); const dep=rwyAnalysis(job.from, job.wx, job.ac), arr=rwyAnalysis(job.to, job.wx, job.ac);
  const piston = a.fuel==='avgas' && !['DC3'].includes(job.ac); const turbine = ['turbo','stol'].includes(a.cls) && a.fuel==='jeta' && !['DA40','DA62'].includes(job.ac);
  const jet = ['jet','airliner','widebody','regional'].includes(a.cls); const retract = ['G36','KA350','TBM','PC12','DA62','GOOSE','DC3','SF50','CJ4','A320','B38M','A321','A333','B748','ES30'].includes(job.ac);
  const vr = sp['vr']||sp['lift-off']||sp['v1/vr']||sp['v1']||((x=>x&&!isNaN(+x)?String(Math.round(+x*0.95)):'—')(sp['approach']||sp['vref']||sp['vapp'])), vy = sp['vy']||sp['vyse']||(sp['climb']?String(sp['climb']).replace(/[^0-9–-]/g,''):'')||((x=>x&&!isNaN(+x)?String(Math.round(+x*1.15)):'—')(sp['approach']||sp['vref']||sp['vapp'])), app = sp['approach']||sp['vref']||sp['vapp']||'—';
  const sc = job.scen?SCEN[job.scen]:null;
  /* each type's own takeoff setup (from the manufacturers' handbooks) */
  const TO = ({C152:['flaps 0–10° (10° for a short or soft strip)','1,700 RPM'], C172:['flaps 0–10° (10° for a short or soft strip)','1,800 RPM'], DA40:['flaps T/O','diesel'], DA62:['flaps T/O on both','diesel'],
    XCUB:['flaps one notch for takeoff','1,800 RPM'], NXCUB:['flaps one notch for takeoff','1,800 RPM'], SAVAGE:['flaps one notch for takeoff','rotax'], A5:['flaps set as the handbook says for a land or water takeoff','rotax'],
    G36:['flaps up (approach setting for a short runway)','1,700 RPM'], BEAVER:['flaps TAKE-OFF','1,600 RPM'], GOOSE:['flaps as the handbook says for your weight','1,800 RPM'], DC3:['flaps up (a quarter for a short field)','1,700 RPM'],
    PC6:['flaps one notch for takeoff',null], C208:['flaps 20°',null], DHC6:['flaps 10°',null], PC12:['flaps 15°',null], TBM:['flaps T/O',null], KA350:['flaps up (approach for a short runway)',null],
    SF50:['flaps TAKEOFF (50%)',null], CJ4:['flaps 15°',null], ES30:['takeoff flaps',null], A320:['flaps 1+F',null], A321:['flaps 1+F',null], A333:['flaps 1+F',null], B38M:['flaps 5',null], B748:['flaps 10 or 20 (from your takeoff data)',null]})[job.ac] || ['takeoff flaps as the handbook says', piston?'1,700 RPM':null];
  const diesel = TO[1]==='diesel', rotax = TO[1]==='rotax';
  const runup = diesel ? [`FADEC test: hold the ECU test button until the check is done (no magnetos or mixture on this diesel)`] : rotax ? [`Run-up: ignition check at about 4,000 RPM`] : (piston||job.ac==='DC3') && TO[1] ? [`Run-up at ${TO[1]}: check both magnetos${['C152','DC3','BEAVER','GOOSE'].includes(job.ac)?' and carb heat':''}`] : [];
  return [
    {n:`Preflight`, items:[`Walk around the aircraft: control surfaces, tires, oil and fuel caps`, a.fuel==='elec'?`Battery charged to 100%`:`Fuel on board: at least ${Number(p.gal).toLocaleString()} gal (${p.fuelLb.toLocaleString()} lb), the trip plus a ${p.reserveMin||30}-minute reserve`, `Load: ${Math.max(0,p.payload-170).toLocaleString()} lb of passengers, bags and cargo plus you, takeoff weight within limits`, `Weather: ${job.wx.n}, wind ${pad3(job.wx.dir)}° at ${job.wx.spd} kt`, ...(job.local||ZONE(AP[job.from].c)===ZONE(AP[job.to].c)?[]:[job.network?`Border crossing: no flight plan, nothing aboard with your name on it`:`International: flight plan filed, passports and paperwork aboard`]), job.pax?`Passenger briefing: belts, doors, exits, no phones in the cockpit`:`Cargo secured and tied down`]},
    {n:`Start`, items: diesel ? [`Fuel pump on, engine master ON`,`Wait for the glow light to go out, then start`,`Check the engine and FADEC lights are out, oil pressure in the green`,`Avionics on, set frequencies and transponder code`] : jet ? [`${['SF50','CJ4','ES30'].includes(job.ac)?'Battery on':'Battery and APU on'}, FMS route ${job.from}–${job.to} loaded`,`Takeoff speeds set: V1/Vr about ${vr} kt`,a.fuel==='elec'?`Motors armed: battery temperature and charge in the green`:`Engines start, monitor N2, ITT and oil pressure`,`After start: anti-ice as needed, flight controls checked`] : turbine ? [`Battery on, fuel pump on`,`Clear prop, starter engaged`,`Introduce fuel at light-off. Watch ITT and be ready to abort a hot start`,`Generator on, avionics on`] : [rotax?`Fuel pump on, throttle idle, beacon on`:`Mixture rich, throttle cracked, beacon on`,`"Clear prop!" Starter engaged`,`Oil pressure in the green within 30 seconds`,`Avionics on, set frequencies and transponder code`]},
    {n:`Taxi`, items:[`Taxi clearance to runway ${dep.water?'(water: taxi to open water into the wind)':dep.rw}`,`Brakes checked as you start moving`,jet?`Flight instruments: heading and attitude moving correctly`:`Flight instruments: heading and turn coordinator moving correctly`,`Hold short of the runway`]},
    {n:`Before takeoff`, items:[...runup,`Flight controls free and correct`,`Trim set for takeoff, ${TO[0]}`,`Transponder ALT, lights on`,`Takeoff brief: runway ${dep.water?'(water)':dep.rw}, ${Math.round(dep.head)} kt head, ${Math.round(dep.xw)} kt cross. Rotate at ${vr} kt`,`If anything goes wrong before rotation: abort`]},
    {n:`Takeoff & climb`, items:[jet?`Takeoff thrust set, engine instruments normal`:`Full power, check engine instruments in the green`,`Rotate at ${vr} kt`, retract?(vy!=='—'?`Positive rate: gear up, then climb at ${vy} kt`:`Positive rate: gear up`):`Climb at ${vy} kt`, `Flaps up at a safe altitude`, `Climb checklist: ${diesel||rotax?'climb power set (the engine computer manages the mixture)':piston?'lean the mixture above 3,000 ft (density altitude is high in the islands)':'climb power set'}`]},
    {n:`Cruise`, items:[`${job.local||!p.dist?'Local flight: stay near the airport':`Course ${p.hdg!=null?pad3(p.hdg)+'° true':'around your tour loop'}, ${Number(p.dist).toLocaleString()} nm`}, planned ${durTxt(p.est)} block`, piston&&!diesel&&!rotax?`Lean for cruise`:`Cruise power set`, `Halfway: compare fuel against the plan`, ...(job.request?[`Open the passenger request envelope (Flight tab)`]:[]), ...(sc?[`Sealed orders: ${sc.trigger}`]:[]), ...(job.bonus?[`Bonus objective: ${job.bonus.text}`]:[])]},
    {n:`Descent & approach`, items:[`Destination weather: ${job.wx.n}`, arr.water?`Water landing: into the wind (${pad3(job.wx.dir)}°), check for boats and swimmers`:`Expect runway ${arr.rw}: ${Math.round(arr.head)} kt head, ${Math.round(arr.xw)} kt cross${arr.over?' (over the crosswind limit, consider another runway or your alternate)':''}`, `Approach brief, including the go-around plan`, (retract&&jet)?`Before landing: gear down, three green, flaps set, speedbrake armed, seatbelt sign on`:(retract&&['KA350','TBM','PC12'].includes(job.ac))?`Before landing: fuel, gear down, props full forward, seatbelts`:(retract&&diesel)?`Before landing: fuel, gear down, three green, seatbelts (the FADEC handles mixture and props)`:retract?`GUMPS: gas, undercarriage down, mixture, props, seatbelts`:diesel?`Before landing: fuel, seatbelts, landing light`:(piston&&rotax?`Before landing: fuel pump on, seatbelts`:piston?`Before landing: fuel selector, mixture rich, seatbelts`:`Before landing: fuel, prop levers full forward, seatbelts`), `Approach speed about ${app} kt`]},
    {n:`Landing`, items:[`Stabilized by 500 ft above the runway: on speed, on path, configured. Otherwise go around`,`Aim for the touchdown zone`,`Hold the centerline. Crosswind: wing low into the wind`,`Smooth flare: let it settle`]},
    {n:`Shutdown`, items:[`Clear the runway, flaps up, transponder standby`,`Taxi to parking, parking brake set`,`Engine shutdown, avionics and master off`,`Note fuel remaining and block time, then press "Log the landing"`]}
  ];
}
function cockpitBase(){
  const st=S.st; const a0=st.active;
  if(!a0) return `<main class="wrap"><div class="empty fade"><h3>No flight in progress</h3><p>Accept a job and this tab becomes your phase-by-phase cockpit companion. It works best on a phone or tablet beside your sim.</p><p style="margin-top:14px"><button class="btn primary" data-act="nav" data-v="board">Find a job</button></p></div></main>`;
  const job=a0.job; const a=AC[job.ac]; const ph=cockpitPhases(st, job); a0.ck=a0.ck||{p:0,done:{}}; const cur=clamp(a0.ck.p,0,ph.length-1);
  const live = S.simState==='live' && S.sim && S.sim.motion ? S.sim : null;
  const P=ph[cur]; const doneN=P.items.filter((_,i)=>a0.ck.done[cur+'-'+i]).length;
  return `<main class="wrap stack fade cockpit">
    <div class="row between"><div><p class="label">${esc(job.from)} → ${esc(job.local?job.from:job.to)} · ${esc(a.n)}</p><h1 style="font-size:28px">Cockpit</h1></div>
      ${live?`<div class="live-strip mono"><span>${live.motion.ias} KIAS</span><span>${live.position.altFt.toLocaleString()} ft</span><span>${live.motion.vsFpm>0?'+':''}${live.motion.vsFpm} fpm</span><span>${Number(live.systems.fuelLb).toLocaleString()} lb</span></div>`:''}</div>
    <div class="phases" role="tablist">${ph.map((x,i)=>{ const all=x.items.every((_,j)=>a0.ck.done[i+'-'+j]); return `<button class="phase ${i===cur?'on':''} ${all?'done':''}" data-act="ck-phase" data-i="${i}" role="tab" aria-selected="${i===cur}">${all?'✓ ':''}${x.n}</button>`; }).join('')}</div>
    <section class="panel stack ck-panel">
      <div class="row between"><h2>${P.n}</h2><span class="mono small muted">${doneN}/${P.items.length}</span></div>
      <div class="ck-list">${P.items.map((t,i)=>{ const on=!!a0.ck.done[cur+'-'+i]; return `<button class="ck ${on?'on':''}" data-act="ck-item" data-k="${cur}-${i}" aria-pressed="${on}"><span class="box">${on?'✓':''}</span><span>${esc(t)}</span></button>`; }).join('')}</div>
      <div class="row between">${cur>0?`<button class="btn" data-act="ck-phase" data-i="${cur-1}">← ${ph[cur-1].n}</button>`:'<span></span>'}${cur<ph.length-1?`<button class="btn action big" data-act="ck-next">Next: ${ph[cur+1].n} →</button>`:`<button class="btn action big" data-act="debrief-go">Log the landing</button>`}</div>
    </section>
    <section class="panel"><dl class="kv"><dt>Speeds</dt><dd class="mono small">${esc(a.v)}</dd><dt>Departure</dt><dd>${esc(job.from)} runway ${esc(rwyAnalysis(job.from,job.wx,job.ac).rw)}</dd>${job.local?'':`<dt>Arrival</dt><dd>${esc(job.to)} runway ${esc(rwyAnalysis(job.to,job.wx,job.ac).rw)}</dd>`}<dt>Wind</dt><dd class="mono">${pad3(job.wx.dir)}° / ${job.wx.spd}${job.wx.gust?'G'+job.wx.gust:''} kt</dd></dl></section>
  </main>`;
}
/* the cockpit companion: live callouts on top, then the phase-by-phase page, the cabin and the panel setup */
function cockpitView(){ let h=cockpitBase().replace('<main class="wrap stack fade cockpit">', '<main class="wrap stack fade cockpit"><div class="callout-host" aria-live="assertive">'+calloutHTML()+'</div>');
  h=h.replace(/<\/main>\s*$/, cabinBlock()+'</main>'); const p=panelSetupHTML(); return p ? h.replace(/<\/main>\s*$/, p+'</main>') : h; }


/* ---------- events ---------- */
document.addEventListener('click', e=>{
  const b=e.target.closest('[data-act]'); if(!b || !S.st) return; const st=S.st; const act=b.dataset.act;
  if(act==='tour-skip'){ st.tourDone=true; save(); render(); }
  else if(act==='ck-item' && st.active){ const ck=st.active.ck; ck.done[b.dataset.k]=!ck.done[b.dataset.k]; if(b.dataset.k.startsWith('4-') && !st.active.started){ st.active.started=Date.now(); simArm(); } save(); S.keepScroll=true; render(); }
  else if(act==='ck-phase' && st.active){ st.active.ck.p=Number(b.dataset.i); save(); S.keepScroll=true; render(); }
  else if(act==='ck-next' && st.active){ const ck=st.active.ck; ck.p=ck.p+1; if(ck.p===4 && !st.active.started){ st.active.started=Date.now(); simArm(); toast('Block timer started.'); } save(); render(); window.scrollTo(0,0); }
  else if(act==='debrief-go'){ S.view='flight'; S.debrief=true; try{ history.replaceState(null,'','#flight'); }catch(_){} render(); const fm=document.getElementById('debrief'); if(fm) simPrefill(fm); window.scrollTo(0,0); }
});

/* what each difficulty means, in one line, under the choice on the name form */
const DIFF_SHORT = { casual:`Forgiving landings, step-by-step help in the first chapters, and more time for story deadlines.`,
  standard:`The career as designed. A rough landing costs you pay.`,
  expert:`Real rules: checklist, fuel reserves and instrument weather enforced, tighter story deadlines, 15% more pay.` };
document.addEventListener('change', e=>{ if(e.target.name!=='pdiff') return; const d=document.querySelector('.setup-diff-d'); if(d) d.textContent=DIFF_SHORT[e.target.value]||''; });
