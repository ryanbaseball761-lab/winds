/* =====================================================================
   feat-watch.js: Watch mode
   For people trying the game without Microsoft Flight Simulator. When no sim is connected, the flight page offers
   "Watch this flight": the game flies it by itself in about a minute, through the same live-flight code a real
   flight uses (takeoff, the radio, the story's moments in the air, the landing, the result).
   Watched flights are marked in the logbook and never count for The Market, the landing league or records.
   ===================================================================== */
const WATCH={run:null};
function watchOn(){ return !!(S.st && uiP().watch===true); }
function watchFlight(){ const st=S.st, a=st&&st.active; if(!a||WATCH.run||a.started) return; const job=a.job, from=AP[job.from], to=AP[job.local?job.from:job.to]; if(!from||!to) return;
  const local=!!job.local || job.from===to.code; const A=AC[job.ac]||{};
  const CR={ga:5500,stol:4500,bush:4500,amph:3500,hp:8500,twin:9500,turbo:14000,regional:21000,jet:33000,airliner:35000,widebody:37000};
  const est=(job.est||plan(job).est||30); const dist=Math.max(1,distNm(from,to)); const cruise=Math.round(Math.min(CR[A.cls]||6500, 2500+dist*260)/500)*500;
  const brg=(Math.atan2(to.lon-from.lon,to.lat-from.lat)*180/Math.PI+360)%360;
  if(!st.tourDone){ st.tourDone=true; S.wizOpen=false; }
  const mcp0=S.mcp; S.mcp=null; clearTimeout(S.simTimer); S.simState='live'; a.watched=true; S.view='flight'; S.keepScroll=false;
  const rec={id:'w'+Date.now(), armedAt:Date.now(), phase:'parked'}; const lerp=(x,y,f)=>x+(y-x)*f;
  const N=64; const steps=[[0,'parked']]; for(let i=0;i<3;i++) steps.push([0,'taxi']); for(let i=1;i<=N;i++) steps.push([i/(N+1),'air']); steps.push([1,'land']); for(let i=0;i<3;i++) steps.push([1,'taxi']); steps.push([1,'parked']);
  const mk=(f,ph)=>{ const air=ph==='air'; let lat=lerp(from.lat,to.lat,f), lon=lerp(from.lon,to.lon,f);
    if(local&&air){ const r=0.06*Math.sin(Math.PI*f); lat=from.lat+r*Math.cos(2*Math.PI*f); lon=from.lon+r*Math.sin(2*Math.PI*f); }
    const prof=local?Math.min(1,f/0.25,(1-f)/0.25):Math.min(1,f/0.18,(1-f)/0.22); const alt=Math.round((local?2500:cruise)*Math.max(0,prof));
    const vs=!air?0:(f<0.18?1200:f>0.78?-900:0); const agl=air?Math.max(50,alt-(from.el||0)):0; const vapp=+(((A.v||'').match(/(?:Approach|Vapp|Vref)\s*~?(\d+)/)||[])[1]) || Math.round((A.cruise||120)*0.55); const tas=!air?0:(f>0.85?vapp:alt<3000?Math.min((A.cruise||110)*0.8,250):(A.cruise||120)); const ias=Math.round(!air?(ph==='taxi'?12:0):Math.min(tas/(1+0.02*alt/1000), alt<10000?250:340));
    return { position:{lat,lon,hdg:brg,altFt:air?alt:(from.el||0), aglFt:agl}, motion:{onGround:!air, gs:ph==='parked'?0:air?Math.round(tas+8):14, ias, vsFpm:vs, hdg:brg},
      systems:{engineRunning:true, fuelLb:Math.round((A.burn||60)*(1.05+(est/60)*(1-f)))},
      ext:{ flaps:{handle:air&&f>0.93?1:0,left:0,right:0,overspeed:false,damaged:false}, gear:{retractable:false,down:true,overspeed:false}, warnings:{stall:false,overspeed:false}, attitude:{bank:0,pitch:air?(vs>0?6:vs<0?-2:1):0}, controls:{yokeX:0}, lights:{landing:true}, autopilot:air&&f>0.2&&f<0.75, weather:{windKt:8,windDir:Math.round(brg),visSm:10,inCloud:false}, transponder:{mode:'alt'} },
      recorder:rec, aircraft:{title:A.n||job.ac}, watch:true }; };
  const fpm=120+Math.round(Math.random()*90);
  const tdPt=(()=>{ try{ const ends=rwyEnds(to.code||(job.local?job.from:job.to)); if(!ends.length) return {lat:to.lat,lon:to.lon,hdg:brg}; const e=ends.slice().sort((x,y)=>Math.abs(((x.hdg-brg+540)%360)-180)-Math.abs(((y.hdg-brg+540)%360)-180))[0];
    const d=(e.disp||0)+900+Math.random()*500, h=e.hdg*Math.PI/180, kx=Math.cos(e.thr.lat*Math.PI/180)*364567; return {lat:e.thr.lat+d*Math.cos(h)/364567, lon:e.thr.lon+d*Math.sin(h)/kx, hdg:e.hdg}; }catch(_){ return {lat:to.lat,lon:to.lon,hdg:brg}; } })();
  WATCH.run={k:0, steps, timer:null, mcp0};
  const tick=()=>{ const R=WATCH.run; if(!R) return; const a2=S.st&&S.st.active;
    if(!a2 || a2.job.id!==job.id){ watchStop(true); return; }
    if(document.querySelector('.cut') || document.querySelector('.tw-sheet-bg') || document.querySelector('.beat button')){ R.timer=setTimeout(tick, 600); return; }
    const [f,ph]=R.steps[R.k]; const now=Date.now();
    if(ph==='air' && !rec.takeoff){ rec.takeoff={t:now, lat:from.lat, lon:from.lon}; rec.phase='airborne'; setTimeout(()=>window.scrollTo({top:0,behavior:'smooth'}),60); }
    if(ph==='air' && rec.takeoff){ rec.takeoff.t = now - Math.round(f*est*60000); }
    if(rec.takeoff && a2.started && a2.started > rec.takeoff.t - 60000){ a2.started = rec.takeoff.t - 60000; }
    if(ph==='land'){ rec.touchdown={fpm, lat:tdPt.lat, lon:tdPt.lon, hdg:tdPt.hdg, g:1.15, t:Math.max(now,(rec.takeoff?rec.takeoff.t:now)+95000)}; if(rec.takeoff){ rec.takeoff.t=Math.min(rec.takeoff.t, now-Math.max(95000,est*60000)); if(a2.started>rec.takeoff.t-60000) a2.started=rec.takeoff.t-60000; }; rec.bounces=0; rec.phase='landed'; }
    if(ph==='parked' && R.k===R.steps.length-1){ rec.blockIn=true; rec.blockMinutes=Math.round(est); rec.fuelNowLb=A.fuel==='elec'?45:Math.round((A.burn||60)*1.05); }
    S.sim=mk(f, ph==='land'?'taxi':ph); S.sim.systems.engineRunning = !(ph==='parked' && (R.k<1 || R.k===R.steps.length-1));
    try{ renderSimBits(); }catch(e){ console.error(e); }
    watchBar(); R.k++;
    if(R.k>=R.steps.length){ setTimeout(()=>watchStop(true), 1500); return; }
    R.timer=setTimeout(tick, (R.steps[R.k][1]==='air'?900:700)*(WATCH.fast||1)); };
  document.body.classList.add('watching'); render(); window.scrollTo(0,0); tick(); }
