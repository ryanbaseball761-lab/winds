/* ===================== STORY PAGE =====================
   storyView() is the home of the main story: the next chapter (campaignCard), your numbers,
   the story so far, the people, your operation (fleet, crew, safehouse, rank rewards) and the five acts. */

/* Who you work for, as shown under your name. */
function storyRole(st){ const c=crime(st); if(c.ending==='walk') return 'Out of the business'; if(c.ending==='home') return 'Coral Wing Air, again';
  if(c.ending==='kingpin') return 'Kingpin'; if(c.ending==='witness') return 'New name, new island'; if(c.ending==='ghost') return 'Whereabouts unknown';
  if(st.story.done.CR15) return 'Caribe Cargo'; if(c.on) return "Castillo's crew"; return 'Coral Wing Air'; }

/* The ways to launder dirty cash that are open to you right now. */
/* the first checkride you can book right now on the way to a rating (instrument before jet, multi-engine before airline) */
function nextCheckride(st, rid, seen){ seen=seen||{}; if(!RATINGS[rid] || st.ratings[rid] || seen[rid]) return null; seen[rid]=1; if(checkrideReady(st,rid).ok) return rid; for(const x of ((RATINGS[rid].req||{}).after||[])){ const r=nextCheckride(st,x,seen); if(r) return r; } return null; }
function launderOpts(st){ const d=st.story.done; let L=[];
  L.push({id:'dez',n:'Dez, cash under the counter',fee:0.25,heat:3}); if(d.CR5 && !d.CR14) L.push({id:'trust',n:'The Hartwell Reef Trust',fee:0.15,heat:1}); if(d.CR15) L.push({id:'caribe',n:'Caribe Cargo invoices',fee:0.08,heat:0});
  if(safeLevel(st)>=1) L=L.map(o=>Object.assign({},o,{fee:Math.max(0.03,o.fee-0.05)}));   // a safehouse takes 5 points off every fee
  if(crime(st).flags.dezJail || (d.CR11 && !d.CR12)) L=L.map(o=>o.id==='dez'?{id:'changer',n:'A money changer in Philipsburg',fee:0.3,heat:4}:o);   // with Dez in prison, someone else takes his place
  return L; }

