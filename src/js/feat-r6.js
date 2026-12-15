/* =====================================================================
   ROUND 6 (0.91)
   1 glossary · 2 weekly report · 3 you vs Halcón · 4 trophy shelf · 5 Reyes's handler texts
   6 "haven't flown in a while" nudge · 7 back-to-flight pill · 8 logbook notes · 9 a ringtone per person
   10 next-chapter teaser · 11 easy-read font · 12 your first week checklist · 13 career stats
   14 airport details on the map · 15 best deal today · 16 Carnival week · 17 Castillo's mood
   18 help and keys (press ?) · 19 endings gallery across careers · 20 more texts that react to big choices
   ===================================================================== */
function r6(){ const w=twW(); w.r6=w.r6||{}; return w.r6; }
const END_N={kingpin:'Kingpin',witness:'Witness',ghost:'Ghost',walk:'Walk Away',home:'Coming Home'};

/* ---- 1 + 18. glossary and keys ---- */
const GLOSSARY=[['Heat','How much attention you\'re getting from customs and police. Network runs raise it; legit flying lowers it.'],['Power','Your standing in the network. High Power opens the Kingpin ending.'],['Dirty money','Network pay. Holding a lot of it raises Heat every day until you clean it on the Money page.'],['Cleaning','Moving dirty money through a business so it\'s safe to spend. It happens at once, but costs a cut, and some ways add Heat.'],['The network','Castillo\'s smuggling operation, and the runs it offers you.'],['Checkride','The flight test for a new rating. Pass it and the rating is yours.'],['Rating','A license to fly a type of aircraft or in a type of weather (IR = instruments, JET, ATP for airliners).'],['FBO','The private terminal at an airport, where charter passengers board.'],['Deadhead','Flying or riding somewhere with no paying job, just to reposition.'],['fpm','Feet per minute: how hard you touched down. On Standard, under 110 is a butter landing, under 220 is smooth, and 450 or more is hard.'],['Butter Cup','A landing contest at six famous approaches, Maho Beach to Saba. Softest touchdown wins.'],['Upkeep','Daily cost of planes you own or lease and the people who keep them flying.'],['Investigation','A customs operation at one airport for a few days. Expect searches there.'],['Grade','A to F for each flight: landing, tasks, timing and checklist.']];
const KEYS=[['?','This help'],['1 – 7','Jump to Story, Jobs, Flight, Money, Pilot, Learn or Hangar'],['/ or Ctrl+K','Search pages, people and actions'],['F','Back to your booked flight'],['M','Flight menu, while you\'re flying'],['Esc','Close a sheet or skip a scene'],['1 – 5','Pick an answer when a choice is on screen'],['Space / →','Next line in a cutscene'],['←','Previous line in a cutscene'],['Enter / Space','Press the focused button'],['Tab','Move between buttons']];
function helpSheet(){ twSheet('Help', `<h3 style="margin:0 0 8px">Words you'll see</h3><dl class="r6-gl">${GLOSSARY.filter(([t])=>(S.st&&crime(S.st).on) || !['Heat','Power','Dirty money','Cleaning','The network','Investigation'].includes(t)).map(([t,d])=>`<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl><h3 style="margin:16px 0 8px">Keys</h3><dl class="r6-gl">${KEYS.map(([k,d])=>`<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(d)}</dd>`).join('')}</dl>`); }
document.addEventListener('keydown', e=>{ if(e.key!=='?' || /INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'') || document.querySelector('.cut')) return; e.preventDefault(); helpSheet(); });
document.addEventListener('click', e=>{ if(e.target.closest('[data-act="help"]')) helpSheet(); });

/* ---- 2. weekly report ---- */
DAY_HOOKS.push(function weekly(st){ const R=r6(); const c=crime(st); if(R.wkHeat==null) R.wkHeat=c.heat||0; if(st.day%7!==0 || R.wkDay===st.day) return; R.wkDay=st.day;
  const L=st.log.filter(l=>l.day>=st.day-7 && l.day<st.day && !l.practice); const earned=L.reduce((s,l)=>s+(l.pay||0),0), A=L.filter(l=>l.grade==='A').length; const dh=(c.heat||0)-R.wkHeat; R.wkHeat=c.heat||0;
  const t=L.length ? `Week ${Math.round(st.day/7)} report: ${L.length} flight${L.length>1?'s':''}, ${earned<0?money(-earned)+' lost':money(earned)+' earned'}, ${A} A grade${A===1?'':'s'}.${c.on&&(!c.ending||c.ending==='kingpin')&&st.story&&st.story.done&&st.story.done.CR15?` Heat ${dh>0?'up '+dh:dh<0?'down '+(-dh):'unchanged'}.`:''}` : `Week ${Math.round(st.day/7)} report: no flights this week. The planes miss you.`;
  try{ phonePush({from:'contact', fromName:(S.st.story&&S.st.story.done&&S.st.story.done.CR15&&(!c.ending||c.ending==='kingpin'))?'Caribe Cargo office':'Coral Wing office', text:t}); }catch(_){} });

/* ---- 3. you vs Halcón ---- */
function rivalHTML(st){ const w=twW(); const hw=(w.halcon&&w.halcon.w)||0, hl=(w.halcon&&w.halcon.l)||0, stolen=(w.r4&&w.r4.halN)||0; if(!(w.r5&&w.r5.halIntro) && !hw && !hl) return '';
  return `<section class="panel r6-rival"><div class="section-title"><h2>You vs Halcón</h2><span class="small muted">${hw>hl?'You\'re ahead':hl>hw?'He\'s ahead':'Even'}</span></div><div class="ro-strip"><div><small>Races you won</small><b class="mono">${hw}</b></div><div><small>Races he won</small><b class="mono">${hl}</b></div><div><small>Runs he stole</small><b class="mono">${stolen}</b></div></div></section>`; }

/* ---- 4. trophy shelf (hangar) ---- */
function shelfHTML(st){ const ms=(twW().r5&&twW().r5.ms)||{}; const items=[]; (typeof MILESTONES!=='undefined'?MILESTONES:[]).forEach(m=>{ if(ms[m[0]]) items.push(['M',m[2]]); }); const got=ACH.filter(a=>st.ach&&st.ach[a.id]); got.slice(-6).forEach(a=>items.push(['A',a.n])); endsSeen().forEach(k=>items.push(['E',`Ending: ${END_N[k]||k}`]));
  return `<section class="panel r6-shelf"><div class="section-title"><h2>Trophy shelf</h2><span class="small muted">${got.length>6?`Your latest 6 of ${got.length} achievements`:`${got.length} achievement${got.length===1?'':'s'}`}</span></div>${items.length?`<ul class="r6-tro">${items.map(([i,n])=>`<li><span aria-hidden="true">${i}</span>${esc(n)}</li>`).join('')}</ul>`:'<p class="small muted">Empty for now. Milestones and achievements end up here.</p>'}</section>`; }

/* ---- 5 + 20. texts that react to big choices ---- */
[ {id:'r6rey1', from:'reyes', need:['CR10'], not:['CR12'], gate:f=>f.informant, text:`Got your last report. Keep your head down this week. Castillo's people are counting pilots.`, opts:[{t:`Understood`,reply:`Good.`},{t:`I want out`,reply:`Not yet. Soon.`}]},
  {id:'r6rey2', from:'reyes', need:['CR13'], not:['CR15'], gate:f=>f.informant, text:`My boss asked if you're reliable. I said yes. Don't make me a liar.`, opts:[{t:`I won't`,reply:`Then we're fine.`},{t:`Are you sure I'm safe?`,reply:`No. But you're safer with me.`}]},
  {id:'r6rey3', from:'reyes', need:['CR15'], not:['CR17'], gate:f=>f.informant||f.ledgers, text:`Whatever happens at the end, call me first. Not a lawyer. Me.`, opts:[{t:`I will`,reply:`Good.`},{t:`We'll see`,reply:`That's what worries me.`}]},
  {id:'r6med1', from:'medina', need:['CRM'], not:['CR12'], gate:f=>f.medinaDeal, text:`The bag was a deposit. Where did Castillo's King Air go on Tuesday?`, opts:[{t:`Tell him`,reply:`Thank you. Spend the money slowly.`,rep:{medina:3}},{t:`Say you don't know`,reply:`Find out.`}]},
  {id:'r6cas1', from:'castillo', need:['CR15'], not:['CRB'], gate:f=>f.defied, text:`I've been thinking about Caribe Cargo. About how proud I am of you. Dinner soon.`, opts:[{t:`Sure`,reply:`Wonderful.`},{t:`Busy`,reply:`Everyone is busy. Until they aren't.`}]},
  {id:'r6cas2', from:'castillo', need:['CRB'], not:['CR16'], gate:f=>f.patient, text:`You've been very polite lately. I like polite.`, opts:[{t:`Thank you`,reply:`Keep it up.`},{t:`Just tired`,reply:`Rest, then. You'll need it.`}]},
  {id:'r6dez1', from:'mari', need:['CR13'], not:['CR16'], gate:f=>f.dezJail&&(f.mari||f.mariBooks), text:`I took Dez his newspaper. He asked if you're still flying the Cessna on Sundays. I said yes. Are you?`, opts:[{t:`I'll go this week`,reply:`Good. He'd like that.`,rep:{mari:2}},{t:`No time`,reply:`Make time.`}]},
].forEach(p=>PHONE_POOL.push(p));

/* ---- 6. a nudge if you haven't flown in a while ---- */
DAY_HOOKS.push(function nudge(st){ if(st.active || !st.log.length) return; const last=st.log[0].day; const R=r6(); if(st.day-last<3 || R.nudged===last) return; R.nudged=last;
  const best=(st.jobs||[]).filter(j=>!j.network&&j.kind!=='story').sort((a,b)=>b.pay-a.pay)[0]; try{ phonePush({from:'mari', generic:1, text:`Haven't seen you fly in ${st.day-last} days. There's work on the board this morning. The planes don't fly themselves.`}); }catch(_){} });

/* ---- 7. back to your flight, from anywhere ---- */
AFTER_RENDER.push(function flightPill(){ const st=S.st; let p=document.querySelector('.r6-pill'); const want=st && st.active && S.view!=='flight' && !S._title; if(!want){ if(p) p.remove(); return; }
  const j=st.active.job, t=`Back to your flight: ${j.from} to ${j.local?j.from:j.to}`; if(!p){ document.body.insertAdjacentHTML('beforeend', `<button class="r6-pill" data-act="r6-goflight"></button>`); p=document.querySelector('.r6-pill'); } p.textContent=t; });
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="r6-goflight"]')||!S.st) return; S.view='flight'; S.showResult=false; render(); });

