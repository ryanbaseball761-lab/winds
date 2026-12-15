/* =====================================================================
   zz-calm.js: a calmer, clearer game (loaded last)
   1. Quiet by default: no music, no ambient noise, no radio static, no synthesized voices. Each can be turned on in Settings.
   2. Scenes never move on by themselves (unless you turn Auto on), and the game doesn't flash through between two scenes.
   3. The phone is pointed out the first time a message arrives.
   ===================================================================== */

/* ---------- 1. sound ---------- */
(function(){ try{ if(!localStorage.getItem('tw.quiet1')){ localStorage.setItem('tw.quiet1','1'); localStorage.setItem('tw.sfx','off'); localStorage.setItem('tw.voice','off'); } }catch(_){} })();
function musicOn(){ try{ return !!(S.st && uiP().music===true); }catch(_){ return false; } }
(function(){ const play=MUSIC.play.bind(MUSIC); MUSIC.play=function(k){ if(!musicOn()) return; return play(k); }; })();
/* the ambient beds (rain, jet idle, ramp noise) and radio crackle are gone for good */
ambStart=function(){}; ambSync=function(){}; crackle=function(){};
try{ if(typeof TW_AMB!=='undefined' && TW_AMB.node){ TW_AMB.node.stop(); TW_AMB.node=null; } }catch(_){}
/* synthesized voices only when the player turns Voices on */
(function(){ const SS=window.speechSynthesis; if(!SS) return; const sp=SS.speak.bind(SS); SS.speak=function(u){ if(!(typeof voiceOn==='function' && voiceOn())) return; return sp(u); }; })();
/* Settings: one clear sound section */
AFTER_RENDER.push(function soundSettings(){ return; /* the game has no audio now: no sound settings */ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const m=document.querySelector('main'); if(!m||m.querySelector('.calm-sound')) return; const p=m.querySelector('section.panel'); if(!p) return;
  const sfx=sfxOn(), mus=musicOn(), vo=voiceOn();
  p.insertAdjacentHTML('afterbegin', `<div class="calm-sound" style="margin:0 0 16px"><p class="label">Sound</p><div class="stack" style="gap:6px;margin-top:6px">
    <label class="row" style="gap:8px"><input type="checkbox" data-act="calm-snd" data-k="sfx" ${sfx?'checked':''}> Sound effects (phone, clicks)</label>
    <label class="row" style="gap:8px"><input type="checkbox" data-act="calm-snd" data-k="music" ${mus?'checked':''} ${sfx?'':'disabled'}> Music ${sfx?'':'<span class="small muted">(turn sound effects on first)</span>'}</label>
    <label class="row" style="gap:8px"><input type="checkbox" data-act="calm-snd" data-k="voice" ${vo?'checked':''}> Read lines aloud (computer voice)</label></div></div>`); });
document.addEventListener('change', e=>{ const i=e.target.closest&&e.target.closest('[data-act="calm-snd"]'); if(!i||!S.st) return; const k=i.dataset.k;
  try{ if(k==='sfx') localStorage.setItem('tw.sfx', i.checked?'on':'off'); if(k==='voice') localStorage.setItem('tw.voice', i.checked?'on':'off'); }catch(_){}
  if(k==='music'){ uiP().music=i.checked; if(!i.checked){ try{ MUSIC.stop(); }catch(_){} } }
  if(k==='sfx' && !i.checked){ try{ MUSIC.stop(); }catch(_){} }
  save(); S.keepScroll=true; render(); });

/* ---------- 2. scenes ---------- */
/* timed cards (grade, Heat, "Chapter complete") wait for a click like everything else, unless Auto is on */
(function(){ const base=cutscene; cutscene=function(opt){ try{ if(opt && opt.shots && !(typeof cutAuto==='function' && cutAuto())) opt.shots=opt.shots.map(s=> (s && !Array.isArray(s) && s.card && s.auto) ? Object.assign({}, s, {auto:0}) : s); }catch(_){} return base.apply(this, arguments); }; })();
/* between two scenes the screen stays dark instead of flashing the game for a moment */
const CUT_VEIL={el:null, t:null};
function cutVeil(on){ if(on){ if(!CUT_VEIL.el){ const v=document.createElement('div'); v.className='cut-veil'; document.body.appendChild(v); CUT_VEIL.el=v; } clearTimeout(CUT_VEIL.t); CUT_VEIL.t=setTimeout(()=>cutVeil(false), 350); }
  else { if(document.querySelector('.cut')){ CUT_VEIL.t=setTimeout(()=>cutVeil(false), 300); return; } if(CUT_VEIL.el){ CUT_VEIL.el.classList.add('off'); const v=CUT_VEIL.el; CUT_VEIL.el=null; setTimeout(()=>v.remove(), 260); } } }
