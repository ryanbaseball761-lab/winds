/* =====================================================================
   THE MARKET (0.95): the multiplayer side. Jobs > Market.
   Join with a company name and every flight you finish counts on a shared board: charter work wins market share
   at airports, network runs win turf. Leading an airport pays: +10% on legit jobs there. Holding turf keeps
   customs friendlier there; flying into someone else's turf, they tip customs off.
   Seasons run two weeks with three contracts a week. Prizes are paid in game cash.
   The server address comes from release.json ("market"). Until there is one, the tab explains what's coming.
   ===================================================================== */
VIEWS.push(['market','Market']); VIEW_META.market=['The Market','Other pilots, the same islands, two weeks to win them'];
(function(){ const g=NAV5.find(x=>x.v==='board'); if(g && !g.tabs.some(t=>t[0]==='market')) g.tabs.push(['market','Market']); })();
function mktBase(){ return (storeCfg().market||'').replace(/\/$/,''); }
function mktMe(){ try{ return JSON.parse(localStorage.getItem('tw.market')||'null'); }catch(_){ return null; } }
function mktSetMe(m){ localStorage.setItem('tw.market', JSON.stringify(m)); }
function mktCached(){ if(S.mkt) return S.mkt; try{ S.mkt=JSON.parse(localStorage.getItem('tw.mktState')||'null'); }catch(_){} return S.mkt; }
function mktDevice(){ let d=localStorage.getItem('tw.device'); if(!d){ d='d'+Math.random().toString(36).slice(2)+Date.now().toString(36); localStorage.setItem('tw.device',d); } return d; }
async function mktCall(path, body){ const base=mktBase(); if(!base) return {error:'no_server'}; const me=mktMe(); const token=me&&me.token;
  if(window.twNative && window.twNative.market && /^https:/.test(base)) return await window.twNative.market({base, path, body, token});
  try{ const r=await fetch(base+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined}); return {status:r.status, json:await r.json().catch(()=>null)}; }catch(_){ return {error:'offline'}; } }
function mktTake(st){ if(!st) return; S.mkt=st; S.mktAt=Date.now(); try{ localStorage.setItem('tw.mktState', JSON.stringify(st)); }catch(_){} mktEvents(st); }
async function mktRefresh(force){ if(!mktBase()) return; if(!force && S.mktAt && Date.now()-S.mktAt<5*6e4) return; const r=await mktCall('/v1/state'); if(r.json && !r.error) mktTake(r.json); if(S.view==='market') render(); }
setTimeout(()=>mktRefresh(true), 6000); setInterval(()=>mktRefresh(false), 10*6e4);

/* news that concerns you lands on the phone */
function mktEvents(st){ const me=mktMe(); if(!me||!st||!st.events) return; const seen=me.lastEvt||0; const mine=st.events.filter(e=>e.t>seen && (e.ids||[]).includes(me.id)).slice(0,3).reverse(); me.lastEvt=Math.max(seen,...st.events.map(e=>e.t)); mktSetMe(me);
  if(S.st) mine.forEach(e=>{ try{ phonePush({from:'contact', fromName:'The Market', text:e.text}); }catch(_){} }); }

/* your flights count */
AFTER_RESULT.push(function mktReport(st, job, f, res){ const me=mktMe(); if(!me||!me.token||!mktBase()||!ownsFull()||res.crash) return; const o=st.last&&st.last.out; if(!o) return;
  const body={from:job.from, to:job.local?job.from:job.to, ac:job.ac, kind:job.network?'net':'legit', pay:Math.round(o.pay||0), grade:res.grade, blockMin:Math.round(res.block||job.est||0), fid:(st.cid||'c')+'-'+st.flights};
  mktCall('/v1/flight', body).then(r=>{ if(r.json&&r.json.ok&&!r.json.dup){ if(r.json.state) mktTake(r.json.state); toast(`The Market: +${r.json.pts} points`); } else if(r.status===422 && r.json) toast(`The Market didn't count that flight: ${r.json.error}.`); }); });

/* what leading means in your game */
function mktLead(k){ const s=mktCached(), me=mktMe(); const a=s&&s.airports&&s.airports[k]; if(!a||!me) return {}; return { legit: a.legit&&a.legit.leader===me.id, turf: a.net&&a.net.leader===me.id, rivalTurf: a.net&&a.net.leader&&a.net.leader!==me.id ? (s.who[a.net.leader]||{}).company : null }; }
GEN_JOB_STEPS.push(function mktPay(st, L){ if(!L||!mktMe()||!ownsFull()) return L; for(const j of L){ if(j.network||j.kind==='story'||j.mktLead) continue; if(mktLead(j.from).legit||mktLead(j.to).legit){ j.mktLead=1; j.pay=Math.round(j.pay*1.1/10)*10; } } return L; });
(function(){ const o=nightEdge; nightEdge=function(job){ let e=o(job); if(job&&job.network&&mktMe()&&ownsFull()){ const m=mktLead(job.to); if(m.turf) e+=6; else if(m.rivalTurf) e-=6; } return e; }; })();