/* The button (and a note under it) for playing a chapter from where you are now. */
function playAction(st, m, availSet, n){
  const s=chapterStatus(st, m, availSet);
  const r = (()=>{
    if(!st.active && crime(st).on && fedsWatching(st) && CRIME_IDS.has(m.id)) return {btn:`<button class="btn" data-act="nav" data-v="board">Find a legit job</button>`, note:`Heat ${crime(st).heat}: the feds are watching, so ${st.story.done.CRB?'the next chapter':'Castillo\'s next job'} waits until Heat is under 80. Every ordinary job from the Jobs page lowers it, and so does each day you sleep without running for the network.`};
    if(st.active) return (st.active.job.story===m.id) ? {btn:`<button class="btn action big" data-act="nav" data-v="flight">▶ Go to this flight</button>`, note:''} : {btn:`<button class="btn" data-act="nav" data-v="flight">Finish your current flight first</button>`, note:`You're booked on ${esc(st.active.job.title)}.`};
    if(s.k==='ready') return {btn:`<button class="btn action big" data-act="accept-story" data-id="${m.id}">▶ Play chapter ${n}</button>`, note:''};
    if(s.k==='travel'){ const d=deadheadCost(st,s.at); return {btn:`<button class="btn action big" data-act="story-go" data-id="${m.id}" ${st.cash<d.cost?'disabled':''}>▶ Play chapter ${n}</button>`, note: d.cost ? `Starts at ${esc(placeName(s.at))} (${esc(s.at)}). Seat over: ${money(d.cost)}.` : `Starts at ${esc(placeName(s.at))} (${esc(s.at)}). The ride over is free.`}; }
    if(s.k==='aircraft' && s.need) return {btn:`<button class="btn primary" data-act="nav" data-v="pilot">${checkrideReady(st,s.need).ok?'Book the checkride':'See what it takes'}</button>`, note:`This chapter flies the ${m.ac.map(k=>AC[k]?AC[k].n:k).join(' or ')}. You need your ${RATINGS[s.need].n} first.`};
    if(s.k==='aircraft') return {btn:`<button class="btn" data-act="nav" data-v="hangar">Open the Hangar</button>`, note:`Written for the ${m.ac.map(k=>AC[k]?AC[k].n:k).join(', ')}. Any ${storyRoleName(m)} in your hangar with ${m.pax||1}+ seats works too, including payware and mods (Hangar → Bring your own aircraft).`};
    if(s.k==='locked'){ const need=((m.req||{}).ratings||[]).filter(r=>!st.ratings[r]); const btns=chapterAction(st, m, availSet, false);
      const pre=need.length && !btns ? nextCheckride(st, need[0]) : null; const preBtn=pre ? (checkrideAircraft(st,pre).length ? `<button class="btn action" data-act="book-check" data-r="${pre}">Book the ${esc(RATINGS[pre].n)} checkride · ${money(feeFor(st,pre))}</button>` : `<button class="btn" data-act="nav" data-v="hangar">Tick an aircraft for the ${esc(RATINGS[pre].n)} checkride</button>`) : '';
      const rid=need.length?(pre||nextCheckride(st,need[0])||need[0]):null; const rn=rid && typeof checkrideRunwayNote==='function' ? checkrideRunwayNote(st, rid) : null;
      if(rn){ const to=[m.from,'TNCM','TJSJ'].find(k=>k && k!==st.loc && AP[k] && !AP[k].water && checkrideAircraft(Object.assign({},st,{loc:k}),rid).length); const d=to?deadheadCost(st,to):null;
        return {btn: to ? `<button class="btn action" data-act="deadhead" data-to="${to}" ${st.cash<d.cost?'disabled':''}>Travel to ${esc(placeName(to))} for the checkride${d.cost?' · '+money(d.cost):''}</button>` : `<button class="btn" data-act="nav" data-v="board">Find a flight to a bigger airport</button>`, note:`Needs your ${need.map(r=>RATINGS[r].n).join(' and ')} first. ${rn}`}; }
      return {btn: btns || preBtn || `<button class="btn" data-act="nav" data-v="pilot">Open Pilot</button>`, note: need.length ? `Needs your ${need.map(r=>RATINGS[r].n).join(' and ')} first.${(()=>{ const cr=checkrideReady(st,need[0]); return cr.ok ? ' The checkride is ready.' : (cr.miss&&cr.miss.length ? ' Still needed: '+cr.miss.join(', ')+'.'+(cr.miss.some(x=>/ first$/.test(x))?' Book those checkrides on the Pilot page.':'')+(cr.miss.some(x=>/hours|flights/.test(x))?' Ordinary jobs on the Jobs page build hours.':'') : ''); })()}` : `Finish the previous chapter first.`}; }
    return {btn:'', note:''}; })();
  /* the chapter needs an aircraft you're licensed for but haven't ticked: one click adds it */
  if(s.k==='aircraft'){ const opts=m.ac.filter(k=>AC[k] && canFly(st,k)).slice(0,3); if(opts.length) r.btn=opts.map(k=>`<button class="btn sm" data-act="own-ac" data-v="${k}">I own the ${esc(AC[k].n)}</button>`).join('')+r.btn; }
  return r;
}

