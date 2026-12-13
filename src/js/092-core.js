/* ===================== B1. ECONOMY: upkeep for your fleet and crew, and things worth buying ===================== */
const UPKEEP = { SF50:300, CJ4:700, B38M:1800, B748:4000 };
const WAGES = { loaders:120, fo:350 };
const SAFEHOUSES = [ {id:'flat',n:'Back-street flat in Cole Bay',cost:25000,perk:'Heat −1 every new day'},
  {id:'villa',n:'Gated villa above Cupecoy',cost:120000,perk:'Heat −2 every new day, laundering fees −5%'},
  {id:'strip',n:'Private strip on a quiet cay',cost:600000,perk:'Network runs pay +20%, Heat −3 every new day'} ];
function safeLevel(st){ const c=crime(st); return SAFEHOUSES.findIndex(s=>s.id===c.safe); }
function dailyCosts(st){ const d=st.story.done; const L=[]; const c=crime(st); const keeps=!c.ending || c.ending==='kingpin';   /* after any other ending, Castillo's aircraft and crew are gone, and so are their bills */
  if(keeps) FLEET.forEach(f=>{ if(d[f[0]] && UPKEEP[f[1]]) L.push([`${f[2]} (${f[3]}) upkeep`, UPKEEP[f[1]]]); }); if(c.crew && keeps){ for(const k in WAGES) if(crewHas(st,k)) L.push([`${CREW.find(x=>x.id===k).n} wages`, WAGES[k]]); }
  if(st.w && st.w.ins) L.push(['Hull insurance', insDaily(st)]);
  for(const k in (st.owned||{})) if(AC[k]) L.push([`Your ${AC[k].n}: hangar and upkeep`, ownUpkeep(k)]);
  return L; }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="buy-safe"]'); if(!b||!S.st) return; const s=SAFEHOUSES.find(x=>x.id===b.dataset.v); if(!s||S.st.cash<s.cost) return; txn(S.st,-s.cost,'Property',s.n); crime().safe=s.id; save(); toast(`Bought: ${s.n}.`); S.keepScroll=true; render(); });