/* the tab */
function mktSwatch(c){ return `<i class="mk-sw" style="background:${esc(c||'#888')}"></i>`; }
function mktDays(t){ const d=Math.max(0,(t-Date.now())/864e5); return d>=1?`${Math.floor(d)} day${Math.floor(d)===1?'':'s'}`:`${Math.max(1,Math.round(d*24))} h`; }
function marketView(){ const st=S.st, base=mktBase(), me=mktMe(), s=mktCached();
  const intro=`<p class="mk-lede">Every pilot in The Market flies the same islands. Charter work wins you market share at an airport; night runs win you turf. Lead an airport and its legit jobs pay you 10% more. Hold the turf and customs leaves you alone there. Fly into someone else's turf and they'll make a phone call.</p>`;
  if(!ownsFull()) return `<main class="wrap stack fade"><section class="panel mk-hero"><p class="label">The Market</p><h2>Play against other pilots</h2>${intro}<p><button class="btn primary" data-act="store-open">Part of the full story</button></p></section></main>`;
  if(!base) return `<main class="wrap stack fade"><section class="panel mk-hero"><p class="label">The Market</p><h2>Opens at launch</h2>${intro}<p class="small muted">Seasons run two weeks, with three contracts a week and prizes in game cash. Your company name and the airports, aircraft and pay of your flights are shared with other players. Nothing else.</p></section></main>`;
  if(!me||me.hidden) return `<main class="wrap stack fade"><section class="panel mk-hero"><p class="label">The Market</p><h2>Put your company on the board</h2>${intro}
    <div class="mk-join"><label class="field"><span>Company name</span><input id="mk-co" maxlength="28" value="${esc((st.company&&st.company.name)||((st.pilot&&st.pilot.name)?st.pilot.name.split(' ')[0]+' Air':'Coral Wing Charters'))}"></label>
    <label class="row small" style="gap:8px;margin:8px 0"><input type="checkbox" id="mk-ok"> Share my company name and my flights (airports, aircraft, pay, grade) with other players</label>
    <button class="btn primary" data-act="mk-join">Join this season</button><p class="small muted" id="mk-msg" aria-live="polite"></p></div></section></main>`;
  if(!s) return `<main class="wrap stack fade"><section class="panel"><p>Loading The Market…</p><button class="btn sm" data-act="mk-refresh">Try again</button></section></main>`;
  const W=s.who||{}, nm=id=>esc((W[id]||{}).company||'?'), col=id=>(W[id]||{}).color, ai=id=>(W[id]||{}).bot?' <span class="tiny muted">AI</span>':'';
  const near=Object.keys(s.airports||{}).filter(k=>AP[k]&&AP[st.loc]&&distNm(AP[st.loc],AP[k])<=150).sort((a,b)=>distNm(AP[st.loc],AP[a])-distNm(AP[st.loc],AP[b])).slice(0,8);
  const prizes=(s.me&&s.me.prizes)||[];
  return `<main class="wrap stack fade mk">
    <section class="panel mk-top"><div><p class="label">Season ${s.season} · ends in ${mktDays(s.endsAt)}</p><h2>${mktSwatch(me.color)} ${esc(me.company)}</h2></div><div class="ro-strip"><div><small>Rank</small><b class="mono">${s.me&&s.me.rank?'#'+s.me.rank:'—'}</b></div><div><small>Points</small><b class="mono">${(s.me&&s.me.pts)||0}</b></div><div><small>Pilots this season</small><b class="mono">${s.players}</b></div></div><button class="btn sm ghost" data-act="mk-refresh">Refresh</button></section>
    ${prizes.length?`<section class="panel mk-prize"><p class="label">You won</p>${prizes.map(p=>`<div class="row between" style="padding:6px 0"><span>${esc(p.title)}</span><button class="btn sm primary" data-act="mk-claim" data-id="${esc(p.id)}">Collect ${money(p.amount)}</button></div>`).join('')}</section>`:''}
    <div class="mk-grid">
      <section class="panel"><div class="section-title"><h2>The board</h2></div><ol class="mk-board">${(s.top||[]).slice(0,10).map(r=>`<li class="${s.me&&r.id===s.me.id?'me':''}"><span class="n">${r.rank}</span>${mktSwatch(col(r.id))}<b>${nm(r.id)}</b>${ai(r.id)}<span class="mono">${r.pts}</span></li>`).join('')}</ol></section>
      <section class="panel"><div class="section-title"><h2>This week's contracts</h2></div>${(s.tenders||[]).map(t=>`<div class="mk-t"><div class="row between"><b>${esc(t.title)}</b><span class="mono">${money(t.prize)}</span></div><p class="small muted">${esc(t.d)} · ends in ${mktDays(t.ends)}</p><div class="mk-bar"><span style="width:${t.top?Math.min(100,Math.round(t.mine/t.top*100)):0}%"></span></div><p class="tiny muted">You: ${t.mine} · ${t.leader?`Leader: ${nm(t.leader)} with ${t.top}`:'Nobody yet'}</p></div>`).join('')}</section>
    </div>
    <section class="panel"><div class="section-title"><h2>Near ${esc(st.loc)}</h2><span class="small muted">who leads, within 150 nm</span></div>${near.length?`<table class="mk-near"><thead><tr><th>Airport</th><th>Charter work</th><th>Night runs</th></tr></thead><tbody>${near.map(k=>{ const a=s.airports[k]; return `<tr><td><b class="mono">${k}</b> <span class="small muted">${esc(AP[k].isl)}</span></td><td>${a.legit?`${mktSwatch(col(a.legit.leader))}${nm(a.legit.leader)} ${a.legit.share}%${a.legit.leader!==me.id?` <span class="tiny muted">(you ${a.legit.mine}%)</span>`:''}`:'<span class="muted">open</span>'}</td><td>${a.net?`${mktSwatch(col(a.net.leader))}${nm(a.net.leader)}${a.net.leader!==me.id&&a.net.mine?` <span class="tiny muted">(you ${a.net.mine} runs)</span>`:''}`:'<span class="muted">open</span>'}</td></tr>`; }).join('')}</tbody></table>`:'<p class="muted">Nobody has flown near here this season. First come, first served.</p>'}</section>
    <section class="panel"><div class="section-title"><h2>On the radio</h2></div><ul class="mk-feed">${(s.events||[]).slice(0,15).map(e=>`<li><span class="tiny muted mono">${new Date(e.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span> ${esc(e.text)}</li>`).join('')||'<li class="muted">Quiet so far.</li>'}</ul></section>
  </main>`; }
document.addEventListener('click', async e=>{ const b=e.target.closest('[data-act="mk-join"],[data-act="mk-refresh"],[data-act="mk-claim"]'); if(!b) return; const a=b.dataset.act;
  if(a==='mk-refresh'){ S.mktAt=0; await mktRefresh(true); return; }
  if(a==='mk-join'){ const msg=document.getElementById('mk-msg'); if(!(document.getElementById('mk-ok')||{}).checked){ if(msg) msg.textContent='Tick the box to share your flights first.'; return; } const co=(document.getElementById('mk-co')||{}).value||''; b.disabled=true; if(msg) msg.textContent='Joining…';
    const L=licence(); const r=await mktCall('/v1/join',{company:co, name:(S.st.pilot&&S.st.pilot.name)||'', deviceId:mktDevice(), licence:L&&L.key}); b.disabled=false;
    if(r.json&&r.json.token){ mktSetMe({token:r.json.token, id:r.json.id, color:r.json.color, company:co.trim(), joined:Date.now(), lastEvt:Date.now()}); toast(`${co.trim()} is on the board.`); await mktRefresh(true); render(); } else if(msg) msg.textContent=(r.json&&r.json.error)||'Couldn\'t reach The Market. Try again in a minute.'; return; }
  if(a==='mk-claim'){ b.disabled=true; const r=await mktCall('/v1/claim',{id:b.dataset.id}); if(r.json&&r.json.ok){ txn(S.st, r.json.amount, 'Gifts & windfalls', 'The Market prize'); save(); toast(`${money(r.json.amount)} from The Market.`); S.mktAt=0; await mktRefresh(true); } else { b.disabled=false; toast('Couldn\'t collect that prize right now.'); } } });
AFTER_RENDER.push(function mktOpen(){ if(S.view==='market') mktRefresh(false); });

document.head.insertAdjacentHTML('beforeend', `<style>
.mk-lede{font-size:16px;line-height:1.6;max-width:68ch}.mk-hero h2{font-size:34px;margin:4px 0 10px}
.mk-top{display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap}.mk-top h2{margin:4px 0 0;display:flex;align-items:center;gap:10px}
.mk-sw{display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:6px;vertical-align:-1px}
.mk-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media (max-width:820px){.mk-grid{grid-template-columns:1fr}}
.mk-board{list-style:none;margin:0;padding:0}.mk-board li{display:grid;grid-template-columns:28px auto 1fr auto;align-items:center;gap:6px;padding:8px 0;border-top:1px solid var(--line)}.mk-board li .n{font-family:var(--f-display);font-weight:700;color:var(--muted)}.mk-board li.me b{color:var(--amb)}
.mk-t{padding:10px 0;border-top:1px solid var(--line)}.mk-t p{margin:2px 0}.mk-bar{height:6px;background:var(--line);border-radius:3px;overflow:hidden;margin:6px 0 2px}.mk-bar span{display:block;height:100%;background:var(--amb)}
.mk-near{width:100%}.mk-near td{padding:7px 6px;border-top:1px solid var(--line)}
.mk-feed{list-style:none;margin:0;padding:0}.mk-feed li{padding:6px 0;border-top:1px solid var(--line);font-size:14px}
</style>`);
