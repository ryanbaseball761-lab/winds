/* =====================================================================
   feat-cargo.js: the load sheet
   Before an ordinary flight you decide what goes on board. Each choice pays differently and asks something of
   your flying: fish has to arrive cold, glass has to land soft, a full hold is heavy, the extra package is hot.
   The choice shows on a printed waybill, comes up in the air, at the ramp, in the result and in the logbook.
   ===================================================================== */
const LOADS={
  cargo:[
    {k:'std', t:'As booked', d:'Just what the shipper booked. No surprises.', pay:1},
    {k:'fresh', t:'Fresh fish on ice', d:'The co-op has a few cold boxes going your way. Pays 20% more, but it has to arrive within ten minutes of the plan or the buyer knocks the price down.', pay:1.2, add:160, label:'fish on ice'},
    {k:'fragile', t:'A crate of glass and electronics', d:'Pays 25% more. Land it softly: a firm landing costs you a claim, a hard one costs the whole bonus and more.', pay:1.25, add:120, label:'a fragile crate'},
    {k:'heavy', t:'Fill the hold: machine parts', d:'Every pound you can carry, for 15% more. Heavier on takeoff, slower to climb, more fuel.', pay:1.15, heavy:true, label:'machine parts'},
    {k:'mail', t:'The island mail sack', d:'A small flat fee from the post office, and the island remembers who brought the mail.', flat:60, add:40, label:'the mail sack'} ],
  pax:[
    {k:'std', t:'Standard service', d:'Water bottles and a smile.', pay:1},
    {k:'premium', t:'Champagne and island snacks', d:'Costs you $25 a passenger up front. A smooth ride earns it back in tips, and then some. A bumpy one doesn\'t.', cost:25, label:'champagne service'},
    {k:'mail', t:'A mail sack in the back', d:'A small flat fee from the post office. Nobody minds.', flat:60, add:40, label:'the mail sack'} ],
  network:[
    {k:'std', t:'Exactly what was agreed', d:'You fly what you were paid to fly.', pay:1},
    {k:'extra', t:'Take the extra package', d:'A second bag nobody wrote down. 40% more cash, 6 more Heat, and customs is more likely to look.', pay:1.4, heat:6, edge:-6, label:'the extra package'},
    {k:'light', t:'Only what you saw packed', d:'You watch every bag go in and turn away the rest. 10% less money, 3 less Heat, and customs has less to find.', pay:0.9, heat:-3, edge:4, label:'a light load'} ] };
function loadKind(job){ return job.network ? 'network' : (job.cat==='cargo' || (!job.pax && job.cargo)) ? 'cargo' : 'pax'; }
function loadEligible(job){ return job && job.kind!=='story' && job.kind!=='check' && !job.practice && !job.company && !job.airline && !job.request && !job.scen && !job.lesson && job.arch!=='checkout' && !job.lend && job.arch!=='ferry'; }   /* a ferry flight delivers the airplane itself, empty */   /* not on someone else's airplane: Vivienne's Starling flies her trips, not your side freight */
function loadOpts(job){ const A=AC[job.ac]||{}; const L=LOADS[loadKind(job)]||[];
  return L.filter(o=>{ if(o.heavy){ const free=(A.useful||0)-(job.pax||0)*200-(job.cargoBase!=null?job.cargoBase:(job.cargo||0)); return free>350; } if(o.k==='fresh' && (job.local || ['catch','chef','turtle'].includes(job.arch))) return false; if(o.k==='premium' && job.arch==='rig') return false; if(o.k==='mail' && job.arch==='medevac_jet') return false; if(o.k==='premium' && ['medevac_jet','school','medical','relief','priest'].includes(job.arch)) return false; if(o.k==='mail' && job.arch==='mail') return false; if(o.k==='scenic' && (job.urgent || job.local || (job.dep!=null && typeof isNight==='function' && isNight(job.dep)))) return false; return true; }); }
function loadOf(a){ const job=a&&a.job; if(!job||!job.load) return null; return (LOADS[loadKind(job)]||[]).find(o=>o.k===job.load)||null; }
function loadPick(k){ const a=S.st&&S.st.active; if(!a||a.started||!loadEligible(a.job)) return; const job=a.job; const o=loadOpts(job).find(x=>x.k===k); if(!o) return;
  if(job.payBase==null) job.payBase=job.pay; if(job.cargoBase==null) job.cargoBase=job.cargo||0;
  job.pay=Math.round(job.payBase*(o.pay||1)/10)*10; job.cargo=job.cargoBase+(o.add||0);
  if(o.heavy){ const A=AC[job.ac]||{}; const free=(A.useful||0)-(job.pax||0)*200-job.cargoBase; job.cargo=job.cargoBase+Math.max(0, Math.round(Math.min(free*0.6, 2500)/10)*10); }
  job.load=o.k==='std'?null:o.k; save(); S.keepScroll=true; render(); }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="load-pick"]'); if(b){ e.preventDefault(); loadPick(b.dataset.k); } });