new MutationObserver(muts=>{ for(const m of muts){ for(const n of m.removedNodes){ if(n.classList && n.classList.contains('cut')){ cutVeil(true); return; } } } }).observe(document.body, {childList:true});
/* a scene that's ending keeps the veil up while it fades, so the next one can take over */
(function(){ const o=cutEnd; if(typeof o!=='function') return; cutEnd=function(el, opt){ try{ cutVeil(true); }catch(_){} return o.apply(this, arguments); }; })();

/* ---------- 2b. the page never jumps while you're reading or scrolling ----------
   Background redraws (MSFS checks, phone messages, timers) keep your place, and nothing the game does on its own
   can scroll the page while you've scrolled in the last few seconds without clicking anything. */
const CALM_IN={wheel:0, act:0};
['wheel','touchmove'].forEach(t=>addEventListener(t,()=>{ CALM_IN.wheel=Date.now(); },{passive:true,capture:true}));
addEventListener('keydown',e=>{ if(/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && !(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))) CALM_IN.wheel=Date.now(); else CALM_IN.act=Date.now(); },true);
addEventListener('pointerdown',e=>{ if(e.clientX>=document.documentElement.clientWidth) CALM_IN.wheel=Date.now(); else CALM_IN.act=Date.now(); },true);
function calmReading(){ return Date.now()-CALM_IN.wheel<4000 && CALM_IN.wheel>CALM_IN.act; }
(function(){ const so=window.scrollTo.bind(window); window.scrollTo=function(a,b){ try{ const y=typeof a==='object'&&a?a.top:b; if(calmReading() && y!=null && Math.abs(y-window.scrollY)>40 && Date.now()-CALM_IN.act>1500) return; }catch(_){} return so.apply(window, arguments); };
  const si=Element.prototype.scrollIntoView; Element.prototype.scrollIntoView=function(){ if(calmReading() && Date.now()-CALM_IN.act>1500) return; return si.apply(this, arguments); };
  const base=render; render=function(){ if(calmReading()) S.keepScroll=true; return base.apply(this, arguments); }; })();

/* ---------- 3. the phone, pointed out once ---------- */
function phoneHasBadge(){ try{ const b=document.querySelector('[data-act="w-phone"]'); if(!b) return false; return [...b.querySelectorAll('b,i,span,em')].some(e=>/[1-9]/.test(e.textContent||'') && e.offsetParent!==null && getComputedStyle(e).display!=='none'); }catch(_){ return false; } }
AFTER_RENDER.push(function phoneIntro(){ return; /* the corner popup does this job now */ const st=S.st; if(!st||(st.ui&&st.ui.phoneTip)||!phoneHasBadge()||document.querySelector('.tour-offer,.tour-tip')) return; if(document.querySelector('.cut,.tw-sheet-bg,.title-screen,.phone-tip,.after-go')) return;
  const b=document.querySelector('[data-act="w-phone"]'); if(!b) return; const r=b.getBoundingClientRect(); if(!r.width) return;
  const tip=document.createElement('div'); tip.className='phone-tip'; tip.setAttribute('role','status');
  tip.innerHTML=`<b>Your phone</b><p>Mari, Dez and others text you here. Some messages ask for a reply. The number shows how many are new.</p><button class="btn sm primary" type="button">Got it</button>`;
  tip.style.top=(r.bottom+10)+'px'; tip.style.right=Math.max(12, window.innerWidth-r.right-8)+'px'; document.body.appendChild(tip);
  tip.querySelector('button').addEventListener('click', ()=>{ st.ui=st.ui||{}; st.ui.phoneTip=1; save(); tip.remove(); }); setTimeout(()=>{ if(tip.isConnected){ st.ui=st.ui||{}; st.ui.phoneTip=1; save(); tip.remove(); } }, 15000);
  b.addEventListener('click', ()=>{ st.ui=st.ui||{}; st.ui.phoneTip=1; save(); tip.remove(); }, {once:true}); });

document.head.insertAdjacentHTML('beforeend', `<style id="calm">
.cut-veil{position:fixed;inset:0;background:#000;z-index:9999;transition:opacity .25s;pointer-events:none}
.cut-veil.off{opacity:0}
.phone-tip{position:fixed;z-index:9500;width:260px;padding:12px 14px;background:#1b1f24;border:1px solid var(--amb,#e0a43a);border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,.5);font-size:14px}
.phone-tip p{margin:4px 0 10px;color:#c9c2b4;line-height:1.45}
.phone-tip::before{content:"";position:absolute;top:-7px;right:16px;width:12px;height:12px;background:#1b1f24;border-left:1px solid var(--amb,#e0a43a);border-top:1px solid var(--amb,#e0a43a);transform:rotate(45deg)}
</style>`);