/* The card for the next chapter: act, progress, "previously", and the Play button. */
function campaignCard(st){ const c=crime(st); const MC=mainChapters(); const availSet=new Set(storyAvailable(st).map(m=>m.id));
  const next=MC.find(m=>!st.story.done[m.id]); const done=MC.filter(m=>st.story.done[m.id]); const last=done[done.length-1];
  const act=next ? CRIME_ACTS.find(a=>a.arc===next.arc) : CRIME_ACTS[CRIME_ACTS.length-1]; const ai=CRIME_ACTS.indexOf(act);
  const bar=MC.map(m=>{ const a=CRIME_ACTS.find(x=>x.arc===m.arc); return `<i class="${st.story.done[m.id]?'d':m===next?'n':''}" style="--c:${a.col}" title="${esc(m.title)}"></i>`; }).join('');
  const meters = c.on ? `<div class="sc-m"><span class="sc-rank">${esc(crimeRank(c))}</span>${(!c.ending||c.ending==='kingpin')?`<span>Power <b>${c.power}</b></span><span>Heat <b class="${c.heat>=60?'hot':''}">${c.heat}</b></span>`:''}</div>` : '';
  let body='';
  if(next){ const n=MC.indexOf(next)+1; const mm=dynM(st,next); const acN=storyAircraft(st,next)[0]||next.ac[0]; const pa=playAction(st,next,availSet,n);
    const spk=(typeof chapterVoice==='function'&&(chapterVoice(next.id)||{}).who)||null; const met=k=>['mari','dez'].includes(k) || k===spk || mainChapters().some(x=>x!==next && st.story.done[x.id] && (x.chars||[]).includes(k)); const who=mm.chars.filter(k=>CAST[k] && met(k)).map(k=>`<span class="sc-who"><span class="sc-avw">${avatar(k)}</span>${esc({reyes:'Reyes',castillo:'Castillo',hartwell:'Hartwell',medina:'Medina'}[k]||shortName(k))}</span>`).join('');
    let length=''; try{ const jj=storyJob(st,next,acN); length=`<span>~${durTxt(jj.est||plan(jj).est)}</span>`; }catch(_){}   // roughly how long the flight is
    body=`<div class="sc-next">
      <p class="sc-k">Chapter ${n}</p><h2>${esc(next.title)}</h2><p class="sc-hook">${esc(next.hook||'')}</p>
      <div class="sc-meta ro-strip"><div><small>Route</small><b class="mono">${esc(next.from)} → ${esc(next.to)}</b></div>${length?`<div><small>Flight</small><b class="mono">${length.replace(/<\/?span>/g,'')}</b></div>`:''}<div><small>Aircraft</small><b>${esc(AC[acN]?AC[acN].n:acN)}</b></div><div><small>Time of day</small><b>${esc({dawn:'At dawn',day:'In daylight',dusk:'At dusk',sunset:'At sunset',night:'At night'}[next.time]||'Any time')}</b></div></div>
      ${who?`<div class="sc-whos"><small>Featuring</small>${who}</div>`:''}
      <div class="sc-go">${pa.btn}${pa.note?`<span class="small muted">${pa.note}</span>`:''}</div></div>`; }
  else { const end={kingpin:'Kingpin',witness:'Witness',ghost:'Ghost',walk:'Walk Away',home:'Coming Home'}[c.ending]||'The end'; body=`<div class="sc-next"><p class="sc-k">Story complete</p><h2>Ending: ${esc(end)}</h2><p class="sc-hook">${(typeof crime==='function'&&crime(S.st).ending==='witness')?'Years later your licenses came back, on probation. ':(typeof crime==='function'&&crime(S.st).ending==='ghost')?'Under your new name, you still fly. ':''}${(typeof afterStoryLine==='function')?afterStoryLine(S.st):'Side jobs and the Starling story are still out there.'}</p></div>`; }
  const artK=['ramp','hangar','office','villa','cockpit'][Math.max(0,ai)]||'ramp'; const art=(typeof SCENES!=='undefined'&&SCENES[artK])?SCENES[artK]():'';
  return `<section class="panel campaign story-card fade" style="--arc:${act.col}"><div class="sc-art" aria-hidden="true">${art}</div>
    <div class="sc-top"><p class="sc-act">Act ${ai+1}: ${esc(act.arc)}</p>${meters}</div>
    <div class="sc-bar">${bar}</div>
    ${last?`<p class="sc-prev"><span>Previously</span> ${esc(recapOf(st,last))}</p>`:''}
    ${body}
  </section>`;
}

