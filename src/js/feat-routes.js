/* =====================================================================
   feat-routes.js: more of the Caribbean, and you choose where to go
   1. Destinations spread out: places you haven't been, or haven't been lately, come up more.
      The same airport rarely shows twice on one board.
   2. First visit to an airport pays 15% more.
   3. Your own charter: once a day, pick any airport your plane can reach and the game finds you work there.
   ===================================================================== */
const _destUsed={key:'', n:{}};
(function(){ const base=pickDest; pickDest=function(st, from, acId, arch, targetNm){ try{
  if(S._forceDest && AP[S._forceDest]) return S._forceDest;
  const regions=allowedRegions(st), a=AC[acId], out=[];
  for(const code in AP){ if(code===from) continue; const ap=AP[code]; if(!regions.includes(ap.r)) continue;
    if(ap.water && !(arch.id==='dive'||arch.id==='honeymoon'||arch.id==='realestate'||arch.id==='film')) continue;
    if(!apOk(st, code, acId)) continue; if(arch.airline && longestRwy(ap) < 6500) continue;
    const d=distNm(AP[from], ap); if(d < 8 || d > a.range*0.8) continue; out.push({code, d}); }
  if(!out.length) return null;
  const tol=Math.max(30, targetNm*0.45); let C=out.filter(x=>Math.abs(x.d-targetNm)<=tol); if(C.length<5) C=out.slice().sort((x,y)=>Math.abs(x.d-targetNm)-Math.abs(y.d-targetNm)).slice(0,6);
  const key=st.loc+'|'+st.day; if(_destUsed.key!==key){ _destUsed.key=key; _destUsed.n={}; }
  const recent={}; (st.log||[]).slice(0,12).forEach(f=>{ if(f&&f.to) recent[f.to]=(recent[f.to]||0)+1; });
  const w=C.map(x=>{ let v=1-Math.abs(x.d-targetNm)/(tol*2.2); v=Math.max(0.15,v);
    v*= (st.visited&&st.visited[x.code]) ? 1 : 2.4; v*= recent[x.code] ? 1/(1+recent[x.code]*1.2) : 1.4; v*= _destUsed.n[x.code] ? 0.25 : 1; return v; });
  let t=Math.random()*w.reduce((s,v)=>s+v,0); let pickC=C[C.length-1].code; for(let i=0;i<C.length;i++){ t-=w[i]; if(t<=0){ pickC=C[i].code; break; } }
  _destUsed.n[pickC]=(_destUsed.n[pickC]||0)+1; return pickC;
}catch(e){ return base(st, from, acId, arch, targetNm); } }; })();

/* first visit pays 15% more */
GEN_JOB_STEPS.push(function firstVisitPay(st, L){ if(!L) return L; for(const j of L){ if(j.firstVisit||j.local||j.kind==='story'||j.network||!AP[j.to]||(st.visited&&st.visited[j.to])) continue; j.firstVisit=1; j.pay=Math.round(j.pay*1.15/10)*10; } return L; });
AFTER_RENDER.push(function firstVisitChip(){ if(S.view!=='board') return; document.querySelectorAll('main .chip.new').forEach(c=>{ if(c.textContent==='New airport') c.textContent='New airport +15%'; }); });

