/* ===================== A. TITLE SCREEN, COLD OPEN, PLAYER SETTINGS ===================== */
function uiP(){ const st=S.st; if(!st) return {}; st.ui=st.ui||{}; return st.ui; }
function volOf(ch){ const v=uiP().vol||{}; return (v[ch]==null?80:v[ch])/100; }

/* ---- title screen on every launch ---- */
S._title = !navigator.webdriver;
function titleLastPlayed(){ try{ const t=Number(localStorage.getItem('tw.lastSeen')||0); if(!t || !S.st) return ''; const m=Math.round((Date.now()-t)/60000); return ' · last played '+(m<2?'just now' : m<60?`${m} min ago` : m<1440?`${Math.round(m/60)} h ago` : `${Math.round(m/1440)} day${m>=2880?'s':''} ago`); }catch(_){ return ''; } }
function titleHTML(){ const st=S.st; const a=st&&st.active; let cont=''; if(st){ const MC=mainChapters(); const next=MC.find(m=>!st.story.done[m.id]); const n=next?MC.indexOf(next)+1:MC.length; cont = next ? `Chapter ${n} · ${next.title}` : 'Story complete'; }
  return `<div class="ts-bg">${typeof SCENES!=='undefined'?SCENES.ramp():''}</div><div class="ts-rain"></div><div class="ts-shade"></div>
  <div class="ts-in"><div class="ts-logo"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="#c8962a" stroke-width="2"/><path d="M32 6 L36 28 L58 32 L36 36 L32 58 L28 36 L6 32 L28 28Z" fill="#c8962a"/></svg><div><h1>CALM HANDS</h1></div></div>
  <nav class="ts-menu" aria-label="Title menu">${st?`<button data-ts="continue" class="on"><b>${a?(a.started?'Resume flight':'Continue to your flight'):'Continue'}</b><span>${esc(st.pilot&&st.pilot.name||'')}${titleWhere(st)}${a?` · ${esc(a.job.from)} → ${esc(a.job.local?a.job.from:a.job.to)} · ${esc(a.job.title)}`:cont?` · ${esc(cont)}`:''}${titleLastPlayed()}</span></button>`:''}
    <button data-ts="new"><b>New game</b><span>${st?'Start a new career (your current one is kept under Careers)':'Start your career'}</span></button>
    ${st && typeof ownsFull==='function' && !ownsFull() ? `<button data-ts="buy"><b>Get the full story</b><span>${esc(priceNow().now)} once: chapters 6 to 20, every ending, The Market</span></button>`:''}
    ${(st||slotsAll().length)?`<button data-ts="careers"><b>Careers</b><span>${slotsAll().length?`${slotsAll().length+ (st?1:0)} saved · switch between them`:'Keep up to four careers'}</span></button>`:''}
    ${st?'<button data-ts="settings"><b>Settings</b><span>Sound, units, cutscenes</span></button>':''}
    <button data-ts-credits="1"><b>Credits</b><span>Who made this</span></button>
    ${window.twNative?'<button data-ts="quit"><b>Quit</b></button>':''}</nav>
  <button class="ts-new" data-ts-new="1">What's new in ${WHATS_NEW[0][0]}</button><p class="ts-foot">${(typeof BETA!=='undefined'&&BETA.on)?'<b class="ts-beta">Free beta</b> ':''}${(typeof DEMO!=='undefined')?'<b class="ts-beta">Free demo</b> ':''}v${typeof TW_VERSION!=='undefined'?TW_VERSION:''} · Found a bug? Hangar → Saves &amp; help → Report a problem<br>A story career for Microsoft Flight Simulator 2024 and 2020 · Not affiliated with Microsoft or Asobo</p></div>`; }