/* the load sheet, on the flight page, before the flight starts */
AFTER_RENDER.push(function loadSheet(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||a.started||S.showResult||S.debrief||!loadEligible(a.job)) return; const m=document.querySelector('main'); if(!m||m.querySelector('.load-sheet')) return;
  const pass=m.querySelector('section.pass'); if(!pass) return; const opts=loadOpts(a.job); if(opts.length<2) return; const cur=a.job.load||'std'; const kind=loadKind(a.job);
  const head = kind==='network' ? 'What goes in the hold' : kind==='cargo' ? 'Load sheet' : 'Cabin service';
  const sub = kind==='network' ? ((S.st.story.done||{}).CRB ? 'Your people are loading. You decide what you sign for.' : 'Castillo\'s people are loading. You decide what you sign for.') : kind==='cargo' ? 'The shipper has room for more. What do you take?' : 'Your passengers, your call.';
  pass.insertAdjacentHTML('afterend', `<section class="panel load-sheet" aria-label="${esc(head)}"><div class="row between" style="gap:10px;flex-wrap:wrap"><div><p class="label">${esc(head)}</p><p class="small muted" style="margin:2px 0 0">${esc(sub)}</p></div><span class="mono small">Pay ${money(a.job.pay)}</span></div>
    <div class="ls-grid">${opts.map(o=>`<button class="ls-opt${o.k===cur?' on':''}" data-act="load-pick" data-k="${o.k}" aria-pressed="${o.k===cur}"><b>${esc(o.t)}</b><span>${esc(o.d)}</span>${o.pay&&o.pay!==1?`<em>${o.pay>1?'+':''}${Math.round((o.pay-1)*100)}%</em>`:o.flat?`<em>+${money(o.flat)}</em>`:o.cost?`<em>−${money(o.cost*(a.job.pax||1))}</em>`:''}</button>`).join('')}</div></section>`); });

/* the printed waybill */
AFTER_RENDER.push(function waybill(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||a.started||S.showResult||S.debrief||!loadEligible(a.job)) return; const m=document.querySelector('main'); if(!m||m.querySelector('.waybill')) return; const ls=m.querySelector('.load-sheet'); if(!ls) return;
  const j=a.job, o=loadOf(a), to=j.local?j.from:j.to; const net=!!j.network; const no=('000000'+(hashStr(j.id)%1000000)).slice(-6);
  const contents=[net?'unmarked bags':j.cargoLabel||(j.pax?`${j.pax} passenger${j.pax>1?'s':''} and bags`:j.label||'general freight')].concat(o&&o.label?[o.label]:[]);
  ls.insertAdjacentHTML('beforeend', `<div class="waybill${net?' wb-net':''}" aria-label="Waybill"><div class="wb-top"><span>${net?'NO PAPERWORK':'AIR WAYBILL'}</span><span class="mono">${net?'— — —':'CW '+no}</span></div>
    <div class="wb-row"><span>From</span><b class="mono">${esc(j.from)}</b><span>To</span><b class="mono">${esc(to)}</b></div>
    <div class="wb-row"><span>Contents</span><b>${contents.map(esc).join(' + ')}</b></div>
    <div class="wb-row"><span>Weight</span><b class="mono">${(()=>{ try{ return Math.max(0,plan(j).payload-170); }catch(_){ return Math.round(j.cargo||0); } })().toLocaleString()} lb</b><span>Souls</span><b class="mono">${(j.pax||0)+1}</b></div>
    <div class="wb-sign"><span>${net?'Nobody signs for this.':'Signed for by the pilot in command'}</span><i>${net?'':esc((st.pilot&&st.pilot.name)||'')}</i></div></div>`); });

/* in the air: the load makes itself known */
const LOAD_AIR={
  fresh:[['self','The cabin smells faintly of ice and sea. Somewhere a restaurant is waiting on this.'],['self','You glance at the clock. Fish don\'t wait.']],
  fragile:[['self','Every bump, you hear the crate creak behind you. You fly a little gentler without meaning to.']],
  heavy:[['self','She climbs like she\'s carrying the whole island. The trim wheel is nearly at the stop.']],
  mail:[['self','The mail sack has slid against your seat. Birthday cards, bills and a parcel marked FRAGILE in a child\'s handwriting.']],
  premium:[['self','Laughter from the back, and the pop of a cork. Somebody is having the best day of their trip.']],
  extra:[['self','The extra bag is behind your seat. You can feel it there, like someone reading over your shoulder.']],
  light:[['self','Light load, clean conscience. Almost.']] };