/* your own charter: pick the destination */
function ownCharterLeft(st){ const w=twW(); return w.ownDay===st.day ? 0 : 1; }
function ownCharterSheet(){ const st=S.st; if(!st) return; if(st.active){ toast('Finish or cancel your current flight first.'); return; }
  const acs=eligibleAircraft(st); if(!acs.length){ toast('No aircraft available.'); return; }
  const ac=S._ownAc && acs.includes(S._ownAc) ? S._ownAc : (loadedAircraft().id && acs.includes(loadedAircraft().id) ? loadedAircraft().id : acs[0]);
  const regions=allowedRegions(st), A=AC[ac], q=(S._ownQ||'').toLowerCase();
  const L=Object.keys(AP).filter(k=>k!==st.loc && regions.includes(AP[k].r) && !AP[k].water && apOk(st,k,ac)).map(k=>({k, d:distNm(AP[st.loc],AP[k])})).filter(x=>x.d>=8 && x.d<=A.range*0.8)
    .filter(x=>!q || x.k.toLowerCase().includes(q) || String(AP[x.k].n||'').toLowerCase().includes(q) || String(islOf(x.k)||'').toLowerCase().includes(q))
    .sort((x,y)=>(((st.visited||{})[x.k]?1:0)-((st.visited||{})[y.k]?1:0)) || x.d-y.d).slice(0,40);
  const left=ownCharterLeft(st);
  twSheet('Pick your destination', `<p class="small muted">Once a day you can choose where you fly. Pick an airport the ${esc(A.n||ac)} can reach from ${esc(st.loc)} and ${(typeof castGone==='function'&&castGone(st,'mari'))?'the office':'Mari'} finds a client going there. It pays a little less than the board.</p>
    ${left?'':'<p class="small" style="color:var(--amb)">You\'ve used today\'s charter. Sleep, and you can pick again tomorrow.</p>'}
    <div class="row" style="gap:8px;margin:10px 0;flex-wrap:wrap"><select id="own-ac" style="min-width:200px">${acs.map(k=>`<option value="${esc(k)}" ${k===ac?'selected':''}>${esc(AC[k].n||k)}</option>`).join('')}</select><input id="own-q" placeholder="Search airport or island" value="${esc(S._ownQ||'')}" style="flex:1;min-width:180px"></div>
    <div class="own-list">${L.map(x=>`<button class="own-ap" data-act="own-go" data-to="${esc(x.k)}" ${left?'':'disabled'}><b class="mono">${esc(x.k)}</b><span>${esc(AP[x.k].n||'')}<small>${esc(islOf(x.k)||'')}</small></span><span class="mono small">${Number(Math.round(x.d)).toLocaleString()} nm</span>${(st.visited||{})[x.k]?'':'<span class="chip new">New +15%</span>'}</button>`).join('')||'<p class="small muted">Nothing in range.</p>'}</div>`); }
function ownCharterMake(to){ const st=S.st; const ac=S._ownAc||(document.getElementById('own-ac')||{}).value; const arches=ARCH.filter(a=>!a.network && !a.local && !a.airline && a.id!=='festival' && a.id!=='starling' && a.id!=='special' && (a.w==null||a.w>0) && (!a.cls||a.cls.includes(AC[ac].cls)) && (typeof archOk!=='function'||archOk(st,a)));
  const order=arches.sort(()=>Math.random()-0.5); let job=null; const keep=S._forceDest; const ea=eligibleAircraft; S._forceDest=to; eligibleAircraft=()=>[ac];
  try{ for(const a of order){ for(let i=0;i<3 && !job;i++){ let j=makeJob(st, a, false); if(j && j.to===to){ const KEEP=['longLegs','placeWords','traineeDaylight','noScenicHubs','placeTowns','townsIn','daylightWork','townsIn2','sensibleRequests','netBriefFix','calmLabel','timeFits','goneInBriefs','departureFits','farAwayJobs','placeTidy','islandErrands']; for(const g of (typeof GEN_JOB_STEPS!=='undefined'?GEN_JOB_STEPS:[])){ if(!j) break; if(!KEEP.includes(g.name)) continue; try{ const r=g(st,[j]); if(Array.isArray(r)) j=r[0]||null; }catch(_){} } if(j) job=j; } } if(job) break; } }catch(_){} finally{ S._forceDest=keep; eligibleAircraft=ea; }
  if(!job){ toast('Nobody is flying there today. Try another airport.'); return; }
  job.pay=Math.round(job.pay*0.9/10)*10; job.own=1; if(!(st.visited||{})[to] && !job.firstVisit){ job.firstVisit=1; job.pay=Math.round(job.pay*1.15/10)*10; }
  st.jobs=(st.jobs||[]).filter(j=>!j.own); st.jobs.unshift(job); twW().ownDay=st.day; save(); twSheetClose(); S.view='board'; render(); toast(`${(typeof castGone==='function'&&castGone(S.st,'mari'))?'The office':'Mari'} found you a client to ${placeName(to)}. It's at the top of the board.`); }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-open"],[data-act="own-go"]'); if(!b||!S.st) return; if(b.dataset.act==='own-open') ownCharterSheet(); else ownCharterMake(b.dataset.to); });