function showTitle(){ if(document.querySelector('.title-screen')) return; const el=document.createElement('div'); el.className='title-screen'; el.innerHTML=titleHTML(); document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add('on'));
  try{ MUSIC && MUSIC.play('title'); }catch(_){}
  const buttons=()=>[...el.querySelectorAll('.ts-menu button:not([disabled])')]; let idx=0;
  const key=e=>{ if(!document.body.contains(el)) { document.removeEventListener('keydown',key,true); return; } const B=buttons(); if(e.key==='ArrowDown'){ idx=(idx+1)%B.length; } else if(e.key==='ArrowUp'){ idx=(idx-1+B.length)%B.length; } else if(e.key==='Enter'||e.key===' '){ e.preventDefault(); B[idx].click(); return; } else return; e.preventDefault(); B.forEach((b,i)=>b.classList.toggle('on',i===idx)); };
  document.addEventListener('keydown', key, true);
  el.addEventListener('mouseover', e=>{ const b=e.target.closest('.ts-menu button'); if(b){ buttons().forEach(x=>x.classList.toggle('on',x===b)); idx=buttons().indexOf(b); } });
  el.addEventListener('click', e=>{ const b=e.target.closest('[data-ts]'); if(!b) { try{ MUSIC&&MUSIC.play('title'); }catch(_){} return; } const a=b.dataset.ts;
    if(a==='quit'){ window.close(); return; }
    if(a==='new' && S.st && !b.dataset.ok){ b.dataset.ok=1; b.querySelector('span').textContent='Click again: your current career moves to Careers'; return; }
    if(a==='careers'){ careersSheet(); return; }
    if(a==='buy'){ offerSheet(); return; }
    const close=after=>{ el.classList.remove('on'); setTimeout(()=>{ el.remove(); document.removeEventListener('keydown',key,true); S._title=false; try{ MUSIC&&MUSIC.stop(); }catch(_){} after&&after(); }, 500); };
    if(a==='continue') close(()=>{ S.view = S.st.active ? 'flight' : 'story'; render(); setTimeout(playRecapNow, 300); });
    if(a==='settings') close(()=>{ S.view='hangar'; S.hangarTab='settings'; render(); });
    if(a==='new') close(()=>{ if(S.st){ try{ backupLabeled(S.st,'Before starting a new game'); slotPut(S.st); }catch(_){} } S.st=null; try{ localStorage.removeItem(KEY); }catch(_){} S.view='board'; render(); }); }); }
/* "Previously on": only when you've been away 3+ hours */
function markSeen(){ try{ localStorage.setItem('tw.lastSeen', String(Date.now())); }catch(_){} }
setInterval(markSeen, 60000); window.addEventListener('beforeunload', markSeen);
function playRecapNow(){ try{ const st=S.st; if(!st || uiP().noRecap || uiP().skipCuts || !uiP().walk3) return; let last=0; try{ last=Number(localStorage.getItem('tw.lastSeen')||0); }catch(_){} if(Date.now()-last < 3*3600000) return; const MC=mainChapters(); const dn=MC.filter(m=>st.story.done[m.id]); if(!dn.length || (st.active&&st.active.started)) return;
  const next=MC.find(m=>!st.story.done[m.id]); const act=next?CRIME_ACTS.find(a=>a.arc===next.arc):CRIME_ACTS[CRIME_ACTS.length-1];
  const shots=[{card:true,kicker:'Previously on',title:'Calm Hands',auto:1600}].concat(dn.slice(-3).map(m=>[`Chapter ${MC.indexOf(m)+1} · ${m.title}`, null, recapOf(st,m)])); if(next) shots.push({card:true,kicker:`Up next · Chapter ${MC.indexOf(next)+1}`,title:next.title,sub:`<p>${esc(next.hook||'')}</p>`});
  cutscene({shots, col:act.col, art:SCENES.office(), onEnd:()=>{}}); }catch(_){} }

/* ---- cold open for a brand-new career: a flash-forward, then "two years earlier" ---- */
function coldOpenShots(){ const st=S.st; if(!st || (st.log||[]).length>0 || st.story.done.CW1) return [];
  const nm=(st.pilot&&st.pilot.name)||'Rookie'; const back={school:`fresh out of flight school with 250 hours in your logbook`, bush:`six years of dirt strips in Guyana behind you`, airline:`dropped by an airline cadet program after one bad night in Miami`, local:`back on the island you grew up on`}[st.backstory||'school']||`fresh out of flight school`;
  return [{card:true,kicker:'Sint Maarten · the Caribbean',title:'Calm Hands',sub:'<p>One pilot. One small favor. And how far it goes.</p>'},
    ['Princess Juliana Airport · 7:15 AM', null, `You're ${nm}, ${(st.backstory||'school')==='school'?'a newly licensed commercial pilot':'a commercial pilot'}, ${back}. Three weeks ago you answered an ad: "Charter pilot wanted. Low pay. Great views."`],
    ['Coral Wing Air', null, `Coral Wing Air is one hangar, two old Cessnas, whatever else Mari can rent that week, and a stack of unpaid bills. It flies mail, tourists and anything else that pays between the islands.`],
    ['Coral Wing Air', 'mari', `Morning. I'm Mari. I own this place, I fly the mail run every morning, and I'm the reason the lights are still on. Mostly.`],
    ['Coral Wing Air', null, `Mari took over the business when her father died. The bank wants it back. Every flight you fly helps keep it alive.`],
    ['The hangar', 'dez', `Dez. I fix the planes, I fuel the planes, and I know everybody on this island. You need something, you ask me first.`],
    ['The hangar', null, `Dez has been Coral Wing's mechanic for twelve years. He always seems to have a little extra cash. You haven't asked why. Yet.`],
    {card:true,kicker:'How it works',title:'Every chapter is a real flight',sub:'<p>Each chapter is a flight you fly in Microsoft Flight Simulator. A short scene sets it up. Load the plane at the airport shown, start the engine, and the game follows you, then grades your landing.</p><p>After some flights you make a choice that changes the story.</p>'},
    {card:true,kicker:'How money works',title:'Keep Coral Wing flying',sub:'<p>Every job pays. Rent and upkeep come out every day. Between story chapters you can fly ordinary charter jobs from the Jobs page to earn more.</p><p>Your phone (top right) is where Mari, Dez and others text you.</p>'}]; }