/* ---- 8. notes on logbook flights ---- */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="log-note"]'); if(!b||!S.st) return; const l=S.st.log[+b.dataset.i]; if(!l) return;
  twSheet(`${l.from} → ${l.to}, day ${l.day}`, `<label class="field"><span>Your note</span><textarea id="r6-note" rows="4" maxlength="300">${esc(l.note||'')}</textarea></label><button class="btn primary" style="margin-top:10px" data-act="log-note-ok" data-i="${b.dataset.i}">Save note</button>`); setTimeout(()=>{ const t=document.getElementById('r6-note'); if(t) t.focus(); },50); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="log-note-ok"]'); if(!b||!S.st) return; const l=S.st.log[+b.dataset.i]; const v=((document.getElementById('r6-note')||{}).value||'').trim(); if(l){ if(v) l.note=v.slice(0,300); else delete l.note; } twSheetClose(); save(); render(); });

/* ---- 9. a ringtone per person ---- */
const TW_TONE={mari:1.25,dez:0.85,tico:1.5,castillo:0.7,medina:0.75,reyes:1.1,vivienne:1.35,halcon:1.6,bank:1,contact:1};
(function(){ const o=phonePush; phonePush=function(m){ S._buzzFrom=m&&m.from; return o.apply(this,arguments); }; })();

