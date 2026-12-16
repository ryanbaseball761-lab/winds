/* =====================================================================
   ROUND 7 (0.92)
   2 wear and repairs · 3 cheapest fuel nearby · 6 Reyes warns you about investigations · 7 history with each person
   8 dirty cash draws Heat · 9 rolling credits · 10 your birthday · 11 traffic on the map · 12 island weather
   13 more of the jobs you like · 14 a shorter first flight · 15 Expert rewards · 16 phone calls
   17 one sheet at a time · 19 Coral Wing liveries · 20 your story so far, before the finale
   (1 comfort, 4 chapter replay, 5 cold-open rewatch and 18 saved sorting were already in)
   ===================================================================== */
function r7(){ const w=twW(); w.r7=w.r7||{}; const R=w.r7; R.wear=R.wear||{}; R.pick=R.pick||{}; return R; }

/* ---- 2. owned planes wear out ---- */
AFTER_RESULT.push(function wear(st, job, f){ if(job.practice || !st.owned || !st.owned[job.ac]) return; const R=r7(); const add = f&&f.landing==='hard' ? 9 : f&&f.landing==='firm' ? 3 : 1; R.wear[job.ac]=Math.min(100,(R.wear[job.ac]||0)+add); const w=R.wear[job.ac]; const o=st.last&&st.last.out;
  if(o && w>=60) o.notes.push(`Wear and tear on your ${planeName(job.ac)} is adding up (${100-w}% condition). Book a repair in the hangar: worn planes pay less.`); });   /* a hard landing is already reported as airframe damage just above; two different percentages for one landing read as a contradiction */