function watchStop(done){ const R=WATCH.run; if(!R) return; clearTimeout(R.timer); WATCH.run=null;
  const a0=S.st&&S.st.active; const simKeep=(done && a0 && a0.started && !S.showResult && S.sim && S.sim.recorder && S.sim.recorder.touchdown) ? S.sim : null; if(simKeep){ delete a0._lastAir; delete a0.hold; S.view='flight'; S.debrief=true; }
  S.mcp=R.mcp0; S.sim=null; S.simState=S.mcp?'waiting':'off'; if(S.mcp){ try{ simPoll(true); }catch(_){} }
  const st=S.st; if(!done && st && st.active && st.active.watched){ st.active.started=null; st.active.watched=false; save(); toast('Watch mode stopped. The flight is still booked.'); }
  document.querySelectorAll('.watch-bar').forEach(e=>e.remove()); document.body.classList.remove('watching'); if(!S.debrief) S.keepScroll=true; render();
  if(simKeep){ const fm=document.getElementById('debrief'); if(fm){ const keep=S.sim; S.sim=simKeep; try{ simPrefill(fm); }finally{ S.sim=keep; } } window.scrollTo(0,0); } }
function watchBar(){ const R=WATCH.run; if(!R) return; let el=document.querySelector('.watch-bar'); if(!el){ document.body.insertAdjacentHTML('beforeend', `<div class="watch-bar" role="status"><span class="wb-dot"></span><b>Watch mode</b> <span class="wb-t"></span><span class="wb-track"><span class="wb-fill"></span></span><button class="btn sm ghost" data-act="watch-stop">Stop</button></div>`); el=document.querySelector('.watch-bar'); }
  const [f,ph]=R.steps[Math.min(R.k,R.steps.length-1)]; const txt=ph==='parked'?(R.k<1?'Engine start':'Parked at the gate'):ph==='taxi'?(f<0.5?'Taxiing out':'Taxiing in'):ph==='land'?'Touchdown':(f<0.18?'Climbing out':f>0.78?'Descending':'Cruising');
  el.querySelector('.wb-t').textContent=txt; el.querySelector('.wb-fill').style.width=Math.round(100*R.k/R.steps.length)+'%'; }