/* ---- 10. the next chapter, teased ---- */
AFTER_RESULT.push(function teaser(st, job, f, res){ if(job.kind!=='story' || res.crash) return; const MC=mainChapters(); if(!MC.some(m=>m.id===job.story)) return; const nx=MC.find(m=>!st.story.done[m.id]); const o=st.last&&st.last.out; if(!nx||!o) return;
  const nac=(()=>{ try{ const L=storyAircraft(st,nx); if(L&&L.length) return L[0]; }catch(_){} return nx.ac&&nx.ac[0]; })(); o.notes.push(`${nx.id===job.story?'Try it again':'Next chapter'}: “${nx.title}”${nac&&AC[nac]?`, in the ${AC[nac].n}`:''}.`); });

/* ---- 11. easy-read font ---- */
AFTER_RENDER.push(function easyRead(){ const u=(S.st&&S.st.ui)||{}; document.documentElement.classList.toggle('easyread', !!u.easy); const sec=document.querySelector('.ui3-set'); if(sec && !sec.querySelector('[data-act="ui-easy"]')) sec.insertAdjacentHTML('beforeend', `<label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" data-act="ui-easy" ${u.easy?'checked':''}> Easy-read font (plainer letters, wider spacing)</label><p style="margin-top:10px"><button class="btn sm ghost" data-act="help">Glossary and keys</button></p>`); });
document.addEventListener('change', e=>{ if(!e.target.closest('[data-act="ui-easy"]')||!S.st) return; S.st.ui=S.st.ui||{}; S.st.ui.easy=e.target.checked; save(); render(); });