GEN_JOB_STEPS.push(function wornPay(st, L){ if(!L||!st.owned) return L; const R=r7(); for(const j of L){ const w=R.wear[j.ac]||0; if(st.owned[j.ac] && w>=60 && !j.worn){ j.worn=1; j.pay=Math.round(j.pay*0.9/10)*10; } } return L; });
function repairCost(k){ return Math.round(((r7().wear[k]||0)*(AC[k].price||200000)*0.0006)/50)*50; }
AFTER_RENDER.push(function wearUI(){ document.querySelectorAll('.w-own [data-act="own-sell"]').forEach(b=>{ const k=b.dataset.id, w=r7().wear[k]||0; if(b.parentElement.querySelector('.r7-cond')) return; b.insertAdjacentHTML('beforebegin', `<span class="r7-cond small ${w>=60?'warn':'muted'}">${100-w}% condition</span>${w>=5?`<button class="btn sm ghost" data-act="own-repair" data-id="${k}">Repair · ${money(repairCost(k))}</button>`:''}`); }); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-repair"]'); if(!b||!S.st) return; const k=b.dataset.id, c=repairCost(k); if(S.st.cash<c){ toast('Not enough cash for the repair.'); return; } txn(S.st,-c,'Maintenance',`Repair: ${AC[k].n}`); r7().wear[k]=0; S.st.jobsKey=''; save(); render(); toast(`${planeName(k)} is good as new.`); });

/* ---- 3. cheapest fuel nearby (map) ---- */
function cheapFuelHTML(st,k){ try{ const near=Object.keys(AP).filter(x=>!AP[x].water && distNm(AP[k],AP[x])<=120).map(x=>[x,fuelPrice(st,x,'avgas')]).sort((a,b)=>a[1]-b[1]); const here=fuelPrice(st,k,'avgas'), best=near[0]; if(!best) return '';
  return `<p class="muted" style="margin:4px 0 0">Avgas here: ${perVol(here)}.${best[0]!==k?` Cheapest within 120 nm: ${esc(placeName(best[0]))} (${best[0]}), ${perVol(best[1])}.`:' The cheapest around.'}</p>`; }catch(_){ return ''; } }
(function(){ const o=apInfoHTML; apInfoHTML=function(st,k){ return o(st,k).replace(/<\/div>$/, cheapFuelHTML(st,k)+'</div>'); }; })();

/* ---- 6. Reyes warns you when customs sets up ---- */
(function(){ const o=invRoll; invRoll=function(st){ const before=invNow(st); const r=o.apply(this,arguments); const now=invNow(st); if(!before && now){ const f=flagsOf(st); if(f.informant || f.ledgers || (st.rep&&st.rep.reyes>=30)) try{ phonePush({from:'reyes', text:`Off the record: customs is setting up at ${AP[now.ap].n} (${placeName(now.ap)}) for the next few days. Stay away from there.`}); }catch(_){} } return r; }; })();

/* ---- 7. your history with each person (People tab) ---- */
function historyHTML(st){ const done=mainChapters().filter(m=>st.story.done[m.id]); const ch=(st.story.choice||{}); const lines=[];
  const SECRET={CR7:1, CR10:1, CR16:1}; const secret=[]; for(const m of done){ const R=CHOICE_RECAP[m.id]; const i=(crime(st).choice||{})[m.id]; if(!R || i==null || !R[i]) continue; if(SECRET[m.id]===i){ secret.push(R[i]); continue; } lines.push([m.id, R[i]]); }
  if(!lines.length && !secret.length) return ''; const who=Object.keys(CAST).filter(k=>CAST[k].n); const by={}; for(const [id,t] of lines){ const NM={dez:/\bDez\b/,mari:/\bMari\b/,castillo:/Castillo/,reyes:/Reyes|DEA/,tico:/Tico/,medina:/Medina/,hartwell:/Hartwell/,vivienne:/Vivienne/}; const mm=CRIME.find(x=>x.id===id)||{}; const hit=who.filter(k=>NM[k]&&NM[k].test(t) && !new RegExp('lied to '+NM[k].source.replace(/\\b/g,'')).test(t)); (hit.length?hit:[(mm.chars||[]).find(k=>CAST[k])||'dez']).forEach(k=>{ (by[k]=by[k]||[]).push(t); }); }
  return `<section class="panel r7-hist"><div class="section-title"><h2>Your history</h2><span class="small muted">The choices each person remembers</span></div>${Object.keys(by).map(k=>`<div style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(CAST[k].n)}</b><ul class="small" style="margin:4px 0 0;padding-left:18px">${by[k].map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}${secret.length?`<div style="padding:8px 0;border-top:1px solid var(--line)"><b>Only you know</b><ul class="small" style="margin:4px 0 0;padding-left:18px">${secret.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}</section>`; }

/* ---- 8. sitting on dirty cash draws attention ---- */
DAY_HOOKS.push(function dirtyHeat(st){ const c=crime(st); if(!c.on || (c.ending && c.ending!=='kingpin')) return; const d=c.dirty||0; if(d<25000) return; const add=Math.min(3, 1+Math.floor(d/50000)); crBump(c,'heat',add); const R=r7(); if(R.dirtyWarn!==st.day && (!R.dirtyWarnAt || st.day-R.dirtyWarnAt>=5)){ R.dirtyWarn=st.day; R.dirtyWarnAt=st.day; toast(`${money(d)} in dirty cash is drawing attention: Heat +${add} a day until you clean it.`); } });

/* ---- 9. rolling credits after an ending ---- */
function rollCredits(){ const st=S.st; if(!st) return; const c=crime(st); const earned=(typeof totalEarned==='function')?totalEarned(st):st.log.reduce((s,l)=>s+(l.pay||0),0), A=Math.max(st.log.filter(l=>l.grade==='A').length, (st.stats&&st.stats.gradeA)||0);   /* whole-career totals, not just the logbook's last 300 flights */
  const card=(k,t,s)=>({card:true,kicker:k,title:t,sub:s?`<p>${s}</p>`:'',auto:2600});
  cutscene({col:'#c8962a', replay:true, shots:[ card('Calm Hands', END_N[c.ending]||'The end', `${esc((st.pilot&&st.pilot.name)||'Pilot')}, day ${st.day}`),
    card('Flown', plu(st.flights,'flight'), `${fmtH(st.minutes)} in the logbook · ${plu(A,'A grade')}`), card('Earned', money(earned), `${Object.keys(st.visited||{}).length} airports visited`),
    card('Starring', 'Mari · Dez · Tico', `Mateo Castillo · Agent Elena Reyes · Lionel Hartwell · Rafael Medina · Halcón${st.story.done.VJ1?' · Vivienne & Abe':''}`), card('Made with', 'Ryan', 'and a lot of Caribbean weather'), card('Thank you for flying', 'Coral Wing', 'The trade winds are still blowing. Keep flying.') ], onEnd:()=>{ r7().credits=1; save(); } }); }
AFTER_RENDER.push(function creditsBtn(){ const st=S.st; if(!st || S.view!=='story' || !crime(st).ending) return; const m=document.querySelector('main'); if(!m || m.querySelector('[data-act="r7-credits"]')) return; const h=`<p style="margin:10px 0"><button class="btn sm" data-act="r7-credits">▶ Roll the credits</button></p>`; const t=m.querySelector('.sh-tabs'); if(t) t.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('afterbegin',h);
  if(!r7().credits && !r7().creditsAuto && !document.querySelector('.cut')){ r7().creditsAuto=1; save(); setTimeout(rollCredits, 1500); } });
document.addEventListener('click', e=>{ if(e.target.closest('[data-act="r7-credits"]')) rollCredits(); });

/* ---- 10. your birthday ---- */
function bdayDay(st){ return 20 + (hashStr('bday'+(st.cid||st.created||(st.pilot&&st.pilot.name)||''))%60); }
DAY_HOOKS.push(function birthday(st){ const R=r7(); const b=bdayDay(st); if((st.day-b)%365!==0 || st.day<b || R.bday===st.day) return; R.bday=st.day; const f=flagsOf(st);
  const dzOut=castGone(st,'dez') || (st.story.done.CR11 && !st.story.done.CR12); const who=(f.mari||!st.story.done.CR13||f.mariBooks)?'mari':!dzOut?'dez':'contact'; txn(st,300,'Gifts & windfalls','Birthday money');
  try{ phonePush({from:who, fromName: who==='contact'?'The hangar crew':undefined, text: who==='contact'?`Happy birthday, boss. The crew chipped in. $300 in your account, and there's cake in the break room.`: who==='mari'?(dzOut?`Happy birthday! There's a cake in the hangar office, and $300 in your account from all of us.`:`Happy birthday! There's a cake in the hangar office. Dez already ate a corner. $300 in your account from all of us.`):`happy birthday rookie. mari would have bought a cake. i bought fuel. $300 in your account`}); if(!dzOut && who==='mari') setTimeout(()=>{ try{ phonePush({from:'dez', text:`it was a small corner`}); }catch(_){} }, 1500); }catch(_){}
  addJournal(st,'Your birthday',(who==='mari'&&!dzOut)?'Cake in the hangar office, slightly eaten.':who==='dez'?'No cake. Dez bought fuel instead.':'Cake in the hangar office.',[who],'milestone'); });

/* ---- 11. traffic on the map ---- */
AFTER_RENDER.push(function mapTraffic(){ if(S.view!=='map') return; const svg=document.querySelector('svg.map'); if(!svg || svg.querySelector('.r7-traf')) return; const st=S.st; const v=MAPV[S.mapZoom||'east']; const vb=svg.viewBox.baseVal; const W=vb.width, H=vb.height;
  const X=lon=>(lon-v.lon[0])/(v.lon[1]-v.lon[0])*W, Y=lat=>H-(lat-v.lat[0])/(v.lat[1]-v.lat[0])*H; const inV=k=>AP[k]&&AP[k].lon>=v.lon[0]&&AP[k].lon<=v.lon[1]&&AP[k].lat>=v.lat[0]&&AP[k].lat<=v.lat[1];
  const keys=Object.keys(AP).filter(k=>inV(k)&&!AP[k].water); if(keys.length<4) return; const pickK=s=>keys[hashStr(s+st.day)%keys.length];
  const hGone=(()=>{ try{ const f=flagsOf(st), h=(st.w&&st.w.halcon)||{w:0,l:0}; return !!(st.story.done.CRT && (f.medinaBurned || h.w>h.l)); }catch(_){ return false; } })();   /* fired and gone home to Colombia, or out of work after the DEA raids */
  const fl=[['Halcón','#d0503a',crime(st).on && st.story.done.CR5 && !hGone],['Castillo\'s King Air','#c8962a',st.story.done.CR4 && !['witness','kingpin'].includes(crime(st).ending) && !(st.w&&st.w.r4&&st.w.r4.inv&&st.w.r4.inv.buyout)],['Island Air shuttle','#5a9bd4',true],['Mail run','#8aa',true]].filter(x=>x[2]);
  let g='<g class="r7-traf" aria-hidden="true">'; fl.forEach(([n,col],i)=>{ let a=pickK(n+'a'), b=pickK(n+'b'); if(a===b) b=keys[(keys.indexOf(a)+3)%keys.length]; const x1=X(AP[a].lon),y1=Y(AP[a].lat),x2=X(AP[b].lon),y2=Y(AP[b].lat); const dur=18+i*6;
    g+=`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col}" stroke-width="1" stroke-dasharray="3 5" opacity=".35" fill="none"/><g><title>${esc(n)}: ${a} → ${b}</title><circle r="5" fill="${col}" stroke="#fff" stroke-width="1.2"><animateMotion dur="${dur}s" repeatCount="indefinite" path="M${x1} ${y1} L${x2} ${y2}"/></circle></g>`; });
  svg.insertAdjacentHTML('beforeend', g+'</g>'); });

/* ---- 12. island weather on the forecast ---- */
function islWx(isl, day){ const h=hashStr('wx'+isl+day)%10; return h<5?'sunny':h<8?'scattered showers':'low cloud'; }
(function(){ const o=forecastHTML; forecastHTML=function(st){ const h=o(st); const here=islOf(st.loc); const isls=[...new Set(Object.keys(AP).filter(k=>!AP[k].water && distNm(AP[st.loc],AP[k])<150).map(k=>islOf(k)))].filter(i=>i!==here && !(/^(Sint Maarten|Saint-Martin)$/.test(i) && /^(Sint Maarten|Saint-Martin)$/.test(here))).filter((i,n,A)=>!(i==='Saint-Martin' && A.includes('Sint Maarten'))).slice(0,window.innerWidth<560?1:3);
  const nm=i=>String(i).replace(/^(.+?) \((.+)\)$/,'$2'); const line=[here].concat(isls).filter((i,k,A)=>A.findIndex(x=>nm(x)===nm(i))===k).map(i=>`${esc(nm(i))}: ${stormOn(st.day)?'storms':islWx(i,st.day)}`).join(' · '); return stormOn(st.day) ? h : h.replace('Today: trade winds, scattered cloud. ','').replace('</p>', `<br><span class="muted">Today · ${line}</span></p>`); }; })();

/* ---- 13. more of the jobs you like ---- */
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="accept"]')) return; setTimeout(()=>{ const a=S.st&&S.st.active; if(!a||a.r7p) return; a.r7p=1; const k=a.job.arch; if(!k||a.job.network||a.job.kind==='story') return; const R=r7(); R.pick[k]=(R.pick[k]||0)+1; },300); });
GEN_JOB_STEPS.push(function favKind(st, L){ if(!L) return L; const R=r7(); const top=Object.entries(R.pick).sort((a,b)=>b[1]-a[1])[0]; if(!top||top[1]<3||L.some(j=>j.yourKind)) return L; const arch=ARCH.find(x=>x.id===top[0]); if(!arch||(typeof archOk==='function'&&!archOk(st,arch))) return L; const j=makeJob(st,arch,false); if(j&&j.title){ j.yourKind=1; L.push(j); } return L; });

/* ---- 14. quick start: the first flight is already a 10-minute hop, so the option skips the long prologue instead ---- */
function shortStartField(){ return `<label class="row small" style="gap:8px;margin:10px 0 0"><input type="checkbox" id="r7-short"> Quick start: skip the prologue scene and go straight to your first flight (you can watch it later from the Story page)</label>`; }
function applyShortStart(st){ if(!(document.getElementById('r7-short')||{}).checked) return; st.ui=st.ui||{}; st.ui.quick=1; }
(function(){ const o=coldOpenShots; coldOpenShots=function(){ return S.st&&S.st.ui&&S.st.ui.quick&&!S._coldAgain ? [] : o.apply(this,arguments); }; })();
document.addEventListener('click', e=>{ if(e.target.closest('[data-act="cold-again"]')){ S._coldAgain=1; setTimeout(()=>{ S._coldAgain=0; }, 4000); } }, true);

/* ---- 15. Expert rewards ---- */
ACH.push({id:'r7_exp5', n:'Hard Way', d:'Finish chapter 5 on Expert.', t:s=>s.difficulty==='expert' && !!s.story.done.CR5});
ACH.push({id:'r7_expend', n:'Gold Wings', d:'Reach an ending on Expert.', t:s=>s.difficulty==='expert' && !!(s.crime&&s.crime.ending)});
AFTER_RENDER.push(function goldFrame(){ const st=S.st; document.querySelectorAll('section.license').forEach(l=>l.classList.toggle('r7-gold', !!st && st.difficulty==='expert')); });

/* ---- 16. call Mari or Dez ---- */
const CALLS={ mari:[ [['mari','"Coral Wing, this is Mari. Oh, it\'s you. Everything okay?"'],['mari','"Then come by the office. I made too much rice again."']],
    [['mari','"I looked at your logbook. You\'re flying a lot of nights lately."'],['mari','"Just... be careful who you\'re flying for. That\'s all."']],
    [['mari','"I\'m doing the books. Don\'t laugh."'],['mari','"We\'re still in business. Some of that is you. Thank you."']] ],
  dez:[ [['dez','"yo. busy. the cessna\'s making a noise."'],['dez','"no, the OTHER noise. ill fix it. probably."']],
    [['dez','"you ever think about just... flying tourists? like, forever?"'],['dez','"me neither. forget i said it."']],
    [['dez','"Castillo asked about you. i said youre fine. you are fine, right?"'],['dez','"cool. cool cool cool."']] ] };
function canCall(st,k){ const f=flagsOf(st); if(['witness','ghost'].includes(crime(st).ending)) return false; if(k==='mari') return !(st.story.done.CR13 && !(f.mari||f.mariBooks)); if(k==='dez') return !f.dezJail && !(st.story.done.CR11 && !st.story.done.CR12); return false; }
function phoneCall(k){ const st=S.st; if(!st||!CALLS[k]) return; const R=r7(); R.calls=R.calls||{}; if(R.calls[k]===st.day){ toast(`${PH_WHO[k]} isn't picking up again today.`); return; } R.calls[k]=st.day; const FF=flagsOf(st); const dd=st.story.done||{}; const L=(k==='mari' && (FF.mari||FF.mariBooks||crime(st).ending)) ? CALLS.mari.filter((_,i)=>i!==1) : (k==='dez' && !(dd.CR4 && !dd.CRB)) ? CALLS.dez.filter((_,i)=>i!==2) : CALLS[k]; const n=(R['cn'+k]=(R['cn'+k]||0)+1); const c=L[(n-1)%L.length]; if(st.rep) st.rep[k]=Math.min(100,(st.rep[k]||0)+1); save();
  cutscene({col:k==='mari'?'#3d8a7a':'#a8743d', shots:c.map(([w,t])=>[`Phone call`, w, t]), onEnd:()=>{} }); }
(function(){ const o=phoneHTML; phoneHTML=function(tab){ const h=o(tab); if(tab!=='msgs'||!S.st) return h; const b=['mari','dez'].filter(k=>canCall(S.st,k)).map(k=>`<button class="btn sm ghost" data-act="r7-call" data-k="${k}">Call ${PH_WHO[k]}</button>`).join(''); return b ? h.replace(/(<div class="ph-tabs"[\s\S]*?<\/div>)/, `$1<div class="row" style="gap:6px;margin:8px 0">${b}</div>`) : h; }; })();
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="r7-call"]'); if(!b||!S.st) return; try{ twSheetClose(); }catch(_){} phoneCall(b.dataset.k); });

