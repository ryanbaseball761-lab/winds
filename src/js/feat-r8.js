/* =====================================================================
   ROUND 8 (0.93)
   1 new scenes: office, beach bar, Miami · 2 regular clients · 3 recurrent checks (Expert) · 4 MSFS crosswind landings
   5 your approach, drawn · 6 night results · 7 musical stings · 8 cover stories for customs · 10 Tico's postcards
   11 Legend goals · 12 passengers react to hard landings · 13 credit and debt at the top of Money · 14 "Recommended" for new pilots
   15 phone search · 16 the first night run gets a scene · 17 leaning toward · 18 three-day streak · 19 share achievements · 20 album
   (9 repositioning by airline was already in, under Travel on the jobs board)
   ===================================================================== */
function r8(){ const w=twW(); w.r8=w.r8||{}; const R=w.r8; R.reg=R.reg||{}; R.album=R.album||[]; return R; }

/* ---- 1. three new drawn scenes ---- */
function sceneSvg(inner, sky){ return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="r8-scene" aria-hidden="true"><defs><linearGradient id="r8s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#r8s)"/>${inner}</svg>`; }
function officeArt(){ return sceneSvg(`<rect x="0" y="560" width="1600" height="340" fill="#2a2218"/><rect x="180" y="120" width="560" height="330" rx="6" fill="#9cc3cf" stroke="#3a2e20" stroke-width="18"/><line x1="460" y1="120" x2="460" y2="450" stroke="#3a2e20" stroke-width="10"/><path d="M200 420 L330 300 L420 380 L520 320 L720 420Z" fill="#5f8f7a" opacity=".6"/><g fill="#1b1510"><rect x="860" y="430" width="520" height="40" rx="4"/><rect x="900" y="470" width="24" height="200"/><rect x="1320" y="470" width="24" height="200"/><rect x="980" y="330" width="170" height="100" rx="6"/></g><rect x="992" y="342" width="146" height="76" fill="#d9c47a" opacity=".55"/><g fill="#3a2e20"><rect x="1430" y="160" width="110" height="400"/></g><g fill="#c8962a"><rect x="1446" y="190" width="78" height="12"/><rect x="1446" y="250" width="60" height="12"/><rect x="1446" y="310" width="70" height="12"/></g><circle cx="1200" cy="400" r="22" fill="#e6dccb"/><rect x="1186" y="378" width="28" height="10" fill="#7a5c3a"/>`, ['#d8c9a6','#b59f78']); }
function barArt(){ return sceneSvg(`<circle cx="1200" cy="330" r="110" fill="#f4b46a"/><rect x="0" y="420" width="1600" height="160" fill="#2e6f86"/><rect x="0" y="420" width="1600" height="8" fill="#f6c98c" opacity=".6"/><rect x="0" y="580" width="1600" height="320" fill="#d9b98a"/><g fill="#1a1410"><rect x="160" y="300" width="20" height="460"/><path d="M60 300 L280 300 L170 220Z"/><rect x="80" y="560" width="440" height="40" rx="6"/><rect x="100" y="600" width="18" height="160"/><rect x="480" y="600" width="18" height="160"/></g><g fill="#0d0a08"><rect x="620" y="610" width="16" height="140"/><circle cx="628" cy="600" r="30"/><rect x="760" y="620" width="16" height="130"/><circle cx="768" cy="610" r="28"/></g><g stroke="#fff3c4" stroke-width="3" opacity=".8"><line x1="60" y1="300" x2="520" y2="330"/></g><g fill="#ffe7a0">${[0,1,2,3,4,5].map(i=>`<circle cx="${90+i*80}" cy="${304+i*5}" r="7"/>`).join('')}</g>`, ['#40305a','#e88a5a']); }
function miamiArt(){ return sceneSvg(`<g fill="#141a26">${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${80+i*170}" y="${260+((i*73)%160)}" width="${110+((i*37)%50)}" height="${400-((i*73)%160)}"/>`).join('')}</g><g fill="#f5d27a" opacity=".7">${Array.from({length:60},(_,i)=>`<rect x="${100+(i*97)%1400}" y="${300+(i*53)%240}" width="8" height="12"/>`).join('')}</g><rect x="0" y="660" width="1600" height="240" fill="#1d222b"/><rect x="0" y="700" width="1600" height="6" fill="#ffe28a" opacity=".5"/><g opacity=".85"><circle cx="420" cy="760" r="16" fill="#3a6cff"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle><circle cx="470" cy="760" r="16" fill="#ff3a3a"><animate attributeName="opacity" values=".2;1;.2" dur="1s" repeatCount="indefinite"/></circle></g><g stroke="#8fa3c0" stroke-width="2" opacity=".35">${Array.from({length:40},(_,i)=>`<line x1="${(i*41)%1600}" y1="${(i*67)%600}" x2="${(i*41)%1600-14}" y2="${(i*67)%600+40}"/>`).join('')}</g>`, ['#0a0e18','#2a3550']); }
const SCENE8={office:officeArt, bar:barArt, miami:miamiArt};

/* ---- 2. regular clients ---- */
const REGULARS=[['baptiste','Mrs. Baptiste','a retired schoolteacher who visits her grandchildren'],['ortiz','Dr. Mendes','a doctor who runs clinics on the small islands'],['lin','Mr. Lin','a hotel owner who never stops checking his phone'],['moreau','The Ashby family','two parents, three kids, too many suitcases'],['silva','Captain Silva','a retired airline captain who watches every landing']];
GEN_JOB_STEPS.push(function regulars(st, L){ if(!L || st.flights<4) return L; const R=r8(); if(L.some(j=>j.regular)) return L; const pax=L.filter(j=>!j.network && j.kind!=='story' && (j.pax||0)>0 && !j.lesson && !j.side && !j.checkout && !j.urgent && !j.followup && !j.celeb && !['checkout','medevac_jet','airline','rig','crewswap','vet','doctor','school','cricket','team','band','film','surveyor','record','proposal','honeymoon','wedding','priest','sail','kite','divers','dive','chef','radio','turtle','vip_celeb','celebrity','missed_ship','festival'].includes(j.arch)); if(!pax.length) return L;
  const j=pax[hashStr('reg'+st.day)%pax.length]; let c=REGULARS[hashStr('who'+st.day)%REGULARS.length]; if(c[0]==='moreau' && (((AC[j.ac]&&AC[j.ac].pax)||0)<5 || (typeof plan==='function' && plan(Object.assign({},j,{pax:5,cargo:0})).over>0))) c=REGULARS[0]; const n=R.reg[c[0]]||0; j.regular=c[0]; j.client=c[1]; if(c[0]!=='moreau'){ j.pax=1; j.cargo=Math.min(j.cargo||0, 60); } else { j.pax=5; if(typeof plan==='function'){ let p=plan(j); if(p.over>0){ j.cargo=Math.max(0,(j.cargo||0)-p.over-20); } } } j.cat='pax'; j.pay=Math.round(j.pay*(1+Math.min(n,5)*0.03)/10)*10;
  /* a regular is the whole job, not a name pasted on top of someone else's story */
  const isl=AP[j.to]?AP[j.to].isl:j.to; j.title=j.local?`A scenic hour for ${String(c[1]).replace(/^The /,"the ")}`:`${c[1]} to ${placeName(j.to)}`; j.label=n?'Regular client':'New client';
  j.paras=[n?`${c[1]} asked for you by name${n>=3?', again':''}. ${n>=3?'"My favorite pilot."':'"The one with the smooth landings."'}`:`A new client: ${c[1]}, ${c[2]}. Fly well and they'll ask for you again.`, j.local?`A loop around the island and back. Keep it smooth.`:`They need to be on ${isl} today. Nothing fancy: on time, smooth, and a landing they won't spill their coffee on.`]; return L; });
AFTER_RESULT.push(function regDone(st, job, f, res){ if(!job.regular || res.crash) return; const R=r8(); if(res.grade==='A'||res.grade==='B') R.reg[job.regular]=(R.reg[job.regular]||0)+1; });

/* ---- 3. recurrent checks (Expert only) ---- */
function recurrentDue(st){ if(st.difficulty!=='expert') return []; st.r8rc=st.r8rc||{}; const ks=Object.keys(st.ratings||{}).filter(k=>st.ratings[k] && !['PPL','CO'].includes(k) && RATINGS[k]);   /* the airline certificate isn't a pilot rating: no recurrent check for it */ ks.forEach(k=>{ if(st.r8rc[k]==null) st.r8rc[k]=st.day; }); return ks.filter(k=>st.day-st.r8rc[k]>=180); }
AFTER_RENDER.push(function recurrentUI(){ const st=S.st; if(!st || S.view!=='pilot' || document.querySelector('.r8-rc')) return; const due=recurrentDue(st); if(!due.length) return; const m=document.querySelector('main section.panel'); if(!m) return;
  m.insertAdjacentHTML('afterend', `<section class="panel r8-rc"><p class="label">Expert: recurrent checks due</p>${due.map(k=>`<div class="row between" style="padding:6px 0"><span>${esc((RATINGS[k]||{}).n||k)} · jobs that need it pay 10% less</span><button class="btn sm" data-act="r8-rc" data-k="${k}">Recurrent · ${money(600)}</button></div>`).join('')}</section>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="r8-rc"]'); if(!b||!S.st) return; if(S.st.cash<600){ toast('Not enough cash.'); return; } txn(S.st,-600,'Training','Recurrent check'); S.st.r8rc[b.dataset.k]=S.st.day; S.st.jobsKey=''; save(); render(); toast('Recurrent check done. Good for another 180 days.'); });
GEN_JOB_STEPS.push(function recurrentPay(st, L){ const due=recurrentDue(st); if(!L||!due.length) return L; for(const j of L){ const need=(AC[j.ac]||{}).req; if(need && [].concat(need).some(r=>due.includes(r)) && !j.rc){ j.rc=1; j.pay=Math.round(j.pay*0.9/10)*10; } } return L; });

/* ---- 4. a real crosswind from MSFS counts ---- */
AFTER_RESULT.push(function xwind(st, job, f, res){ if(res.crash || job.local) return; const w=S.sim&&S.sim.ext&&S.sim.ext.weather; if(!w || !(w.windKt>=15)) return; const o=st.last&&st.last.out; if(!o) return;
  if(res.grade==='A'||res.grade==='B'){ const b=Math.round(Math.max(100,(o.pay||0)*0.08)/10)*10; txn(st,b,'Gifts & windfalls','Crosswind landing bonus'); o.pay+=b; o.notes.push(`MSFS had the wind at ${Math.round(w.windKt)} kt when you landed. A clean landing in that earns ${money(b)}.`); }
  else o.notes.push(`MSFS had the wind at ${Math.round(w.windKt)} kt. That's a hard day for anyone.`); });

/* ---- 5. your approach, drawn from the sim ---- */
SIM_TICK.push(function approachTrace(){ const a=S.st&&S.st.active; if(!a||!a.started||S.simState!=='live'||a.job.local) return; const p=S.sim&&S.sim.position; if(!p||p.lat==null||!AP[a.job.to]) return; const now=Date.now(); if(now-(a._r8t||0)<2000) return; a._r8t=now;
  const d=distNm({lat:p.lat,lon:p.lon},AP[a.job.to]); if(d>12) return; a._path=a._path||[]; a._path.push([+d.toFixed(2), Math.round(p.aglFt||0)]); if(a._path.length>400) a._path.shift(); });
AFTER_RESULT.push(function keepPath(st, job, f, res, was){ const P=was&&was._path; if(P&&P.length>5 && st.last) st.last.path=P; });
function pathHTML(P){ if(!P||P.length<6) return ''; const W=600,H=150; const dmax=Math.min(12,Math.max(...P.map(p=>p[0]))), amax=Math.max(1500,...P.map(p=>p[1]));
  const X=d=>W-8-(d/dmax)*(W-16), Y=a=>H-10-(a/amax)*(H-20); const ideal=`M${X(dmax)} ${Y(dmax*318)} L${X(0)} ${Y(0)}`; const line=P.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  return `<div class="r8-path"><p class="label" style="margin:12px 0 4px">Your approach (from MSFS)</p><svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Approach profile compared with a 3 degree glide path"><path d="${ideal}" stroke="var(--muted,#888)" stroke-dasharray="5 5" fill="none"/><path d="${line}" stroke="var(--accent,#c8962a)" stroke-width="2.5" fill="none"/><text x="10" y="16" class="tiny" fill="currentColor" opacity=".6">dashed: 3° glide path</text></svg><div class="row between tiny muted"><span>${dmax.toFixed(0)} nm out</span><span>runway</span></div></div>`; }

/* ---- 6. a night look on the result page ---- */
AFTER_RENDER.push(function nightResult(){ const st=S.st; const m=document.querySelector('main'); if(!m) return; const on=!!(st && S.showResult && st.last && st.last.job && typeof isNight==='function' && isNight((st.last.job.dep||0)+(st.last.job.est||0))); m.classList.toggle('r8-night', on); });

/* ---- 7. musical stings for big moments ---- */
function sting(kind){ if(typeof sfxOn==='function' && !sfxOn()) return; const c=typeof actx==='function'?actx():null; if(!c) return; const t=c.currentTime; const notes= kind==='dark'?[146.8,174.6,207.7]:kind==='win'?[261.6,329.6,392,523.3]:[220,277.2,329.6];
  notes.forEach((f,i)=>{ const o=c.createOscillator(), g=c.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(0,t+i*0.09); g.gain.linearRampToValueAtTime(0.06,t+i*0.09+0.04); g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.09+1.6); o.connect(g).connect(c.destination); o.start(t+i*0.09); o.stop(t+i*0.09+1.7); }); }
(function(){ const o=cutscene; cutscene=function(opts){ try{ const s=opts&&opts.shots&&opts.shots[0]; if(s&&s.card){ const k=String(s.kicker||''); sting(/Seized|Busted|Arrest/i.test(k)?'dark':/Milestone|Ending|Calm Hands|Promot/i.test(k)?'win':'act'); } }catch(_){} return o.apply(this,arguments); }; })();

/* ---- 8. a cover story for network runs ---- */
const COVERS={none:['No cover story',0],fish:['Fishing gear for a charter',3],med:['Medical supplies',5],film:['Camera kit for a film crew',2]};
function coverEdge(job){ const a=S.st&&S.st.active; return job && job.network && a && a.job===job ? (COVERS[a.cover||'none']||[0,0])[1] : 0; }
(function(){ const o=nightEdge; nightEdge=function(job){ return o(job)+coverEdge(job); }; })();
AFTER_RENDER.push(function coverUI(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||!a.job.network||a.started) return; const m=document.querySelector('main'); if(!m||m.querySelector('.r8-cover')) return; const anchor=m.querySelector('.cs-odds')||m.querySelector('section.panel');
  const h=`<label class="field r8-cover" style="margin:10px 0"><span>Cover story if customs asks</span><select data-act="r8-cover">${Object.keys(COVERS).map(k=>`<option value="${k}" ${(a.cover||'none')===k?'selected':''}>${COVERS[k][0]}</option>`).join('')}</select><span class="tiny muted">A believable story makes a search less likely.</span></label>`; if(anchor) anchor.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('beforeend',h); });
document.addEventListener('change', e=>{ if(!e.target.closest('[data-act="r8-cover"]')||!S.st||!S.st.active) return; S.st.active.cover=e.target.value; save(); render(); });

/* ---- 10. Tico's postcards, whatever you did ---- */
[{id:'r8tico1', from:'unknown', fromName:'Unknown number', need:['CR13'], not:['CR17'], gate:f=>f.ticoRan, text:`Its me. Im in Panama. Working at a flight school, sweeping floors. One day ill fly. Dont reply to this number`, opts:[{t:`Stay safe, Tico`,reply:`…`},{t:`Delete it`,reply:`…`}]},
 {id:'r8tico2', from:'unknown', fromName:'Unknown number', need:['CR15'], not:['CR17'], gate:f=>(f.ticoSeat||f.ticoSchool) && (f.ticoRan||f.ticoHidden), text:`A photo: Tico in a Cessna, grinning, thumbs up. No message.`, opts:[{t:`❤️`,reply:`…`},{t:`Proud of you`,reply:`…`}]},
 {id:'r8tico3', from:'unknown', fromName:'Unknown number', need:['CR16'], not:['CR17'], gate:f=>f.ticoHidden, text:`First solo today. Thank you for the dark runway. You know which one.`, opts:[{t:`Congratulations`,reply:`…`},{t:`Never write again`,reply:`…`}]}].forEach(p=>PHONE_POOL.push(p));

/* ---- 11. Legend goals ---- */
ACH.push({id:'r8_allap', n:'Legend: Island Hopper', d:'Land at 65 different airports.', t:s=>Object.keys(s.landedAt||{}).length>=65});
ACH.push({id:'r8_allac', n:'Legend: Type Rated', d:'Fly 12 different aircraft types.', t:s=>new Set((s.log||[]).map(l=>l.ac)).size>=12});
ACH.push({id:'r8_aaa', n:'Legend: Perfect Month', d:'Earn 20 A grades within 30 days.', t:s=>(s.log||[]).filter(l=>l.grade==='A' && l.day>s.day-30).length>=20});

/* ---- 12. passengers react to hard landings ---- */
const PAX_OOF=[`Someone in row 2 says "Ow."`,`A child in the back shouts "AGAIN!" Their mother does not agree.`,`You hear a coffee cup hit the floor.`,`A passenger claps, slowly. It isn't a compliment.`,`"Were we shot down?" asks a man in a linen shirt.`];
AFTER_RESULT.push(function paxOof(st, job, f){ if(!f || f.landing!=='hard' || !(job.pax>0) || job.network || job.kind==='story' || job.kind==='check' || ['medevac_jet','medical','checkout'].includes(job.arch) || job.lesson) return; const o=st.last&&st.last.out; const L=job.pax>=3 ? PAX_OOF.filter(x=>!/child/.test(x) || !['rig','cricket','team','band','vip_ceo','kite','film','dive','divers','crewswap','horses'].includes(job.arch)) : [`You hear a coffee cup hit the floor.`,`Your passenger lets out a long breath and says nothing.`]; if(o) o.notes.push(L[hashStr(job.id+st.day)%L.length]); });   /* no "child in the back" with one passenger, or with Castillo in the jump seat */

/* ---- 13. credit and debt at the top of the Money page ---- */
function creditStripHTML(st){ const F=fin(st); const c=crime(st); const loan=(st.w&&st.w.loan&&st.w.loan.owe)||0; return `<div class="ro-strip r8-credit"><div><small>Credit score</small><b class="mono">${F.score||680}</b></div><div><small>Credit card</small><b class="mono">${money(F.credit||0)}</b></div><div><small>Savings</small><b class="mono">${money(F.savings||0)}</b></div>${c.on&&(loan>0||!c.ending)?`<div><small>Owed to Castillo</small><b class="mono">${money(loan)}</b></div>`:''}</div>`; }

/* ---- 14. "Recommended" for new pilots ---- */
AFTER_RENDER.push(function recommend(){ const st=S.st; if(!st || S.view!=='board' || st.flights>=10) return; document.querySelectorAll('.chip').forEach(ch=>{ if(ch.textContent==='Best deal today') ch.textContent='Recommended for you'; }); });

/* ---- 15. phone search ---- */
(function(){ const o=phoneHTML; phoneHTML=function(tab){ const h=o(tab); if(tab==='notifs'||tab==='group') return h; const q=S.phQ||''; const box=`<input type="search" class="r8-phq" data-act="r8-phq" placeholder="Search messages" value="${esc(q)}" aria-label="Search messages" style="width:100%;margin:6px 0 8px">`;
  let out=h.replace(/(<div class="ph-tabs"[\s\S]*?<\/div>)/, `$1${box}`); if(q){ const d=document.createElement('div'); d.innerHTML=out; d.querySelectorAll('.ph-list > li').forEach(li=>{ if(!li.textContent.toLowerCase().includes(q.toLowerCase())) li.remove(); }); out=d.innerHTML; } return out; }; })();
document.addEventListener('input', e=>{ if(!e.target.closest('[data-act="r8-phq"]')) return; S.phQ=e.target.value; clearTimeout(S._phqT); S._phqT=setTimeout(()=>{ const pos=e.target.selectionStart; try{ openPhone(S.phTab||'msgs'); }catch(_){} const i=document.querySelector('.r8-phq'); if(i){ i.focus(); try{ i.setSelectionRange(pos,pos); }catch(_){} } },250); });

/* ---- 16. the first night run gets a scene ---- */
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="accept"]')) return; setTimeout(()=>{ const st=S.st, a=st&&st.active; if(!a||!a.job.network||!isNight(a.job.dep)||r8().nightScene) return; r8().nightScene=1; save();
  try{ cutscene({col:'#2a3550', art:(typeof nightRampArt==='function'?nightRampArt(a.job.ac,false):''), shots:[[`Ramp · ${placeName(a.job.from)}`, null, `No moon. The ramp lights are off on purpose. Someone you've never met loads the cargo without a word and walks away.`],[`Ramp · ${placeName(a.job.from)}`, null, `Transponder on standby. Nav lights off until you're airborne. Your own breathing is very loud.`]], onEnd:()=>{} }); }catch(_){} }, 700); });