/* ---- 12. your first week ---- */
AFTER_RENDER.push(function firstWeek(){ const st=S.st; if(!st) return; const u=st.ui=st.ui||{}; u.seen=u.seen||{}; if(S.view && !u.seen[S.view]){ u.seen[S.view]=1; }
  if(S.view!=='board' || u.fwDone || document.querySelector('.r6-fw')) return; if((st.day||0)>7 || (st.flights||0)>=25 || (st.story&&st.story.done&&st.story.done.CR4)){ u.fwDone=1; save(); return; } const T=[[`Fly three jobs`,st.flights>=3],[`Look at the Money page`,!!u.seen.money],[`Read the Story page`,!!u.seen.story],[`Check your Pilot page`,!!u.seen.pilot]]; if(T.every(x=>x[1])){ u.fwDone=1; save(); toast('First week done. You\'re a Coral Wing pilot now.'); return; }
  const h=document.querySelector('.b2-head'); if(h) h.insertAdjacentHTML('afterend', `<section class="panel r6-fw"><p class="label">Your first week</p><ul style="list-style:none;padding:0;margin:6px 0 0">${T.map(([t,d])=>`<li class="small" style="margin:3px 0">${d?'✓':'○'} ${d?`<s class="muted">${t}</s>`:t}</li>`).join('')}</ul></section>`); });

/* ---- 13. career stats (Pilot page) ---- */
function statsHTML(st){ if(st.log.length<3) return ''; const cnt=(k)=>{ const m={}; st.log.forEach(l=>{ m[l[k]]=(m[l[k]]||0)+1; }); return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]; };
  const ac=cnt('ac'), to=cnt('to'), longest=st.log.reduce((a,b)=>(b.min||0)>(a.min||0)?b:a), earned=(typeof totalEarned==='function')?totalEarned(st):st.log.reduce((s,l)=>s+(l.pay||0),0), soft=st.log.filter(l=>l.fpm).sort((a,b)=>a.fpm-b.fpm)[0];
  return `<section class="panel r6-stats"><div class="section-title"><h2>Career stats</h2></div><div class="ro-strip"><div><small>Favorite plane</small><b>${esc(AC[ac[0]]?planeName(ac[0]):ac[0])}</b><span class="tiny muted">${ac[1]} flight${ac[1]===1?'':'s'}</span></div><div><small>Most visited</small><b>${esc(AP[to[0]]?placeName(to[0]):to[0])}</b><span class="tiny muted">${to[1]} landing${to[1]===1?'':'s'}</span></div><div><small>Longest flight</small><b>${durTxt(longest.min||0)}</b><span class="tiny muted">${esc(longest.from)} → ${esc(longest.to)}</span></div><div><small>Lifetime pay</small><b class="mono">${money(earned)}</b></div>${soft?`<div><small>Softest landing</small><b class="mono">${Math.round(soft.fpm)} fpm</b><span class="tiny muted">${esc(soft.to)}</span></div>`:''}</div></section>`; }