/* Your jets (with what each costs per day) and the crew you can hire. */
function fleetCrewHTML(st){ const d=st.story.done; const f=FLEET.filter(x=>d[x[0]]); const c=crime(st); if(!f.length && !c.on) return '';
  const crew=CREW.filter(k=>d[k.need]).map(k=>{ const lost=k.lost(c.flags,d); const has=c.crew&&c.crew[k.id];
    const hire = !k.cost ? `<button class="btn sm" data-act="hire" data-v="${k.id}">Bring on</button>` : st.cash<k.cost ? `<span class="small muted">Hire · ${money(k.cost)} (you need ${money(k.cost-st.cash)} more)</span>` : `<button class="btn sm" data-act="hire" data-v="${k.id}">Hire · ${money(k.cost)}</button>`;
    return `<div class="fc-row"><div><b>${esc(k.n)}</b><p class="small muted">${lost?'No longer with you.':esc(k.perk)}</p></div>${lost?'<span class="chip">Gone</span>':has?'<span class="chip good">On your crew</span>':hire}</div>`; }).join('');
  return `<section class="panel fleet"><p class="label">Your operation</p><h3>Fleet</h3>${f.length?`<div class="fc-grid">${f.map(x=>`<div class="fc-ac"><b class="mono">${x[3]}</b><span>${esc(x[2])}</span><small>${esc(x[4])}</small>${UPKEEP[x[1]]?`<small class="mono">${money(UPKEEP[x[1]])}/day</small>`:''}</div>`).join('')}</div>`:`<p class="small muted">${st.ratings&&st.ratings.JET?'Castillo\'s Vision Jet is waiting for you in San Juan.':'Castillo\'s Vision Jet is yours to fly once you have your jet rating.'}</p>`}
    ${crew?`<h3 style="margin-top:16px">Crew</h3>${crew}`:''}</section>`; }

/* Daily costs, your airline and dirty cash. (Safehouses are in the Property list.) */
function operationHTML(st){ const c=crime(st); if(!c.on) return ''; const L=dailyCosts(st).slice(); try{ const H=HOUSING[fin(st).housing]||HOUSING.bunk; if(H&&H.rent) L.unshift([`Rent: ${H.n}`, H.rent]); }catch(_){} const tot=L.reduce((s,x)=>s+x[1],0);
  return `<section class="panel op-panel"><p class="label">Your operation</p>
    <h3>Daily costs <span class="mono">${money(tot)}</span></h3>${L.length?`<ul class="tight small">${L.map(x=>`<li>${esc(x[0])}: ${money(x[1])}</li>`).join('')}</ul>`:'<p class="small muted">Nothing yet.</p>'}${st.company?`<div class="fc-row" style="margin-top:12px"><div><b>${esc(st.company.name)}</b><p class="small muted">${st.company.fleet.length} aircraft of your own. Buy more, hire crews and put them on routes that earn while you rest.</p></div><button class="btn sm" data-act="nav" data-v="company">Open the airline</button></div>`:''}${(crime(st).dirty && S.view!=='money')?`<div class="fc-row" style="margin-top:12px"><div><b>Dirty cash ${money(crime(st).dirty)}</b><p class="small muted">You can't spend it until it's laundered.</p></div><button class="btn sm primary" data-act="nav" data-v="money">Launder it</button></div>`:''}</section>`; }