/* ---- 17. which ending you're leaning toward ---- */
function leaningHTML(st){ const c=crime(st); if(!c.on||c.ending||!st.story.done.CR4) return ''; const f=c.flags||{}; const s={kingpin:(c.power||0)+(f.skim?10:0)+(f.war?15:0), witness:(f.informant?40:0)+(f.ledgers?30:0), ghost:20+((c.heat||0)<40?10:0), walk:(f.mari?15:0)+(f.clinic?10:0)+(f.politeNo?10:0), home:(f.mari?10:0)+((c.power||0)<25?20:0)};
  const tot=Object.values(s).reduce((a,b)=>a+b,0)||1; const ks=Object.keys(s).sort((a,b)=>s[b]-s[a]);
  return `<div class="r8-lean"><p class="small" style="margin:0 0 6px"><b>Leaning toward:</b> ${END_N[ks[0]]}</p><div class="r8-bar" role="img" aria-label="Leaning toward ${END_N[ks[0]]}">${ks.map((k,i)=>`<span style="flex:${s[k]/tot}" class="r8-b${i}" title="${END_N[k]}"></span>`).join('')}</div><p class="tiny muted" style="margin:4px 0 0">${ks.map(k=>END_N[k]).join(' · ')}</p></div>`; }

/* ---- 18. a three-day streak ---- */
AFTER_RESULT.push(function streak(st, job, f, res){ if(res.crash || job.practice) return;   /* a practice landing is "no pay" */ const R=r8(); if(R.lastDay===st.day) return; R.days = R.lastDay===st.day-1 ? (R.days||1)+1 : 1; R.lastDay=st.day; if(R.days>0 && R.days%3===0){ const o=st.last&&st.last.out; txn(st,500,'Gifts & windfalls','Three-day streak'); if(o){ o.pay+=500; o.notes.push(`${plu(R.days,'day')} in a row in the air. Streak bonus: $500.`); } } });