/* ---- 14. airport details on the map ---- */
function apInfoHTML(st,k){ const a=AP[k]; if(!a) return ''; const isl=islOf(k), rep=islRep(isl), perks=typeof islPerks==='function'?islPerks(isl):[]; const n=st.log.filter(l=>l.to===k||l.from===k).length; const fav=(twW().r4&&twW().r4.fav||{})[k];
  return `<div class="r6-ap small" style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px"><p style="margin:0 0 4px"><b>${esc(k)}</b> · ${a.water?'water landing area':`runway ${Number(longestRwy(a)).toLocaleString()} ft`}${a.water?' · water':''} · ${n} of your flights</p><p class="muted" style="margin:0 0 4px">Local standing: ${rep}${perks.length?'':' (perks start at 15)'}</p>${perks.map(p=>`<p style="margin:0">✓ ${esc(p)}</p>`).join('')}${fav?'<p style="margin:4px 0 0">★ One of your favourites</p>':''}</div>`; }

/* ---- 15. best deal today, 16. Carnival week ---- */
function carnivalOn(day){ const d=dateOf(day), m=d.getUTCMonth(), n=d.getUTCDate(); return (m===3 && n>=15) || (m===4 && n<=3); }   /* St. Maarten Carnival: mid-April to early May, once a year */
GEN_JOB_STEPS.push(function dealsAndCarnival(st, L){ if(!L) return L; if(carnivalOn(st.day)) for(const j of L){ if(!j.network && j.kind!=='story' && !j.carnival && (j.pax||0)>0 && ['TNCM','TFFG'].includes(j.to)){ j.carnival=1; j.pay=Math.round(j.pay*1.3/10)*10; } }
  const legit=L.filter(j=>!j.network && j.kind!=="story" && j.est>0 && !j.locked);   /* the best deal is one you can actually take */ legit.forEach(j=>delete j.deal); const best=legit.slice().sort((a,b)=>b.pay/b.est-a.pay/a.est)[0]; if(best) best.deal=1; return L; });
(function(){ const o=forecastHTML; forecastHTML=function(st){ let h=o(st); if(carnivalOn(st.day)) h=h.replace('</p>',' <b>Carnival season on St. Martin:</b> passenger jobs there pay 30% more.</p>'); return h; }; })();

/* ---- 17. Castillo's mood (Story, People tab) ---- */
function castilloMood(st){ const c=crime(st), f=c.flags||{}; if(!st.story.done.CR4) return null; if(st.story.done.CR17) return ({witness:['In prison','You put him there. He has never sent you a single word.'], kingpin:['Retired','He handed you the network in Miami. Now he sends rum at Christmas.'], home:['Done with you','One message, the day you quit: "A waste."']})[c.ending]||['Gone','After Miami, he stopped calling.'];
  if(f.war) return ['At war','He knows. You know he knows.']; if(st.story.done.CRB) return f.patient ? ['Smug','He sold you out at Cancún and thinks you never noticed.'] : ['Cold','After Cancún, he only calls about business.']; if(f.defied) return ['Smiling too much','Since Caribe Cargo he\'s been very warm. That\'s the dangerous kind.']; if(f.warned) return ['Grateful','You warned him about Reyes. He hasn\'t forgotten.'];
  if(f.ticoRan||f.ticoHidden) return ['Suspicious','Somebody let Tico get away. He keeps asking who.']; if(f.boy && !st.story.done.CR8) return ['Annoyed','You called an ambulance against his orders. He hasn\'t let it go.'];
  if((c.heat||0)>=70) return ['Nervous','Your Heat is making him nervous. He\'s sending other pilots.']; if(f.skim) return ['Watching you','He counts your cash twice now.']; if((c.power||0)>=40) return ['Impressed','You\'re becoming important to him.']; return ['Pleased','You fly, you don\'t ask questions. He likes that.']; }