document.addEventListener('click', e=>{
  if(e.target.closest('[data-act="watch-go"]')){ e.preventDefault(); watchFlight(); }
  else if(e.target.closest('[data-act="watch-stop"]')) watchStop(false);
  else if(e.target.closest('[data-act="watch-tog"]')){ uiP().watch=!watchOn(); save(); toast(watchOn()?'Watch mode is on.':'Watch mode is off.'); S.keepScroll=true; render(); } });

/* the offer on the flight page */
AFTER_RENDER.push(function watchOffer(){ if(S.view!=='flight' || !S.st || !S.st.active || S.st.active.started || S.showResult || S.simState==='live' || WATCH.run || !watchOn()) return; const m=document.querySelector('main'); if(!m||m.querySelector('.watch-card')) return;
  const steps=[...m.children].find(e=>/Set up MSFS/.test(e.textContent||'') && e.offsetHeight<260); const pass=m.querySelector('section.pass'); const host=steps||pass; if(!host) return;
  const html = `<section class="watch-card"><div class="wc-in"><div class="wc-txt"><p class="label">No simulator connected</p><h3>Watch this flight</h3><p class="small">The game flies it for you in about a minute: the takeoff, the radio, what happens in the air, the landing. Then the story goes on.</p></div><button class="btn action wc-go" data-act="watch-go"><span class="wc-play">▶</span> Watch the flight</button></div><p class="tiny muted wc-foot">Have MSFS? Load the flight and it connects by itself. Watched flights are marked in your logbook and don't count in The Market.</p></section>`;
  host.insertAdjacentHTML('beforebegin', html);
  const id=S.st.active.job.id+':'+S.st.day; if(S._wcSeen!==id){ S._wcSeen=id; const c=m.querySelector('.watch-card'); setTimeout(()=>{ const r=c.isConnected&&c.getBoundingClientRect(); if(r && !document.querySelector('.cut') && (r.top<60 || r.top>window.innerHeight-120)) c.scrollIntoView({block:'center',behavior:'smooth'}); else if(r && document.querySelector('.cut')) S._wcSeen=null; },350); } });
/* the Settings switch */
AFTER_RENDER.push(function watchSetting(){ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const m=document.querySelector('main'); if(!m||m.querySelector('.watch-row')) return; const p=m.querySelector('section.panel'); if(!p) return;
  p.insertAdjacentHTML('beforeend', `<div class="row between watch-row" style="margin-top:16px;gap:12px;flex-wrap:wrap"><div><b>Watch mode</b><p class="small muted" style="margin:2px 0 0">With no simulator connected, the flight page offers to fly a booked flight for you so you can follow the story. Watched flights are marked in your logbook and don't count in The Market or the landing league.</p></div><button class="btn sm" data-act="watch-tog">${watchOn()?'Turn off':'Turn on'}</button></div>`); });