/* ---- 19. share an achievement ---- */
AFTER_RENDER.push(function achShare(){ const st=S.st; if(!st) return; document.querySelectorAll('[data-ach-id]').forEach(el=>{ const id=el.dataset.achId; if(!st.ach||!st.ach[id]||el.querySelector('[data-act="r8-ash"]')) return; const a=ACH.find(x=>x.id===id); if(a) el.insertAdjacentHTML('beforeend', ` <button class="btn sm ghost" data-act="r8-ash" data-id="${id}" aria-label="Share ${esc(a.n)} to Discord">Share</button>`); }); });
document.addEventListener('click', async e=>{ const b=e.target.closest('[data-act="r8-ash"]'); if(!b) return; const a=ACH.find(x=>x.id===b.dataset.id); if(!a) return; const t=`Calm Hands achievement: ${a.n}. ${a.d}`; let ok=false; try{ await navigator.clipboard.writeText(t); ok=true; }catch(_){} if(ok){ window.open(DISCORD_URL,'_blank','noopener'); toast('Copied. Paste it into Discord with Ctrl+V.'); } else { twSheet('Share this achievement', `<p class="small muted">Copy the line below and paste it wherever you like.</p><textarea readonly style="width:100%;min-height:70px" onclick="this.select()">${esc(t)}</textarea>`); } });   /* the clipboard can refuse (no permission, no focus): then show the text instead of claiming it was copied */