SIM_TICK.push(function loadMoment(){ const st=S.st, a=st&&st.active; if(!a||!a.started||a.loadSaid||!a.job.load||S.simState!=='live') return; if(document.querySelector('.beat, .cut')) return; if(typeof BEAT!=='undefined' && Date.now()-BEAT.last<45000) return;
  const rec=S.sim&&S.sim.recorder; if(!rec||!rec.takeoff||(Date.now()-rec.takeoff.t)<90000) return; const ph=typeof beatPhase==='function'?beatPhase(a):null; if(ph && ph.descent) { a.loadSaid=1; return; }
  const L=LOAD_AIR[a.job.load]; a.loadSaid=1; if(!L) return; const m=L[hashStr(a.job.id)%L.length]; try{ if(typeof BEAT!=='undefined') BEAT.last=Date.now(); showBeat(a,{at:'cruise', who:m[0], text:m[1]}, 96); }catch(_){} save(); });

/* customs: the extra package makes a search more likely, a light load less */
(function(){ if(typeof nightEdge!=='function') return; const o=nightEdge; nightEdge=function(job){ let e=o(job); const L=job&&job.network&&job.load&&(LOADS.network.find(x=>x.k===job.load)||{}); if(L&&L.edge) e+=L.edge; return e; }; })();

/* at the ramp: what the load means once you're down */
AFTER_RESULT.push(function loadResult(st, job, f, res){ if(!job.load) return; let o=null; try{ o=loadOpts(job).find(x=>x.k===job.load); }catch(_){} o=o||(LOADS[loadKind(job)]||[]).find(x=>x.k===job.load); if(!o) return; const out=st.last&&st.last.out; const N=out&&out.notes; const say=t=>{ if(N) N.splice(Math.min(1,N.length),0,t); };   /* near the top: claims and tips matter more than routine notes */
  if(st.log&&st.log[0]) st.log[0].load=o.label||o.t;
  if(res.crash){ return; }
  const land=f&&f.landing; const pay=job.pay||0, base=job.payBase||pay;
  if(o.k==='fresh'){ const est=job.est||((typeof plan==='function')?(plan(job).est||0):0); const late=est && res.block && res.block>est+10; if(late){ const cut=Math.round(base*0.15/10)*10; txn(st,-cut,'Claims','Fish arrived warm'); say(`The fish arrived ${plu(res.block-est,'minute')} late and warm. The buyer knocked ${money(cut)} off.`); } else say('The fish arrived cold and on time. The chef was waiting at the fence with a cooler.'); }
  if(o.k==='fragile'){ if(land==='hard'){ const cut=Math.round((pay-base)+base*0.2); txn(st,-cut,'Claims','Damaged crate'); say(`Hard landing: two screens in the crate cracked. The claim costs you ${money(cut)}.`); } else if(land==='firm'){ const cut=Math.round(base*0.08/10)*10; txn(st,-cut,'Claims','Crate claim'); say(`A firm landing and one cracked glass panel. The claim is ${money(cut)}.`); } else say('Not a scratch on the crate. The shipper asks for you by name next time.'); }
  if(o.k==='heavy') say(`You hauled ${Math.round((job.cargo||0)-(job.cargoBase||0)).toLocaleString()} lb of extra machine parts.`);
  if(o.k==='mail' && !job.local && ((f&&f.landedAt)||job.to)!==job.to){ say('The mail sack never reached its island, so the post office pays nothing for it.'); }
  else if(o.k==='mail'){ txn(st,o.flat,'Flight pay','Island mail'); if(out){ out.pay=(out.pay||0)+o.flat; if(out.base!=null) out.base+=o.flat; } say(`The post office paid ${money(o.flat)} for the mail sack.`); try{ islBump(islOf(job.local?job.from:job.to), 1); }catch(_){} }
  if(o.k==='premium'){ const n=job.pax||1, cost=o.cost*n; txn(st,-cost,'Catering','Champagne service'); const smooth=f && f.smooth!==false && land!=='hard' && land!=='firm'; if(smooth){ const tip=Math.round(cost*1.9/5)*5; txn(st,tip,'Tips & bonuses','Champagne service tips'); say(`Champagne service cost ${money(cost)}. A smooth ride brought back ${money(tip)} in tips.`); } else say(`Champagne service cost ${money(cost)}. After that landing, nobody was in a tipping mood.`); }
  if(o.heat){ const c=crime(st); crBump(c,'heat',o.heat); say(o.heat>0?`The extra package: Heat +${o.heat}.`:`A light load: Heat ${o.heat}.`); }
  /* the person at the other end texts you */
  const to=job.local?job.from:job.to, place=placeName(to); const T={
    fresh:(()=>{ const e=job.est||((typeof plan==='function')?(plan(job).est||0):0); return e && res.block && res.block>e+10; })()?`Fish came in warm. I'll still serve it, but I won't tell anyone it's from you. – the chef in ${place}`:`Fish was perfect. Tonight's special is on you. Same time next week? – the chef in ${place}`,
    fragile:land==='hard'?`Two screens cracked. My insurance man says hello. – the shipper`:land==='firm'?`One glass panel cracked. I've seen worse. – the shipper`:`Not a scratch. You're the first pilot who didn't break something. – the shipper`,
    mail:`The post office in ${place} says thank you. A little girl got her birthday card on her birthday.`,
    premium:(f && f.smooth!==false && land!=='hard' && land!=='firm')?`Thank you for the champagne flight! Best part of our trip. Five stars, if pilots get stars.`:`Thanks for the champagne. Most of it even stayed in the glasses.`,
    extra:`The extra bag arrived. Someone noticed you didn't ask. That's good. – no name`,
    heavy:`Parts arrived. The generator's running again in ${place}. Lights are on because of you.` }[o.k];
  const lt=(f&&f.landedAt)||job.to; if(T && (job.local || lt===job.to)) setTimeout(()=>{ try{ phonePush({from:'contact', fromName:o.k==='extra'?'Unknown number':o.k==='mail'?'Post office':o.k==='premium'?'Your passengers':o.k==='fresh'?'The chef':'The shipper', text:T}); }catch(_){} }, 6000);
  save(); });