/* ---- 17. one sheet at a time ---- */
(function(){ const Q=[]; const o=twSheet, c=twSheetClose; twSheet=function(t){ const open=document.querySelector('.tw-sheet'); if(open && !open.classList.contains('closing') && Q.length<5 && !(open.querySelector('h2')&&open.querySelector('h2').textContent===t)){ Q.push([...arguments]); return; } return o.apply(this,arguments); };
  twSheetClose=function(){ const r=c.apply(this,arguments); if(Q.length){ const a=Q.shift(); setTimeout(()=>{ try{ o.apply(null,a); }catch(_){} }, 350); } return r; }; })();

/* ---- 19. Coral Wing liveries ---- */
const LIVERY={classic:['Classic coral','#e0755a'],teal:['Lagoon teal','#2a9d8f'],navy:['Night navy','#3a5a8c'],gold:['Sunset gold','#d9a441']};
AFTER_RENDER.push(function livery(){ const u=(S.st&&S.st.ui)||{}; const k=u.livery||''; document.documentElement.style.setProperty('--livery', k&&LIVERY[k]?LIVERY[k][1]:''); document.documentElement.classList.toggle('r7-liv', !!(k&&LIVERY[k]));
  const sec=document.querySelector('.ui3-set'); if(sec && !sec.querySelector('[data-act="r7-liv"]')) sec.insertAdjacentHTML('beforeend', `<label class="field" style="margin-top:10px"><span>Coral Wing livery (plane icons and cards)</span><select data-act="r7-liv"><option value="">Plain</option>${Object.keys(LIVERY).map(x=>`<option value="${x}" ${u.livery===x?'selected':''}>${LIVERY[x][0]}</option>`).join('')}</select></label>`); });