/* ---- 20. an album of chapter cards and photos ---- */
function albumAdd(kind, title, cv){ try{ const R=r8(); const c=document.createElement('canvas'); const w=320, h=Math.round(cv.height*320/cv.width); c.width=w; c.height=h; c.getContext('2d').drawImage(cv,0,0,w,h); R.album.unshift({k:kind, t:title, d:S.st.day, img:c.toDataURL('image/jpeg',0.7)}); if(R.album.length>18) R.album.length=18; save(); }catch(_){} }
AFTER_RESULT.push(function albumChapter(st, job, f, res){ if(job.kind!=='story' || res.crash) return; setTimeout(()=>{ try{ const cv=drawChapterCard(st); if(cv) albumAdd('chapter', job.title, cv); }catch(_){} }, 300); });
(function(){ if(typeof photoShot!=='function') return; const o=photoShot; photoShot=async function(){ await o.apply(this,arguments); const R=r8(); R.photos=(R.photos||0)+1; save(); }; })();
function albumHTML(st){ const R=r8(); if(!R.album.length && !R.photos) return ''; return `<section class="panel r8-album"><div class="section-title"><h2>Album</h2><span class="small muted">${R.album.length} card${R.album.length===1?'':'s'}${R.photos?` · ${R.photos} photo${R.photos===1?'':'s'} in your photos folder`:''}</span></div>${R.album.length?`<div class="r8-grid">${R.album.map(a=>`<figure><img src="${a.img}" alt="${esc(a.t)}" loading="lazy"><figcaption class="tiny muted">Day ${a.d} · ${esc(a.t)}</figcaption></figure>`).join('')}</div>`:''}${R.photos&&window.twNative&&window.twNative.openFolder?'<button class="btn sm ghost" data-act="photo-dir">Open photos folder</button>':''}</section>`; }