/* the first-flight setup screen: offer Watch mode when no sim is connected, and never pop up during a watched flight */
(function(){ const base=tourHTML; tourHTML=function(st){ if(WATCH.run) return ''; return base(st); };
  const wb=wizardHTML; wizardHTML=function(st){ const h=wb(st); if(S.simState==='live') return h;
    const row=`<div class="row between" style="gap:10px;flex-wrap:wrap"><span class="small">No simulator here? <b>Watch mode</b> flies the story's flights for you.</span><button class="btn sm" data-act="watch-tog">${watchOn()?'✓ Watch mode on':'Turn on Watch mode'}</button></div>`;
    return h.replace('<div class="wiz-sec"><b>Voices</b>', '<div class="wiz-sec wiz-wsec">'+row+'</div><div class="wiz-sec"><b>Voices</b>'); };
})();
/* watched flights: marked, and kept out of competition */
AFTER_RESULT.unshift(function watchMark(st, job, f, res){ if(!(f&&f.watched)) return; if(st.log&&st.log[0]){ st.log[0].watched=true; st.log[0].verified=false; } const o=st.last&&st.last.out; if(o&&o.notes) o.notes.push('Flown in Watch mode.'); job._watched=true; });
(function(){ const i=AFTER_RESULT.findIndex(f=>f.name==='mktReport'); if(i<0) return; const base=AFTER_RESULT[i]; AFTER_RESULT[i]=function mktReport(st,job,f,res){ if(job._watched || (f&&f.watched)) return; return base(st,job,f,res); }; })();
AFTER_RENDER.push(function watchWords(){ if(!WATCH.run) return; document.querySelectorAll('main .livewx .label').forEach(e=>{ if(/MSFS/.test(e.textContent)) e.textContent='Weather'; }); });
/* no MSFS chatter while the game is flying itself */
(function(){ const t=toast; toast=function(m,...r){ if(WATCH.run && /MSFS|simulator|SimConnect/i.test(String(m))) return; return t(m,...r); }; })();
document.head.insertAdjacentHTML('beforeend', `<style id="watch">
.watch-bar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:12px;padding:10px 14px;background:#1a1d21;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:14px;min-width:420px;max-width:calc(100vw - 24px)}
.watch-bar .wb-dot{width:9px;height:9px;border-radius:50%;background:#e0705a;animation:wbp 1.4s infinite}
@keyframes wbp{0%,100%{opacity:1}50%{opacity:.3}}
.watch-bar .wb-t{color:#c9c2b4;min-width:110px}
.watch-bar .wb-track{flex:1;height:4px;background:rgba(255,255,255,.08);border-radius:2px;overflow:hidden;min-width:80px}
.watch-bar .wb-fill{display:block;height:100%;background:#e0705a;transition:width .6s linear}
main .watch-card{margin:0 0 18px;padding:18px 22px;border:1px solid rgba(224,112,90,.35);border-radius:6px;background:linear-gradient(100deg,rgba(224,112,90,.10),rgba(224,112,90,.02) 60%)}
main .watch-card .wc-in{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
main section.watch-card h3{font-size:24px!important;margin:2px 0 6px;letter-spacing:0}
main .watch-card .wc-txt p.small{margin:0;max-width:640px;color:#c9c2b4}
main .watch-card .wc-go{font-size:16px;padding:12px 20px}
main .watch-card .wc-play{display:inline-block;margin-right:6px}
main .watch-card .wc-foot{margin:10px 0 0}
body.watching main{padding-bottom:84px}
body.watching main .guide-card, body.watching main .note-btn, body.watching main [data-act="debrief"], body.watching main .fo-host{display:none!important}
@media (max-width:520px){ .watch-bar{min-width:0;left:12px;right:12px;transform:none} .watch-bar .wb-track{display:none} }
@media (prefers-reduced-motion: reduce){ .watch-bar .wb-dot{animation:none} }
</style>`);
/* the game was closed or reloaded during a watched flight: back to the gate, ready to watch again (not "MSFS dropped out") */
setTimeout(function watchRecover(){ const a=S.st&&S.st.active; if(!a||!a.watched||WATCH.run) return; a.started=null; a.watched=false; delete a._lastAir; delete a.hold; delete a._landedAt; delete a.recId; save(); if(S.view==='flight') render(); }, 300);