document.addEventListener('change', e=>{ if(!e.target.closest('[data-act="r7-liv"]')||!S.st) return; S.st.ui=S.st.ui||{}; S.st.ui.livery=e.target.value; save(); render(); });

/* ---- 20. your story so far, before the finale ---- */
function soFarHTML(st){ if(!st.story.done.CRT || st.story.done.CR17) return ''; const L=mainChapters().filter(m=>st.story.done[m.id]).map(m=>{ const R=CHOICE_RECAP[m.id], i=(crime(st).choice||{})[m.id]; return R&&i!=null&&R[i]?R[i]:null; }).filter(Boolean); if(!L.length) return '';
  return `<section class="panel r7-sofar"><p class="label">Before Miami</p><h3 style="margin:4px 0 8px">Your story so far</h3><ol class="small" style="margin:0;padding-left:20px">${L.map(t=>`<li style="margin:3px 0">${esc(t)}</li>`).join('')}</ol><p class="small muted" style="margin:8px 0 0">One flight left. Everything above is coming with you.</p></section>`; }

/* where round 7 shows up */
AFTER_RENDER.push(function r7Panels(){ const st=S.st; if(!st || S.view!=='story') return; const m=document.querySelector('main'); if(!m) return; const t=m.querySelector('.sh-tabs');
  if(S.storyTab==='people' && !m.querySelector('.r7-hist')){ const h=historyHTML(st); if(h) m.insertAdjacentHTML('beforeend',h); }
  if((S.storyTab||'chapter')==='chapter' && !m.querySelector('.r7-sofar')){ const h=soFarHTML(st); if(h){ if(t) t.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('afterbegin',h); } } });

document.head.insertAdjacentHTML('beforeend', `<style>
section.license.r7-gold{border:2px solid #d4af37 !important;box-shadow:0 0 0 3px rgba(212,175,55,.25), inset 0 0 40px rgba(212,175,55,.12)}
section.license.r7-gold::after{content:"EXPERT";position:absolute;top:10px;right:12px;font:800 11px/1 ui-monospace,monospace;letter-spacing:.12em;color:#b8901c}
section.license{position:relative}
html.r7-liv .sil{color:var(--livery) !important}
html.r7-liv section.license{border-top-color:var(--livery) !important}
</style>`);