/* ---- 19. endings you've seen, across every career ---- */
function endsSeen(){ try{ return JSON.parse(localStorage.getItem('tw.endings')||'[]'); }catch(_){ return []; } }
AFTER_RENDER.push(function recordEnding(){ const st=S.st; if(!st) return; const e=crime(st).ending; if(!e) return; const L=endsSeen(); if(!L.includes(e)){ L.push(e); try{ localStorage.setItem('tw.endings',JSON.stringify(L)); }catch(_){} } });
function endingsGalleryHTML(){ const L=endsSeen(); return `<h3 style="margin:16px 0 6px">Endings you've seen</h3><p class="small">${Object.keys(END_N).map(k=>L.includes(k)?`<b>${END_N[k]}</b>`:`<span class="muted">???</span>`).join(' · ')}</p><p class="tiny muted">${L.length} of ${Object.keys(END_N).length}, across every career on this PC.</p>`; }

/* where round 6 shows up */
AFTER_RENDER.push(function r6Panels(){ const st=S.st; if(!st) return; const main=document.querySelector('main'); if(!main) return;
  if(S.view==='profile' && !main.querySelector('.r6-stats')){ const h=rivalHTML(st)+statsHTML(st); if(h){ const a=main.querySelector('.r4-ach')||main.querySelector('section.panel'); if(a) a.insertAdjacentHTML('afterend',h); else main.insertAdjacentHTML('beforeend',h); } }
  if(S.view==='hangar' && (!S.hangarTab||S.hangarTab==='fleet') && !main.querySelector('.r6-shelf')) main.insertAdjacentHTML('beforeend', shelfHTML(st));
  if(S.view==='map' && !main.querySelector('.r6-ap')){ const p=main.querySelector('.panel.stack'); const k=S.mapSel&&AP[S.mapSel]?S.mapSel:st.loc; if(p) p.insertAdjacentHTML('beforeend', apInfoHTML(st,k)); }
  if(S.view==='story' && S.storyTab==='people' && !main.querySelector('.r6-mood')){ const m=castilloMood(st); if(m){ const t=main.querySelector('.sh-tabs'); const h=`<section class="panel r6-mood"><p class="label">Castillo's mood</p><h3 style="margin:4px 0">${esc(m[0])}</h3><p class="small muted" style="margin:0">${esc(m[1])}</p></section>`; if(t) t.insertAdjacentHTML('afterend',h); else main.insertAdjacentHTML('afterbegin',h); } } });

document.head.insertAdjacentHTML('beforeend', `<style>
.r6-gl{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:0}.r6-gl dt{font-weight:700}.r6-gl dd{margin:0;color:var(--muted,#666)}
kbd{font:600 12px/1 ui-monospace,monospace;padding:3px 6px;border:1px solid var(--line,#ccc);border-radius:5px;background:var(--panel,#fff)}
.r6-pill{position:fixed;right:16px;bottom:16px;z-index:60;padding:10px 16px;border-radius:999px;border:0;background:var(--accent,#c8962a);color:#1b1206;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}
.r6-tro{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}.r6-tro li{padding:6px 10px;border:1px solid var(--line);border-radius:10px;font-size:13px;display:flex;gap:6px;align-items:center}
html.easyread body{font-family:Verdana,"Atkinson Hyperlegible",Tahoma,sans-serif !important;letter-spacing:.02em;word-spacing:.06em}html.easyread p,html.easyread li{line-height:1.65}
@media (max-width:560px){.r6-pill{left:12px;right:12px;bottom:12px}}
</style>`);