document.head.insertAdjacentHTML('beforeend', `<style id="cargo">
main .load-sheet .ls-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:12px}
main .ls-opt{display:flex;flex-direction:column;gap:4px;text-align:left;padding:12px 14px;border:1px solid rgba(255,255,255,.10);border-radius:6px;background:rgba(255,255,255,.02);color:inherit;font:inherit;cursor:pointer;position:relative}
main .ls-opt span{font-size:13px;color:#a9a294;line-height:1.45}
main .ls-opt em{position:absolute;top:10px;right:12px;font-style:normal;font-family:var(--f-mono,monospace);font-size:12px;color:var(--amb,#e0a43a)}
main .ls-opt b{padding-right:54px}
main .ls-opt:hover{border-color:rgba(255,255,255,.22)}
main .ls-opt.on{border-color:var(--amb,#e0a43a);background:rgba(224,164,58,.07)}
main .waybill{margin-top:14px;padding:12px 14px;background:#efe8d6;color:#2a2620;border-radius:3px;font-size:13px;box-shadow:0 2px 0 rgba(0,0,0,.25);max-width:520px;transform:rotate(-.4deg)}
main .waybill.wb-net{background:#d9d3c4;filter:saturate(.7)}
main .waybill .wb-top{display:flex;justify-content:space-between;font-family:var(--f-mono,monospace);font-size:11px;letter-spacing:.12em;border-bottom:1px dashed #8d8572;padding-bottom:6px;margin-bottom:6px}
main .waybill .wb-row{display:grid;grid-template-columns:80px 1fr 60px 1fr;gap:4px 8px;padding:3px 0}
main .waybill .wb-row span{color:#6f685a;font-size:11px;text-transform:uppercase;letter-spacing:.06em;align-self:center}
main .waybill .wb-row:nth-child(3) b{grid-column:2 / 5}
main .waybill .wb-sign{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px dashed #8d8572;margin-top:6px;padding-top:6px;font-size:11px;color:#6f685a}
main .waybill .wb-sign i{font-family:'Segoe Script','Brush Script MT',cursive;font-size:17px;color:#1d3d7a}
@media (max-width:520px){ main .waybill .wb-row{grid-template-columns:70px 1fr} main .waybill .wb-row:nth-child(3) b{grid-column:auto} }
</style>`);

/* repair: 0.99.19's mail sack wrote island reputation in the wrong shape */
setTimeout(function islFix(){ try{ if(!S.st) return; const w=twW(); let n=0; for(const k in w.isl){ const v=w.isl[k]; if(v && typeof v==='object'){ w.isl[k]=clamp(Number(v.rep)||0,-50,50); n++; } } if(n) save(); }catch(_){} }, 800);