/* ---------- 4. after a chapter: the result stays until you choose to continue ---------- */
function afterKeyNow(){ const st=S.st, L=st&&st.last; if(!S.showResult||!L||!L.job||L.job.kind!=='story'||!CRIME_IDS.has(L.job.story)) return null; return L.job.id+':'+(L.job.accepted||'')+':'+(L.res&&L.res.score); }
AFTER_RENDER.push(function afterContinue(){ const k=afterKeyNow(); if(!k||S.view!=='flight') return; const c=crime(S.st); c.afterSeen=c.afterSeen||{}; if(c.afterSeen[k]) return; const m=document.querySelector('main'); if(!m) return; m.querySelectorAll('section.choice:not(.made)').forEach(x=>x.style.display='none'); m.querySelectorAll('[data-act="accept-story"],[data-act="story-go"],[data-act="after-replay"]').forEach(b=>{ const r=b.closest('.row')||b; r.style.display='none'; }); if(m.querySelector('.after-go')) return;
  m.insertAdjacentHTML('afterbegin', `<section class="panel after-go"><p class="label">You're on the ground</p><h3 style="margin:2px 0 10px">See what happens next</h3><button class="btn primary" data-act="after-go">Continue the story ▶</button></section>`); });
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="after-go"]')||!S.st) return; const k=afterKeyNow(); const c=crime(S.st); c.afterSeen=c.afterSeen||{}; if(k){ c.afterSeen[k]=1; const ks=Object.keys(c.afterSeen); if(ks.length>40) delete c.afterSeen[ks[0]]; } save(); playAftermath(); });
document.head.insertAdjacentHTML('beforeend', `<style>main .after-go{border:1px solid var(--amb,#e0a43a)!important;background:rgba(224,164,58,.06)!important} main .after-go h3{font-size:22px}</style>`);

/* ---------- 5. maps look like a chart: ocean, a grid, a compass, and the islands ----------
   The game has no coastline data, so each island is drawn as a soft shape at the middle of its airports,
   sized roughly like the real island. Works on the flight-page map and the big Map page. */
const ISLE_SIZE=[ // [match in the island name, width nm, height nm, tilt degrees]
  ['cuba',380,50,-12],['dominican',150,70,-5],['haiti',160,60,0],['jamaica',120,35,-8],['puerto rico',95,32,0],['trinidad',45,40,0],['bahamas',22,10,30],['turks',20,10,0],
  ['guadeloupe',35,28,0],['martinique',30,16,-60],['dominica',12,25,-10],['lucia',12,23,-10],['vincent',10,17,-10],['grenada',10,17,-20],['barbados',12,18,-10],['tobago',22,7,-30],
  ['antigua',12,10,0],['barbuda',10,8,0],['kitts',14,5,-40],['nevis',6,6,0],['montserrat',6,9,-10],['anguilla',14,4,-30],['saint-martin',8,7,0],['sint maarten',8,7,0],['barth',6,3,0],
  ['saba',3,3,0],['eustatius',4,4,-30],['tortola',11,4,-10],['virgin gorda',8,4,-30],['anegada',9,3,0],['thomas',12,4,0],['john',7,3,0],['croix',20,6,0],['vieques',18,4,0],['culebra',6,3,0],
  ['aruba',18,6,-40],['bonaire',22,7,-60],['curaçao',35,10,-40],['curacao',35,10,-40],['cayman',22,6,0],['providenciales',14,6,0],['grenadines',5,3,-20],['bequia',4,2,0],['mustique',3,2,0],['canouan',3,2,0],['carriacou',5,3,0],['margarita',35,15,0]];
function isleSize(name){ const n=String(name||'').toLowerCase(); for(const [k,w,h,r] of ISLE_SIZE) if(n.includes(k)) return [w,h,r]; return [5,4,0]; }
function isleGroups(){ if(isleGroups.c) return isleGroups.c; const g={}; for(const k in AP){ const a=AP[k]; if(a.water) continue; const nm=String(a.isl||k).replace(/\s*\(.*\)/,'').trim(); (g[nm]=g[nm]||{n:nm,lat:0,lon:0,c:0}); g[nm].lat+=a.lat; g[nm].lon+=a.lon; g[nm].c++; }
  return (isleGroups.c=Object.values(g).map(x=>({n:x.n, lat:x.lat/x.c, lon:x.lon/x.c}))); }
function chartFit(svg, pts){ /* two known airports on the map -> lat/lon to x/y */ if(pts.length<2) return null; const [p1,p2]=pts; const latm=(p1.lat+p2.lat)/2, k=Math.cos(latm*Math.PI/180); let sx,sy;
  if(Math.abs(p2.lat-p1.lat)>0.02 && Math.abs(p2.lat-p1.lat)>=Math.abs(p2.lon-p1.lon)*k){ sy=(p2.y-p1.y)/(p2.lat-p1.lat); sx=-sy*k; } else if(Math.abs(p2.lon-p1.lon)>0.02){ sx=(p2.x-p1.x)/(p2.lon-p1.lon); sy=-sx/k; } else return null;
  if(!isFinite(sx)||!isFinite(sy)||sx<=0) return null; return {X:lon=>p1.x+(lon-p1.lon)*sx, Y:lat=>p1.y+(lat-p1.lat)*sy, nm:sy<0?-sy/60:sy/60}; }