document.addEventListener('input', e=>{ if(e.target&&e.target.id==='own-q'){ S._ownQ=e.target.value; clearTimeout(S._ownT); S._ownT=setTimeout(()=>{ const box=document.querySelector('.tw-sheet .own-list'); if(!box) return; const tmp=document.createElement('div'); const keep=twSheet; let html=''; twSheet=(t,h)=>{ html=h; }; try{ ownCharterSheet(); }finally{ twSheet=keep; } tmp.innerHTML=html; const nl=tmp.querySelector('.own-list'); if(nl) box.innerHTML=nl.innerHTML; }, 120); } });
document.addEventListener('change', e=>{ if(e.target&&e.target.id==='own-ac'){ S._ownAc=e.target.value; twSheetClose(); ownCharterSheet(); } });
AFTER_RENDER.push(function ownCharterBtn(){ if(S.view!=='board'||!S.st||S.st.active) return; const m=document.querySelector('main'); if(!m||m.querySelector('.own-btn')) return; const h=m.querySelector('.jl-head, .jlist'); if(!h) return;
  h.insertAdjacentHTML('beforebegin', `<div class="row between own-btn" style="margin:0 0 10px;gap:10px;flex-wrap:wrap"><span class="small muted">Want to go somewhere else?</span><button class="btn sm" data-act="own-open">Pick your destination${ownCharterLeft(S.st)?'':' (tomorrow)'}</button></div>`); });
document.head.insertAdjacentHTML('beforeend', `<style id="own">
.own-list{display:flex;flex-direction:column;max-height:52vh;overflow:auto;margin-top:4px}
.own-ap{display:grid;grid-template-columns:56px 1fr auto auto;gap:10px;align-items:center;text-align:left;padding:9px 6px;background:transparent;border:0;border-top:1px solid rgba(255,255,255,.06);color:inherit;cursor:pointer;font:inherit}
.own-ap:hover:not([disabled]){background:rgba(255,255,255,.04)}.own-ap[disabled]{opacity:.5;cursor:default}
.own-ap small{display:block;color:#9a9488;font-size:12px}
</style>`);

/* engine started at the wrong airport: say so, once, and keep saying it on the flight page */
SIM_TICK.push(function wrongDeparture(){ const a=S.st&&S.st.active, s=S.sim; if(!a || a.started || S.simState!=='live' || !s || !s.position || !s.systems || !s.motion) return;
  if(!(s.systems.engineRunning || !s.motion.onGround)) { a._wrongDep=null; return; } if(atDeparture(a.job)) { a._wrongDep=null; return; }
  const near=nearestAirport(s.position.lat, s.position.lon); const here = near && near.d<6 ? near.code : null; if(a._wrongDep===(here||'?')) return; a._wrongDep=here||'?'; if(!s.motion.onGround && a._wrongToasted) return; a._wrongToasted=1;
  toast(here ? `MSFS has you at ${here}. This flight leaves from ${a.job.from}, so it won't start until you're there.` : `MSFS has you away from ${a.job.from}. The flight starts once you're at ${a.job.from} with the engine running.`);
  if(S.view==='flight'){ S.keepScroll=true; render(); } });
AFTER_RENDER.push(function wrongDepBanner(){ const a=S.st&&S.st.active; if(S.view!=='flight'||!a||a.started||!a._wrongDep) return; const m=document.querySelector('main'); if(!m||m.querySelector('.wrong-dep')) return;
  m.insertAdjacentHTML('afterbegin', `<section class="panel wrong-dep" role="status" style="border-left:3px solid var(--warn)!important"><b>You're in the wrong place.</b> <span class="small">MSFS has you ${a._wrongDep!=='?'?`at ${esc(a._wrongDep)}`:`away from ${esc(a.job.from)}`}. This flight leaves from <b>${esc(a.job.from)}</b>. Move the aircraft there in MSFS (World Map → departure ${esc(a.job.from)}); the flight starts by itself when the engine runs.</span></section>`); });