function storyView(){
  const st=S.st; const c=crime(st); const MC=mainChapters(); const availSet=new Set(storyAvailable(st).map(m=>m.id)); const done=MC.filter(m=>st.story.done[m.id]); const next=MC.find(m=>!st.story.done[m.id]);
  const actNo=arc=>CRIME_ACTS.findIndex(a=>a.arc===arc)+1;
  /* the story so far: one line per finished chapter, grouped by act, each with a replay button */
  let lastArc=null;
  const time = done.length ? done.map(m=>{ const ch=m.choice&&c.choice[m.id]!=null?m.choice.opts[c.choice[m.id]].t:null; const col=arcMeta(m.arc).col;
      const head = m.arc!==lastArc ? `<li class="sh-act-h" style="--c:${col}">Act ${actNo(m.arc)} · ${esc(m.arc)}</li>` : ''; lastArc=m.arc;
      return `${head}<li style="--c:${col}"><span class="sh-n">${MC.indexOf(m)+1}</span><div><b>${esc(m.title)}</b><button class="sh-replay" data-act="replay-ch" data-id="${m.id}" title="Replay the opening scene">▶ Replay</button><p>${esc(m.recap||'')}</p>${ch?`<p class="sh-ch">You chose: ${esc(ch)}</p>`:''}</div></li>`; }).join('')
    : `<li class="sh-empty" style="--c:var(--muted)"><div><p class="muted">Nothing yet. Each chapter you fly lands here with what you chose.</p></div></li>`;
  /* the people you've met, with how much each trusts you */
  const people = metPeople(st).map(k=>{ const v=Math.round(st.rep[k]||0); return `<div class="sh-p">${avatar(k)}<div><b>${esc(CAST[k].n)}</b><span class="trust" title="Trust ${v}/100"><i style="width:${Math.min(100,v)}%"></i></span><p>${esc(personStatus(st,k))}</p></div></div>`; }).join('');
  const acts = CRIME_ACTS.map((a,i)=>{ const ch=MC.filter(m=>m.arc===a.arc); return `<div class="sh-act" style="--c:${a.col}"><p class="label">Act ${i+1} · ${ch.filter(m=>st.story.done[m.id]).length}/${ch.length}</p><h4>${esc(a.arc)}</h4><ol>${ch.map(m=>{ const isD=st.story.done[m.id], isN=m===next; const req=(m.req&&m.req.ratings||[]).filter(r=>!st.ratings[r]).map(r=>RATINGS[r]?RATINGS[r].n:r).join(', '); return `<li class="${isD?'d':isN?'n':''}">${isD?'✓':isN?'▶':'·'} ${esc(m.title)}${!isD&&req?` <small>${esc(req)}</small>`:''}</li>`; }).join('')}</ol></div>`; }).join('');
  const epi = c.ending ? epilogue(st) : [];
  const earned=totalEarned(st); const best=(st.log||[]).filter(x=>x.fpm).reduce((b,x)=>Math.min(b,x.fpm),9999);
  const stats=`<section class="panel sh-stats"><div><span>Chapters</span><b>${done.length}<small>/${MC.length}</small></b></div><div><span>Flights</span><b>${st.flights||0}</b></div><div><span>Hours</span><b>${Math.round((st.minutes||0)/6)/10}</b></div><div><span>Earned</span><b>${money(earned)}</b></div><div><span>Best landing</span><b>${best<9999?best+'<small> fpm</small>':'—'}</b></div>${c.on?`<div><span>Money cleaned</span><b>${money(c.laundered||0)}</b></div>`:''}</section>`;
  const operation = (!c.on || (c.ending && c.ending!=='kingpin')) ? '' : `<div class="sh-grid">${fleetCrewHTML(st)||''}<section class="panel"><h3>Rank rewards <span class="small muted">Power ${c.power}</span></h3><ul class="perks">${RANK_PERKS.map(([v,n,p])=>`<li class="${c.power>=v?'on':''}"><b>${n}</b> <span class="mono small">${v}+</span><p>${esc(p)}</p></li>`).join('')}</ul></section></div>`;
  const side = STORY.filter(m=>m.arc==='Starling'); const sNext=side.find(m=>!st.story.done[m.id]);
  /* three tabs instead of one long scroll: the chapter you're on, the case file, and the people */
  const tab=S.storyTab||'chapter';
  const tabs=`<nav class="sh-tabs" role="tablist">${[['chapter','Chapter'],['case','Case file'],['people','People']].map(([k,n])=>`<button role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}" data-act="story-tab" data-v="${k}">${n}</button>`).join('')}</nav>`;
  const sideHTML = sNext?`<section class="panel sh-side"><p class="label">Side story</p><h3>${esc(sNext.title)}</h3><p class="small muted">${st.story.done.CR4?'Vivienne\'s private jet charters. Clean money, nothing to do with Castillo.':st.story.done.VJ1?'Vivienne\'s private jet charters, now with you as her pilot. Clean, legal flying.':'Vivienne Okafor-Lang needs a pilot for her Vision Jet, with her instructor in the right seat. Clean, legal flying.'}</p><div class="row" style="margin-top:8px">${(()=>{ const act=chapterAction(st,sNext,availSet,true).replace(' &amp; start · free',' &amp; start (free)'); if(act) return act; const cs=chapterStatus(st,sNext,availSet); const miss=(cs.k==='locked'&&cs.miss)||[]; const ph=miss.map(x=>/^finish /.test(x)?x:/hours flown here/.test(x)?'fly '+x.replace(' flown here',' here'):'earn the '+x); return ph.length?`<span class="small muted">Opens once you ${esc(ph.length>1?ph.slice(0,-1).join(', ')+' and '+ph[ph.length-1]:ph[0])}.</span>`:''; })()}</div></section>`:'';
  let pane='';
  if(tab==='chapter') pane=`${campaignCard(st)}${ngHTML(st)||''}
    ${epi.length?`<section class="panel"><h3>What became of everyone</h3><ul class="tight">${epi.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}
    ${endingCardHTML(st)}${sideHTML}`;
  else if(tab==='case') pane=`${endingsTrackerHTML(st)}${fedsHTML(st)||''}${stats}
    <section class="panel"><h3>The story so far</h3><ol class="sh-time ${done.length>4?'clip':''}">${time}</ol>${done.length>4?`<button class="btn sm ghost sh-more" data-act="sh-more">Show all ${done.length} chapters</button>`:''}</section>
    <details class="panel sh-acts-d"><summary><h3>The five acts</h3><span class="small muted">${done.length} of ${MC.length} chapters</span></summary><div class="sh-acts">${acts}</div></details>`;
  else pane=`<section class="panel"><h3>The people</h3><div class="sh-people">${people||'<p class="small muted">You\'ll meet them soon.</p>'}</div></section>`;
  return `<main class="wrap story-home fade">${tabs}${pane}
  </main>`;
}

document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="story-tab"]'); if(!b) return; S.storyTab=b.dataset.v; render(); });
/* which endings are still within reach, and what's in the way of the others */
function endingsTrackerHTML(st){ const c=crime(st); if(!c.on || c.ending || typeof ENDING_REQ==='undefined' || !st.story.done.CR4) return '';
  const N={kingpin:'Kingpin',witness:'Witness',ghost:'Ghost',walk:'Walk Away',home:'Coming Home'};
  const rows=Object.keys(N).map(k=>{ const why=ENDING_REQ[k](c); return `<li class="${why?'':'ok'}"><b>${N[k]}</b><span>${why?esc(why):'In reach'}</span></li>`; }).join('');
  return `<section class="panel sh-endings"><div class="section-title"><h3>Endings in reach</h3><span class="small muted">What you do from here can still change these</span></div><ul class="ls-list">${rows}</ul></section>`; }
(function(){ const c=document.createElement('style'); c.textContent='.sh-tabs{display:flex;gap:0;border-bottom:1px solid var(--line);margin-bottom:18px}.sh-tabs button{background:none;border:0;border-bottom:2px solid transparent;color:var(--muted);padding:10px 18px;font:inherit;font-weight:600;cursor:pointer}.sh-tabs button.on{color:var(--ink);border-bottom-color:var(--amb)}.sh-tabs button:hover{color:var(--ink)}'; document.head.appendChild(c); })();