/* where round 8 shows up */
AFTER_RENDER.push(function r8Panels(){ const st=S.st; if(!st) return; const m=document.querySelector('main'); if(!m) return;
  if(S.showResult && st.last && st.last.path && !m.querySelector('.r8-path')){ const c=m.querySelector('.ld-coach'); const h=pathHTML(st.last.path); if(h){ if(c) c.insertAdjacentHTML('beforeend',h); else m.insertAdjacentHTML('beforeend',`<section class="panel">${h}</section>`); } }
  if(S.view==='money' && !S.showResult && !m.querySelector('.r8-credit')){ const f=m.querySelector('section.panel'); if(f) f.insertAdjacentHTML('beforeend', creditStripHTML(st)); }
  if(S.view==='story' && !S.showResult && !m.querySelector('.r8-lean')){ const e=m.querySelector('.sh-endings'); if(e) e.insertAdjacentHTML('afterbegin', leaningHTML(st)); }
  if(S.view==='hangar' && (!S.hangarTab||S.hangarTab==='fleet') && !S.showResult && !m.querySelector('.r8-album')){ const h=albumHTML(st); if(h) m.insertAdjacentHTML('beforeend',h); } });

/* the new scenes in use: Mari's calls from the office, Halcón at the beach bar, and Miami for the credits */
(function(){ const oc=cutscene; cutscene=function(opts){ try{ const s=opts&&opts.shots; if(s && !opts.art){ const first=s.find(x=>Array.isArray(x)); const pl=first&&String(first[0]); if(pl==='Phone call') opts.art=officeArt(); } if(s && s[0] && s[0].card && s[0].kicker==='Calm Hands') opts.art=miamiArt(); if(s && s[0] && s[0].card && s[0].title==='Halcón') opts.art=barArt(); }catch(_){} return oc.apply(this,arguments); }; })();

document.head.insertAdjacentHTML('beforeend', `<style>
main.r8-night{background:linear-gradient(180deg,rgba(14,20,36,.55),transparent 420px)}main.r8-night .res-head h1,main.r8-night .res-head h2{text-shadow:0 0 18px rgba(120,150,255,.35)}
.r8-bar{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--line)}.r8-b0{background:var(--accent,#c8962a)}.r8-b1{background:#8a6d3b}.r8-b2{background:#6b6b6b}.r8-b3{background:#4c4c4c}.r8-b4{background:#3a3a3a}
.r8-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.r8-grid figure{margin:0}.r8-grid img{width:100%;border-radius:8px;display:block}
.r8-scene{width:100%;height:100%}
</style>`);
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="ph-tab"]'); if(b) S.phTab=b.dataset.v; }, true);