function chartLayer(svg, fit){ const vb=(svg.getAttribute('viewBox')||'0 0 400 260').split(/[\s,]+/).map(Number); const [x0,y0,W,H]=vb; const id='ch'+Math.random().toString(36).slice(2,7);
  let land=''; for(const g of isleGroups()){ const x=fit.X(g.lon), y=fit.Y(g.lat); const [w,h,r]=isleSize(g.n); const rx=Math.max(2.5,w*fit.nm/2), ry=Math.max(2,h*fit.nm/2); if(x<x0-rx*2||x>x0+W+rx*2||y<y0-ry*2||y>y0+H+ry*2) continue;
    land+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})"><ellipse rx="${(rx*1.08).toFixed(1)}" ry="${(ry*1.15).toFixed(1)}" class="ch-reef"/><ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" class="ch-land"/><ellipse cx="${(-rx*0.25).toFixed(1)}" cy="${(ry*0.1).toFixed(1)}" rx="${(rx*0.55).toFixed(1)}" ry="${(ry*0.6).toFixed(1)}" class="ch-hill"/></g>`; }
  let grid=''; const step=fit.nm*30; if(step>18){ for(let gx=x0+((fit.X(Math.ceil(0))%step)+step)%step; gx<x0+W; gx+=step) grid+=`<line x1="${gx.toFixed(1)}" y1="${y0}" x2="${gx.toFixed(1)}" y2="${y0+H}"/>`; for(let gy=y0+step/2; gy<y0+H; gy+=step) grid+=`<line x1="${x0}" y1="${gy.toFixed(1)}" x2="${x0+W}" y2="${gy.toFixed(1)}"/>`; }
  const cr=Math.min(W,H)*0.07, cx=x0+W-cr-10, cy=y0+H-cr-10;
  return `<g class="chart-bg" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#16384a"/><stop offset="1" stop-color="#0b1c26"/></radialGradient></defs><rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="url(#${id})"/><g class="ch-grid">${grid}</g>${land}
    <g class="ch-rose" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><circle r="${cr.toFixed(1)}"/><path d="M0 ${-cr} L${cr*0.18} 0 L0 ${cr} L${-cr*0.18} 0Z"/><text y="${(-cr-3).toFixed(1)}">N</text></g></g>`; }
AFTER_RENDER.push(function chartMaps(){ try{
  document.querySelectorAll('svg.if-map:not([data-chart])').forEach(svg=>{ svg.dataset.chart=1; const a=S.st&&S.st.active; if(!a) return; const j=a.job, A=AP[j.from], B=AP[j.local?j.from:j.to]; const s1=svg.querySelector('.r-start'), s2=svg.querySelector('.r-end'); if(!s1||!s2||!A||!B||A===B) return;
    const fit=chartFit(svg,[{lat:A.lat,lon:A.lon,x:+s1.getAttribute('cx'),y:+s1.getAttribute('cy')},{lat:B.lat,lon:B.lon,x:+s2.getAttribute('cx'),y:+s2.getAttribute('cy')}]); if(fit) svg.insertAdjacentHTML('afterbegin', chartLayer(svg, fit)); });
}catch(_){} });
document.head.insertAdjacentHTML('beforeend', `<style id="chart">
svg .chart-bg .ch-land{fill:#2f4a3a;stroke:#c9b98a;stroke-opacity:.55;stroke-width:.8}
svg .chart-bg .ch-hill{fill:#3d5a44;opacity:.8}
svg .chart-bg .ch-reef{fill:#1f5a68;opacity:.55}
svg .chart-bg .ch-grid line{stroke:#8fb4c8;stroke-opacity:.08;stroke-width:1}
svg .chart-bg .ch-rose circle{fill:none;stroke:#c9b98a;stroke-opacity:.35}
svg .chart-bg .ch-rose path{fill:#c9b98a;opacity:.45}
svg .chart-bg .ch-rose text{fill:#c9b98a;opacity:.6;font-size:10px;text-anchor:middle;font-family:var(--f-mono,monospace)}
</style>`);

/* ---------- details drawer holds the dispatch tables ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>.dispatch.dsp-in{border:0!important;background:none!important;padding:0!important;margin:0 0 14px!important;box-shadow:none!important}</style>`);

/* ---------- first-flight walkthrough: a few spotlight steps over the real flight page, once ---------- */
const TOUR_STEPS = [
  {sel:'.chapter-hero', t:'This is the chapter', b:'The story so far and your goal for this flight. Every chapter of the story is one real flight in MSFS.'},
  {sel:'.pass', t:'Your ticket', b:'Where you fly from and to, the aircraft, how long it takes and what it pays. Load this exact aircraft at the departure airport in MSFS.'},
  {sel:'.fsetup', t:'Set up MSFS', b:'Match these five boxes in the MSFS world map before you load in: parking spot, fuel, time of day, runways and weather. The fuel box tells you how much to put in.'},
  {sel:'.tg-btn, .guide-card', t:'Help flying the plane', b:'New to this aircraft? The guide shows the speeds and steps. Once you fly, the step-by-step card tells you what to do next.'},
  {sel:'.pass [data-act="start"]', t:'Start the flight', b:'With the game connected to MSFS, the flight starts by itself when the engine runs. Not connected? Press Start flight, fly it, then log the landing.'},
  {sel:'.watch-card', t:'No simulator handy?', b:'Watch the game fly the chapter for you. Handy for trying the story first.'},
  {sel:'.flight-more', t:'Everything else', b:'Weights, fuel math, airport notices and the route. You never need it to play, but it is there if you like the detail.'},
  {sel:'.cb-phone', t:'Your phone', b:'Messages from Mari, Dez and others arrive here. A dot means something new.'}
];
function tourDone(){ try{ return !!(S.st && S.st.ui && S.st.ui.tour1); }catch(_){ return true; } }
function tourEnd(){ document.querySelectorAll('.tour-veil,.tour-tip,.tour-ring,.tour-offer').forEach(e=>e.remove()); try{ S.st.ui=S.st.ui||{}; S.st.ui.tour1=1; S.st.ui.phoneTip=1; save(); }catch(_){} }
function tourShow(i){
  document.querySelectorAll('.tour-tip,.tour-ring').forEach(e=>e.remove());
  let step, el; while(i<TOUR_STEPS.length){ step=TOUR_STEPS[i]; el=[...document.querySelectorAll(step.sel)].find(x=>x.offsetParent!==null); if(el) break; i++; }
  if(i>=TOUR_STEPS.length) return tourEnd();
  el.scrollIntoView({block:'center'}); window.__tourScroll=Date.now();
  setTimeout(()=>{ const r=el.getBoundingClientRect(); const ring=document.createElement('div'); ring.className='tour-ring';
    Object.assign(ring.style,{left:(r.left-6)+'px',top:(r.top-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'}); document.body.appendChild(ring);
    const total=TOUR_STEPS.length; const tip=document.createElement('div'); tip.className='tour-tip';
    tip.innerHTML=`<p class="label">Quick tour · ${i+1} of ${total}</p><h3>${step.t}</h3><p>${step.b}</p><div class="row between"><button class="btn sm ghost" data-tour="skip">Skip tour</button><button class="btn sm primary" data-tour="next">${i+1>=total?'Done':'Next'}</button></div>`;
    document.body.appendChild(tip); const below = r.bottom+tip.offsetHeight+24 < innerHeight; const tw=Math.min(380, innerWidth-24);
    tip.style.width=tw+'px'; tip.style.left=Math.max(12,Math.min(innerWidth-tw-12, r.left))+'px';
    tip.style.top=(below? r.bottom+16 : Math.max(12, r.top-tip.offsetHeight-16))+'px';
    tip.dataset.i=i; tip.querySelector('[data-tour="next"]').focus({preventScroll:true}); }, 250);
}
document.addEventListener('click', e=>{ const b=e.target.closest('[data-tour]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  if(b.dataset.tour==='skip') return tourEnd(); if(b.dataset.tour==='start'){ document.querySelector('.tour-offer')?.remove(); return tourShow(0); }
  if(b.dataset.tour==='no'){ document.querySelector('.tour-offer')?.remove(); tourEnd(); try{ S.st.ui.phoneTip=0; save(); }catch(_){} return; }
  const t=document.querySelector('.tour-tip'); tourShow((+(t&&t.dataset.i)||0)+1); }, true);
document.addEventListener('keydown', e=>{ if(!document.querySelector('.tour-tip')) return; if(e.key==='Escape') tourEnd(); else if(e.key==='Enter'||e.key==='ArrowRight'){ e.preventDefault(); document.querySelector('.tour-tip [data-tour="next"]').click(); } });
addEventListener('resize', ()=>{ const t=document.querySelector('.tour-tip'); if(t) tourShow(+t.dataset.i); });
/* offer it the first time a story flight page is open and quiet (no scene, sheet or result on screen) */
AFTER_RENDER.push(function tourOffer(){ try{
  if(tourDone() || (S.st&&(S.st.log||[]).length>0) || S.view!=='flight' || !S.st || !S.st.active || S.st.active.started || S.showResult) return;
  if(document.querySelector('.tour-offer,.tour-tip,.cut,.title-screen,.tw-sheet')) return;
  const main=document.querySelector('main'); const hero=main&&main.querySelector('.chapter-hero'); if(!hero) return;
  const d=document.createElement('section'); d.className='tour-offer';
  d.innerHTML=`<div><b>First flight?</b> <span class="small">Take a 30-second tour of this page: where the flight info is and how to set up MSFS.</span></div><div class="row"><button class="btn sm ghost" data-tour="no">No thanks</button><button class="btn sm primary" data-tour="start">Show me around</button></div>`;
  hero.before(d); }catch(_){} });
document.head.insertAdjacentHTML('beforeend', `<style>
.tour-offer{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid var(--amb,#e0a43a);background:rgba(224,164,58,.07);border-radius:10px;padding:12px 16px}
.tour-ring{position:fixed;z-index:9998;border:2px solid var(--amb,#e0a43a);border-radius:10px;box-shadow:0 0 0 9999px rgba(0,0,0,.62);pointer-events:none;transition:all .2s}
.tour-tip{position:fixed;z-index:9999;background:var(--panel,#15191d);border:1px solid var(--amb,#e0a43a);border-radius:10px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.tour-tip h3{margin:4px 0 6px} .tour-tip p{margin:0 0 12px;line-height:1.45}
</style>`);

/* the instructor tag now lives in the card's label; the corner badge covered the label and the pay */
document.head.insertAdjacentHTML('beforeend', `<style>.jcard.checkout::before{content:none!important;display:none!important}
/* leave room at the bottom so the floating "Back to your flight" button never covers a card or a button */
body.has-r6pill main{padding-bottom:84px}</style>`);
setInterval(()=>{ const on=!!document.querySelector('.r6-pill:not([hidden])') && getComputedStyle(document.querySelector('.r6-pill')).display!=='none'; document.body.classList.toggle('has-r6pill', on); }, 1000);
/* splash: the logo text vanishes first so it never ghosts over the title page text while fading */
document.head.insertAdjacentHTML('beforeend', `<style>#tw-splash.out .sp-in{opacity:0!important;transition:opacity .12s!important}</style>`);

/* ---------- no audio anywhere: every sound, music and voice switch is off and hidden ---------- */
try{ localStorage.setItem('tw.sfx','off'); localStorage.setItem('tw.voice','off'); }catch(_){}
window.sfxOn=function(){ return false; }; window.voiceOn=function(){ return false; }; window.musicOn=function(){ return false; };
try{ if(typeof MUSIC!=='undefined' && MUSIC){ ['play','start','next','resume'].forEach(k=>{ if(typeof MUSIC[k]==='function') MUSIC[k]=function(){}; }); } }catch(_){}
document.head.insertAdjacentHTML('beforeend', `<style>.voice-btn,.cut-auto,[data-act="voice-test"],[data-act="sfx-toggle"],[data-act="voice"],[data-act="music-tog"],[data-act="mute"]{display:none!important}</style>`);
/* desktop app: the window's minimise / maximise / close buttons sit over the top-right corner; keep the phone, search and settings clear of them */
document.head.insertAdjacentHTML('beforeend', `<style>html.tw-app .cbar{padding-right:max(150px, calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw) + 16px))!important}</style>`);

/* ---------- phone: messages that no longer fit the story expire, and new ones are impossible to miss ---------- */
function chDoneN(){ try{ return mainChapters().filter(m=>S.st.story.done[m.id]).length; }catch(_){ return 0; } }
function phoneExpired(m){ if(!m || m.ans!=null) return false; const p=PHONE_POOL.find(x=>x.id===m.pid); const opts=(p&&p.opts)||m.optsFull; if(!opts) return false;
  if(p && (p.not||[]).some(id=>wDone(id))) return true; if(m.chAt!=null && chDoneN()-m.chAt>=2) return true; if(m.chAt==null && m.day!=null && S.st && S.st.day-m.day>=4) return true; return false; }
function phoneSweep(){ try{ if(!S.st) return; let n=0; twW().phone.msgs.forEach(m=>{ if(phoneExpired(m)){ m.ans=-1; m.ansT='No reply. That was a while ago now.'; m.reply=null; m.read=true; n++; } }); if(n) save(); }catch(_){} }
(function(){ const base=phonePush; phonePush=function(m){ if(m && m.chAt==null) m.chAt=chDoneN(); const r=base.apply(this,arguments); setTimeout(phPop, 300); return r; }; })();
(function(){ const base=phoneBadge; phoneBadge=function(){ phoneSweep(); return base.apply(this,arguments); }; })();
(function(){ const base=openPhone; openPhone=function(tab){ phoneSweep(); document.querySelectorAll('.ph-pop').forEach(e=>e.remove()); if(!tab){ try{ const M=twW().phone.msgs.filter(m=>!m.read||phoneNeedsAnswer(m)); const nB=M.filter(phoneBiz).length, nP=M.length-nB, nG=(r5().gUnread||0); const pick = nP ? 'msgs' : nB ? 'biz' : nG ? 'group' : null; if(pick){ S._phTab=pick; S.phTab=pick; return base.call(this, pick); } }catch(_){} } return base.apply(this,arguments); }; })();
(function(){ const base=toast; toast=function(t){ if(/^Your phone buzzes/.test(String(t||''))) return; return base.apply(this,arguments); }; })();
function phPop(){ try{ const st=S.st; if(!st) return; if(document.querySelector('.cut,.title-screen,.tour-tip,.lic-overlay')){ clearTimeout(phPop._t); phPop._t=setTimeout(phPop, 1200); return; }
  const L=twW().phone.msgs.filter(m=>!m.read); document.querySelectorAll('.ph-pop').forEach(e=>e.remove()); if(!L.length) return;
  const who=[...new Set(L.map(m=>m.fromName||PH_WHO[m.from]||'Unknown number'))]; const top=L[0]; const tx=String(top.text||''); const topWho=top.fromName||PH_WHO[top.from]||'Unknown number'; const others=[...new Set(L.slice(1).map(m=>m.fromName||PH_WHO[m.from]||'Unknown number'))]; const more=L.length>1?`<p class="ph-pop-more">+ ${L.length-1} more${others.length?` from ${esc(others.slice(0,3).join(', '))}${others.length>3?' and others':''}`:''}</p>`:'';
  const d=document.createElement('div'); d.className='ph-pop'; d.setAttribute('role','status');
  d.innerHTML=`<button class="ph-pop-x" aria-label="Dismiss" data-act="ph-pop-x">×</button><p class="ph-pop-k">New message</p><p class="ph-pop-who">${esc(top.fromName||PH_WHO[top.from]||'Unknown number')}</p><p class="ph-pop-t">${esc(tx.length>110?tx.slice(0,108)+'…':tx)}</p>${more}<button class="btn sm primary" data-act="w-phone">Open phone</button>`;
  document.body.appendChild(d); clearTimeout(phPop._m); phPop._m=setTimeout(()=>{ if(d.isConnected) d.classList.add('ph-mini'); }, 10000); }catch(_){} }
document.addEventListener('click', e=>{ const mini=e.target.closest('.ph-pop.ph-mini'); if(mini){ e.preventDefault(); mini.remove(); try{ openPhone(); }catch(_){} return; } if(e.target.closest('[data-act="ph-pop-x"]')){ e.preventDefault(); document.querySelectorAll('.ph-pop').forEach(x=>x.remove()); try{ twW().phone.msgs.forEach(m=>{ m.read=true; }); save(); phoneBadge(); }catch(_){} } else if(e.target.closest('.ph-pop [data-act="w-phone"]')) setTimeout(()=>document.querySelectorAll('.ph-pop').forEach(x=>x.remove()),0); }, true);
document.head.insertAdjacentHTML('beforeend', `<style>
.ph-pop{position:fixed;bottom:84px;right:16px;z-index:9000;width:320px;max-width:calc(100vw - 32px);background:#161b20;border:1px solid #e8735a;border-radius:12px;padding:14px 16px 14px;box-shadow:0 14px 40px rgba(0,0,0,.55);-webkit-app-region:no-drag}
.ph-pop p{margin:0}.ph-pop-k{font-size:12px;color:#e8735a;font-weight:600}.ph-pop-who{font-weight:700;margin-top:2px!important}.ph-pop-t{margin:4px 0 10px!important;color:#d6d9dc;line-height:1.4}.ph-pop-more{font-size:12px;color:#9aa3ab;margin:-4px 0 10px!important}
.ph-pop-x{position:absolute;top:6px;right:8px;background:none;border:0;color:#9aa3ab;font-size:20px;cursor:pointer;line-height:1}
.cb-phone b{background:#e8735a!important;color:#fff!important;font-weight:700!important;min-width:16px;height:16px;line-height:16px!important;border-radius:8px!important;font-size:10px!important;top:6px!important;right:2px!important;padding:0 4px!important}
.lic-overlay .lic-front h2{color:#1d2a33!important}.lic-overlay .lic-front .label{color:#5b6670!important}
.r8-phq{background:#0f1418!important;border:1px solid #2a323a!important;border-radius:8px!important;padding:8px 10px!important;color:#e6e8ea!important;font:inherit!important;font-size:14px!important;outline:none}.r8-phq:focus{border-color:#e8735a!important}
label.check{display:flex!important;align-items:center!important;gap:10px}label.check input{margin:0!important;flex:none}
.ph-pop.ph-mini{width:auto;padding:8px 14px;cursor:pointer}.ph-pop.ph-mini .ph-pop-t,.ph-pop.ph-mini .ph-pop-more,.ph-pop.ph-mini .btn,.ph-pop.ph-mini .ph-pop-x{display:none}.ph-pop.ph-mini .ph-pop-who{display:inline;margin:0 0 0 6px!important}.ph-pop.ph-mini .ph-pop-k{display:inline}
</style>`);
AFTER_RENDER.push(function phPopKeep(){ if(document.querySelector('.lic-overlay,.cut')){ document.querySelectorAll('.ph-pop').forEach(e=>e.remove()); return; } if(!document.querySelector('.ph-pop') && S.st && twW().phone.msgs.some(m=>!m.read) && !phPop._dismissed) phPop(); });

/* ---------- after a main-story flight, the Story page is home: no separate result page to read first ---------- */
AFTER_RENDER.push(function landToStory(){ const k=afterKeyNow(); if(!k || S.view!=='flight') return; const c=crime(S.st); c.afterSeen=c.afterSeen||{}; if(c.afterSeen[k] || S._landedTo===k) return;
  S._landedTo=k; setTimeout(()=>{ if(S.view==='flight'){ S.view='story'; S.storyTab='chapter'; S.keepScroll=false; render(); try{ scrollTo(0,0); }catch(_){} } }, 0); });
AFTER_RENDER.push(function storyLanded(){ if(S.view!=='story') return; const st=S.st, L=st&&st.last; const k=afterKeyNow(); if(!k) return; const m=document.querySelector('main'); if(!m || m.querySelector('.landed')) return;
  const c=crime(st); const seen=c.afterSeen&&c.afterSeen[k]; const g=L.res&&L.res.grade, pay=L.out&&(L.out.pay-((L.job.story==='CR4'&&st.jetPaid)?Math.min(st.jetPaid,L.out.pay):0));   /* The Offer: Castillo's training money isn't flight pay */ const where=placeName(L.job.to);
  const crashed=!!(L.res&&L.res.crash); const line=`<b>${esc(L.job.title)}</b> · ${crashed?'crashed at':'landed at'} ${esc(where)}${g?` · Grade ${esc(g)}`:''}${pay?` · ${money(pay)}`:''}`;
  m.insertAdjacentHTML('afterbegin', seen ? `<section class="panel landed done"><span class="small">Last flight: ${line}</span><button class="btn sm ghost" data-act="landed-details">Flight details</button></section>`
    : `<section class="panel landed"><p class="label">${crashed?'It went wrong':'You\'re on the ground'}</p><p style="margin:2px 0 12px">${line}</p><div class="row" style="gap:10px"><button class="btn primary" data-act="after-go">${crashed?'See what happens ▶':'Continue the story ▶'}</button><button class="btn sm ghost" data-act="landed-details">Flight details</button></div></section>`);
  if(!seen){ [...m.children].forEach(x=>{ if(!x.classList.contains('landed')) x.style.display='none'; }); } });
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="landed-details"]')) return; e.preventDefault(); S.view='flight'; S.showResult=true; S.keepScroll=false; render(); try{ scrollTo(0,0); }catch(_){} });
/* the aftermath scene ends on the Story page, showing what comes next */
(function(){ const base=playAftermath; playAftermath=function(){ if(S.view==='flight' && afterKeyNow()){ S.view='story'; } return base.apply(this,arguments); }; })();
document.head.insertAdjacentHTML('beforeend', `<style>main .landed{border:1px solid #e8735a!important;margin-bottom:18px!important}main .landed.done{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px!important;border-color:rgba(255,255,255,.1)!important}</style>`);
/* with "Skip all cutscenes" on, Continue opens the result screen where the choice is made, instead of a scene */
(function(){ const base=playAftermath; playAftermath=function(){ if(uiP().skipCuts){ S.view='flight'; S.showResult=true; S.keepScroll=false; render(); try{ scrollTo(0,0); }catch(_){} return; } return base.apply(this,arguments); }; })();
/* a story chapter whose departure time has already passed today flies tomorrow: the clock never runs backwards */
AFTER_RENDER.push(function storyClock(){ const st=S.st, a=st&&st.active; if(!a || a.started || a._clockOk || !a.job || a.job.kind!=='story' || a.job.dep==null) return; a._clockOk=1;
  if(a.job.dep >= st.clock-20){ save(); return; } const keep=a; try{ rest(st); }catch(_){} st.active=keep; st.clock=Math.max(st.clock, a.job.dep-30); save();
  setTimeout(()=>{ toast(`Its departure time had already passed, so you slept on it: it's now day ${st.day}, ${hhmm(st.clock)}, and the chapter is ready.`); render(); }, 50); });