/* ---- units: imperial or metric everywhere ---- */
function toMetric(t){ return t.replace(/(\d[\d,]*(?:\.\d+)?)\s?lb\b/g,(m,n)=>`${Math.round(Number(n.replace(/,/g,''))*0.4536).toLocaleString()} kg`).replace(/(\d[\d,]*(?:\.\d+)?)\s?gal\b/g,(m,n)=>`${Math.round(Number(n.replace(/,/g,''))*3.785).toLocaleString()} L`); }

function perVol(p){ const met=(typeof uiP==='function')&&S.st&&uiP().metric; return met?`$${(p/3.785).toFixed(2)}/L`:`$${p.toFixed(2)}/gal`; }

/* ---- volume per channel: voices, music, effects ---- */
function voiceVol(){ return voiceVolBase()*volOf('voice')/0.8*0.8; }


/* ---- settings page additions ---- */
document.addEventListener('input', e=>{ const b=e.target.closest('[data-act="vol"]'); if(!b||!S.st) return; const u=uiP(); u.vol=u.vol||{}; u.vol[b.dataset.k]=Number(b.value); const out=b.parentElement.querySelector('b'); if(out) out.textContent=b.value; try{ actx(); }catch(_){} save(); });
document.addEventListener('change', e=>{ const b=e.target.closest('[data-act="ui-tog2"]'); if(!b||!S.st) return; uiP()[b.dataset.k]=b.checked; save(); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="units"]'); if(!b||!S.st) return; uiP().metric=b.dataset.v==='met'; save(); S.keepScroll=true; render(); });

(function(){ const s=document.createElement('style'); s.textContent=`
.title-screen{position:fixed;inset:0;z-index:12000;background:#000;color:#ece6da;opacity:0;transition:opacity .6s;overflow:hidden}.title-screen.on{opacity:1}
.ts-bg{position:absolute;inset:-6%;filter:saturate(.6) brightness(1.15) contrast(1.05);animation:tsPan 40s ease-in-out infinite alternate}.ts-bg svg{width:100%;height:100%}
@keyframes tsPan{from{transform:scale(1.05) translate(0,0)}to{transform:scale(1.15) translate(-3%,1%)}}
.ts-rain{position:absolute;inset:0;background-image:repeating-linear-gradient(105deg,rgba(255,255,255,.07) 0 1px,transparent 1px 9px);background-size:200px 200px;animation:tsRain .6s linear infinite;opacity:.5}@keyframes tsRain{to{background-position:-60px 200px}}
.ts-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.88) 0%,rgba(0,0,0,.45) 50%,rgba(0,0,0,.05) 100%)}
.ts-in{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;padding:0 9vw;max-width:760px}
.ts-logo{display:flex;align-items:center;gap:20px;margin-bottom:6vh}.ts-logo svg{width:64px;height:64px;flex:none}.ts-logo h1{margin:0;white-space:nowrap;font-size:clamp(40px,5.5vw,72px);letter-spacing:.14em;font-weight:800}.ts-logo p{margin:4px 0 0;font-family:var(--f-mono);font-size:13px;letter-spacing:.3em;text-transform:uppercase;color:#c8962a}
.ts-menu{display:grid;gap:6px;max-width:460px}.ts-menu button{display:grid;gap:2px;text-align:left;background:transparent;border:0;border-left:3px solid transparent;color:#cfc8bb;font:inherit;padding:12px 18px;cursor:pointer;transition:.15s}
.ts-menu button b{font-size:22px;font-weight:700}.ts-menu button span{font-size:13px;color:#8f897e}.ts-menu button.on{border-left-color:#c8962a;background:linear-gradient(90deg,rgba(200,150,42,.16),transparent);color:#fff;padding-left:24px}.ts-menu button[disabled]{opacity:.35;cursor:default}
.ts-foot{position:absolute;bottom:24px;left:9vw;font-size:12px;line-height:1.6;color:#7d786f}
.vol{display:grid;grid-template-columns:70px 1fr 34px;align-items:center;gap:10px;font-size:14px;margin:6px 0}.vol input{width:100%}.vol b{font-family:var(--f-mono);font-size:12px;color:var(--muted)}`; document.head.appendChild(s); })();

(function(){ const c=document.createElement('style'); c.textContent='.ts-beta{color:var(--amb);border:1px solid var(--amb);padding:1px 6px;margin-right:6px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:.85em}'; document.head.appendChild(c); })();

/* ===================== save slots: up to four careers =====================
   The current career lives in the usual save; the others wait in tw.slots. Switching shelves the current one. */
function careerId(st){ if(!st.cid) st.cid='c'+Date.now().toString(36)+Math.floor(Math.random()*1e4); return st.cid; }
function slotsAll(){ try{ return JSON.parse(localStorage.getItem('tw.slots')||'[]'); }catch(_){ return []; } }
function slotsSet(a){ try{ localStorage.setItem('tw.slots', JSON.stringify(a.slice(-3))); return true; }catch(_){ toast('Not enough room to keep another career. Delete one under Careers.'); return false; } }
function slotSummary(st){ const MC=mainChapters(); const n=MC.filter(m=>st.story.done[m.id]).length; return {name:(st.pilot&&st.pilot.name)||'Pilot', ch:n, of:MC.length, cash:st.cash, day:st.day, diff:st.difficulty||'standard'}; }
function slotPut(st){ const id=careerId(st); const a=slotsAll().filter(x=>x.id!==id); a.push({id, at:Date.now(), sum:slotSummary(st), st:JSON.parse(JSON.stringify(st))}); return slotsSet(a); }
function careersSheet(){ const cur=S.st, a=slotsAll(); const row=(s,cur)=>`<li class="row between" style="gap:12px;padding:12px 0;border-top:1px solid var(--line)"><div><b>${esc(s.name)}</b><p class="small muted" style="margin:2px 0 0">Chapter ${s.ch}/${s.of} · day ${s.day} · ${money(s.cash)} · ${esc((DIFF[s.diff]||{}).n||'')}</p></div>${cur?'<span class="chip">Playing</span>':''}</li>`;
  const body=`<ul style="list-style:none;margin:12px 0 0;padding:0">${cur?row(slotSummary(cur),true):''}${a.slice().reverse().map(x=>row(x.sum,false).replace('</li>',`<div class="row"><button class="btn sm primary" data-act="slot-load" data-id="${x.id}">Switch to</button><button class="btn sm ghost" data-act="slot-del" data-id="${x.id}">Delete</button></div></li>`)).join('')}</ul>${!a.length?'<p class="small muted">Start a new game and your current career waits here.</p>':''}<div class="row" style="gap:8px;margin-top:14px"><button class="btn sm" data-act="export-file">Export this career to a file</button><button class="btn sm ghost" data-act="import-file">Import from a file</button></div><p class="tiny muted">Use a file to move a career to another PC.</p>${endingsGalleryHTML()}`;
  twSheet("Careers", body); }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="slot-load"],[data-act="slot-del"]'); if(!b) return; const a=slotsAll(), x=a.find(s=>s.id===b.dataset.id); if(!x) return;
  if(b.dataset.act==='slot-del'){ if(!b.dataset.ok){ b.dataset.ok=1; b.textContent='Click again to delete'; return; } slotsSet(a.filter(s=>s.id!==x.id)); twSheetClose(); careersSheet(); return; }
  if(S.st && !slotPut(S.st)) return; const rest=slotsAll().filter(s=>s.id!==x.id); slotsSet(rest);
  S.st=migrate(x.st); S.st.savedAt=Date.now(); save(); twSheetClose(); document.querySelectorAll('.title-screen').forEach(t=>t.remove()); S._title=false; S.view=S.st.active?'flight':'story'; S.showResult=false; render(); toast(`Switched to ${x.sum.name}'s career.`); });
