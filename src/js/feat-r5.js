/* =====================================================================
   ROUND 5 (0.90)
   1 backstory moments · 2 flight school · 3 Halcón's entrance · 4 storm landings · 5 island perks
   6 network run types · 7 airline career after the story · 8 cash chart · 9 moods in scenes
   10 checkride debrief · 11 jobs that change · 12 Mari's lessons · 13 export from Careers
   14 compact board · 15 milestone cards · 16 Coral Wing group chat · 17 photo mode
   18 achievement rewards · 19 name your plane · 20 network guide
   ===================================================================== */
function r5(){ const w=twW(); w.r5=w.r5||{}; const R=w.r5; R.names=R.names||{}; R.lessons=R.lessons||{}; R.ms=R.ms||{}; R.group=R.group||[]; R.gseen=R.gseen||{}; R.cash=R.cash||[]; return R; }

/* ---- 1. your backstory comes back in Acts 2 and 4 ---- */
const BACK_ECHO = {
  CR5:{ bush:`The Vision Jet's glass cockpit is a long way from the Rupununi strips. You catch yourself looking for cattle on the runway.`, airline:`Castillo knows about Miami. He brings it up once, gently: "Airlines throw away good pilots. I don't."`, local:`Your aunt in Philipsburg has heard you fly "for a rich man now". She asks you to bring mangoes next time.`, school:`Your flight instructor back home would love this jet. You decide not to send him a photo.` },
  CR14:{ bush:`Hartwell asks where you learned to fly. When you say Guyana, he laughs. "Then you know how to keep your mouth shut."`, airline:`Your old airline flies the same 737. Somewhere a captain who signed your dismissal is on this frequency.`, local:`Below you, the island you grew up on. Your mother thinks you fly freight. You do.`, school:`Not long ago you couldn't afford the fuel for a Cessna. Now you're carrying fifteen tons of somebody else's money.` },
};
(function(){ const o=echoFor; echoFor=function(st,id){ const e=o(st,id); const b=BACK_ECHO[id]&&BACK_ECHO[id][st.backstory||'school']; return b ? (e?e+' '+b:b) : e; }; })();

/* ---- 2. a flight school you own: weekly income ---- */
INVEST.splice(3,0,{k:'school', n:'Coral Wing Flight School', cost:120000, d:'Trains new pilots on your old Cessna. Pays about $3,000 a week, more as your reputation grows.'});
DAY_HOOKS.push(function schoolPay(st){ if(!invOwned('school') || st.day%7!==0) return; const amt=Math.round((2500+(st.reputation||0)*12)/50)*50; txn(st,amt,'Business','Flight school: weekly income'); try{ phonePush({from:'bank', text:`Island Credit Union: deposit from Coral Wing Flight School, ${money(amt)}.`}); }catch(_){} });

/* ---- 3. Halcón walks onto the ramp at the start of Act 2 ---- */
AFTER_RESULT.push(function halconIntro(st, job, f, res){ if(job.story!=='CR5' || res.crash || r5().halIntro) return; r5().halIntro=1;
  const halShots=[{card:true,kicker:'A new rival',title:'Halcón',sub:'<p>Every fast pilot has a faster one waiting.</p>'},
    [`Ramp · ${placeName(job.to)}`, null, `A pilot in mirrored sunglasses is leaning on your wingtip. He's younger than you, and he's already looked inside your cockpit.`],
    [`Ramp · ${placeName(job.to)}`, null, `"They call me Halcón. The falcon." He taps the ${job.ac==='CJ4'?'Citation':'Vision Jet'}'s nose. "Nice toy. I fly for people who pay better than Castillo. When they want your routes, I'll take them."`],
    [`Ramp · ${placeName(job.to)}`, null, `He walks off before you can answer. His jet is gone before you finish the shutdown checklist.`]];
  /* he steps in right after the landing scene, inside the chapter's own aftermath; if that never plays, he shows up on his own once it's over */
  S._halQ=halShots; afterAftermath(job, res, ()=>{ if(!S._halQ) return; const sh=S._halQ; S._halQ=null; try{ cutscene({col:'#2f6fa8', art:(typeof dayRampArt==='function'?dayRampArt(job.ac||'SF50'):''), shots:sh, onEnd:()=>{} }); }catch(_){} }); });

/* ---- 4. storms: landing in one is worth something ---- */
AFTER_RESULT.push(function stormLanding(st, job, f, res){ if(!job.storm || res.crash) return; const o=st.last&&st.last.out; if(!o) return;
  if(typeof o.score==='number') o.score=Math.min(100,o.score+4);
  if(res.grade==='A'||res.grade==='B'){ const b=Math.round(Math.max(150,(o.pay||0)*0.1)/10)*10; txn(st,b,'Gifts & windfalls','Storm landing bonus'); o.pay+=b; o.notes.push(`A clean landing in a storm. ${job.network?'The buyer adds':(job.lesson||job.arch==='checkout')?'Coral Wing adds':job.company?'Your company books':'The client adds'} ${money(b)}. (Scoring is a little more forgiving on storm days.)`); }
  else o.notes.push(`Storm landings are hard. Scoring was a little more forgiving today.`); });

/* ---- 5. island reputation unlocks perks ---- */
const ISL_PERKS=[[15,'Local favorite: work here pays more the better they know you (up to +10%)'],[30,'Friends on the ramp: customs here is easier on you']];
function islPerks(isl){ const r=islRep(isl); return ISL_PERKS.filter(p=>r>=p[0]).map(p=>p[1]); }
GEN_JOB_STEPS.push(function islPerkPay(st, L){ if(!L) return L; const isl=islOf(st.loc); if(islRep(isl)<15) return L; const m=islRep(isl)>=30?1.10:1.05; for(const j of L){ if(!j.network && j.kind!=='story' && !j.islPerk){ j.islPerk=1; j.pay=Math.round(j.pay*m/10)*10; } } return L; });   /* "up to +10%", as the perk says: 5% once they know you, 10% once they're friends */
(function(){ const o=customsOdds; customsOdds=function(st, ap){ const p=o(st,ap); return p>0 && islRep(islOf(ap))>=30 ? Math.max(0.1, p-0.1) : p; }; })();

/* ---- 6. network runs come in different kinds ---- */
const NET_KINDS=[
  {k:'rush', chip:'Rush: +25%, more Heat', mul:1.25, para:`The buyer is in a hurry. Fly it fast and don't dawdle on the ground: rush loads get noticed.`},
  {k:'boat', chip:'Meet a boat', mul:1.15, para:`A fishing boat will meet your plane at the dock end of the ramp. Park near the water and keep the engine warm.`},
  {k:'quiet', chip:'Quiet run: −Heat', mul:0.9, para:`Small and boring on purpose: less money, but nobody looks twice at a run like this.`},
];
GEN_JOB_STEPS.push(function netKinds(st, L){ if(!L) return L; for(const j of L){ if(!j.network || j.netKind || j.drop) continue; const h=hashStr(j.id||j.title)%5; if(h>2) { j.netKind='plain'; continue; } const k=NET_KINDS[h]; j.netKind=k.k; j.pay=Math.round(j.pay*k.mul/10)*10; j.paras=(j.paras||[]).concat([k.para]); } return L; });
AFTER_RESULT.push(function netKindHeat(st, job){ if(!job.network) return; const c=crime(st); if(job.netKind==='rush') crBump(c,'heat',3); if(job.netKind==='quiet') crBump(c,'heat',-3); });

/* ---- 7. after the story: a clean airline career ---- */
const CW_LADDER=[[0,'Starting over'],[10,'A regular again'],[30,'A known name'],[60,'Island legend'],[100,'The pilot everyone asks for']];
function storyDone(st){ return mainChapters().every(m=>st.story.done[m.id]); }
const CW_KING=['A front, for now','A respectable operator','A known name','Island legend','The pilot everyone asks for'];
function ladderLabel(st,r){ const i=CW_LADDER.indexOf(r); return (crime(st).ending==='kingpin' && i>=0) ? CW_KING[i] : r[1]; }
function ladderRank(n){ let r=CW_LADDER[0]; for(const x of CW_LADDER) if(n>=x[0]) r=x; return r; }
AFTER_RESULT.push(function ladderStep(st, job, f, res){ if(!storyDone(st) || job.network || job.kind==='story' || job.kind==='check' || job.practice || res.crash) return;   /* practice landings and checkrides aren't clean jobs */ const R=r5(); const before=ladderRank(R.post||0); R.post=(R.post||0)+1; const now=ladderRank(R.post);
  if(now!==before){ const o=st.last&&st.last.out; if(o) o.notes.push(`Your clean reputation: ${ladderLabel(st,now)}. Clean jobs now pay ${CW_LADDER.indexOf(now)*10}% more.`); addJournal(st,`Clean reputation: ${ladderLabel(st,now)}`,crime(st).ending==='kingpin'?`The legitimate side of the business.`:`Built the honest way, after the story.`,[],'milestone'); } });
GEN_JOB_STEPS.push(function ladderPay(st, L){ if(!L || !storyDone(st)) return L; const i=CW_LADDER.indexOf(ladderRank(r5().post||0)); if(!i) return L; for(const j of L){ if(!j.network && j.kind!=='story' && !j.ladder){ j.ladder=1; j.pay=Math.round(j.pay*(1+i*0.1)/10)*10; } } return L; });
function ladderHTML(st){ if(!storyDone(st)) return ''; const n=r5().post||0, r=ladderRank(n), nx=CW_LADDER[CW_LADDER.indexOf(r)+1];
  return `<section class="panel r5-ladder"><p class="label">After the story</p><h3>Clean reputation · ${esc(ladderLabel(st,r))}</h3><p class="small muted">${n} clean flight${n===1?'':'s'} since the ending.${nx?` ${nx[0]-n} more to ${esc(ladderLabel(st,nx))}.`:' The top of the ladder.'} Each step adds 10% to clean pay.</p></section>`; }

/* ---- 8. cash over the last 30 days ---- */
DAY_HOOKS.push(function cashHist(st){ const R=r5(); R.cash.push([st.day, Math.round(st.cash)]); if(R.cash.length>30) R.cash.splice(0,R.cash.length-30); });
function cashChartHTML(st){ const P=r5().cash.concat([[st.day,Math.round(st.cash)]]).filter((p,i,a)=>!a[i+1]||a[i+1][0]!==p[0]); if(P.length<3) return '';
  const W=600,H=120, xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(0,...ys), y1=Math.max(...ys)||1;
  const X=x=>(x1===x0?0:(x-x0)/(x1-x0))*(W-8)+4, Y=y=>H-6-((y-y0)/(y1-y0||1))*(H-14);
  const d=P.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' '); const up=ys.at(-1)>=ys[0];
  return `<section class="panel r5-cash"><div class="section-title"><h2>Cash, last ${P.length} days</h2><span class="small ${up?'':'muted'}">${up?'▲':'▼'} ${money(Math.abs(ys.at(-1)-ys[0]))}</span></div><svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Cash went from ${money(ys[0])} to ${money(ys.at(-1))}"><path d="${d}" fill="none" stroke="var(--accent,#c8962a)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(P.at(-1)[0])}" cy="${Y(P.at(-1)[1])}" r="4" fill="var(--accent,#c8962a)"/></svg><div class="row between tiny muted"><span>Day ${x0}</span><span>${money(ys.at(-1))} today</span></div></section>`; }

/* ---- 9. faces in scenes react to what's said ---- */
function moodOf(t){ t=String(t||''); if(/scream|wheez|shak|afraid|scared|please|pale|sweat|panic|blood/i.test(t)) return 'worry'; if(/laugh|grin|smil|wink|proud|cheer/i.test(t)) return 'happy'; if(/gun|kill|lie|traitor|sold you|loose ends|waste/i.test(t)) return 'hard'; return ''; }
const _moodObs=new MutationObserver(()=>{ document.querySelectorAll('.cut').forEach(c=>{ const txt=(c.querySelector('.cut-text,.cut-line,p')||{}).textContent||''; const m=moodOf(txt); if(c.dataset.mood!==m) c.dataset.mood=m; }); });
try{ _moodObs.observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(_){}

/* ---- 10. a failed checkride comes with the examiner's debrief ---- */
AFTER_RESULT.push(function checkDebrief(st, job, f, res){ if(job.kind!=='check' || !job.rating) return; if(st.ratings[job.rating]) return; const o=st.last&&st.last.out; if(!o) return; const R=RATINGS[job.rating]||{}; const ex=(CAST[R.examiner]||{}).n||'The examiner';
  const why=[]; const missed=(job.tasks||[]).filter(t=>!((f&&f.tasks)||[]).includes(t)); if(missed.length) why.push(`you skipped ${missed.length===1?'one of the tasks':missed.length+' tasks'} (${missed.slice(0,2).map(t=>(typeof TASKS!=='undefined'&&TASKS[t]&&TASKS[t].n)||t).join(', ')})`);
  if(f&&f.landing==='hard') why.push(`the landing was hard${f.simFpm?` (${Math.round(f.simFpm)} fpm)`:''}: aim for under 300`); if(res.crash) why.push(`the airplane didn't survive it`); if(!why.length) why.push(`the score came in at ${Math.round(res.score||0)}: you need 70`);
  o.notes.unshift(`${ex}'s debrief: "Not today. ${why.join('; ').replace(/^./,c=>c.toUpperCase())}. Fix that and come back. Half price next time."`); });

/* ---- 11. clients change their minds ---- */
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="accept"]')) return; setTimeout(()=>{ const st=S.st, a=st&&st.active; if(!a || a.started || a.r5chg || a.job.kind!=='gen' || a.job.network) return; a.r5chg=1; const r=Math.random(), j=a.job;
  const PLUS1=['dive','wedding','festival','sunset','missed_ship','kite','band','cricket','school','rig','vip_ceo','film','sail','mainland']; const NOCANCEL=j.urgent || j.lesson || j.special || j.followup || ['checkout','starling','ferry','aog','medical','medevac_jet','relief','relief_heavy','bush','mail','airline','crewswap'].includes(j.arch);
  if(r<0.08 && j.pax && PLUS1.includes(j.arch) && AC[j.ac] && j.pax<AC[j.ac].pax && plan(Object.assign({},j,{pax:j.pax+1})).over<=0){ j.pax+=1; j.pay=Math.round(j.pay*1.12/10)*10; save(); render(); phonePush({from:'contact', fromName:j.client||'Your client', text:`One more passenger is coming. Sorry for the short notice. We'll pay for the seat: the job now pays ${money(j.pay)}.`}); }
  else if(r<0.12 && !NOCANCEL){ const fee=Math.round(j.pay*0.3/10)*10; st.active=null; txn(st,fee,'Charter','Cancellation fee'); save(); render(); phonePush({from:'contact', fromName:j.client||'Your client', text:`So sorry, we have to cancel. Keep ${money(fee)} for your trouble.`}); toast(`The client cancelled. You keep a ${money(fee)} fee.`); } }, 700); });

/* ---- 12. Mari's lessons: one night flight and one low-cloud flight, early on ---- */
const MARI_LESSONS={ night:{t:`Mari's lesson: night circuits`, p:[`"You flew nights in flight school. Island nights are different: no horizon over the water," Mari says. "So we fly in it." Three circuits after sunset, full stop landings.`,`Tips: turn the panel lights down so your eyes adapt. Use the runway lights to judge your height on final, not the black water around them. Fly the numbers: same speed, same power, every circuit.`], dep:19*60+30},
  cloud:{t:`Mari's lesson: under the cloud`, p:[`Low cloud over the island today. "Not dangerous if you respect it," says Mari. "Stay under it, stay slow, stay close to the coast."`,`Tips: set a hard floor of 800 ft and don't go below it. If the cloud comes down to meet you, turn back early, not late. A 180-degree turn is never wrong.`], dep:null} };
GEN_JOB_STEPS.push(function lessons(st, L){ if(!L || !st.story.done.CW1 || st.story.done.CR5) return L; const R=r5(); for(const k of ['night','cloud']){ if(R.lessons[k]) continue; const arch=ARCH.find(a=>a.local && (typeof archOk!=='function'||archOk(st,a))); if(!arch) break; const j=makeJob(st, arch, false); if(!j) continue;
    j.lesson=k; if(j.bonus && j.bonus.k==='comfort') j.bonus={k:'butter', amt:j.bonus.amt, text:`Grease it: touch down under 150 fpm`, auto:'fpm'}; j.pax=1; j.manifest=null; j.cat='pax'; j.vip=false; j.title=MARI_LESSONS[k].t; j.client='Mari'; j.paras=MARI_LESSONS[k].p; j.pay=Math.round(j.pay*1.2/10)*10; if(MARI_LESSONS[k].dep) j.dep=MARI_LESSONS[k].dep; if(k==='cloud' && j.wx){ j.wx.ifr=false; j.wx.ceil=900; } L.unshift(j); break; } return L; });
AFTER_RESULT.push(function lessonDone(st, job, f, res){ if(!job.lesson || res.crash) return; r5().lessons[job.lesson]=st.day; if(st.rep) st.rep.mari=Math.min(100,(st.rep.mari||0)+3); const o=st.last&&st.last.out; if(o) o.notes.push(job.lesson==='night'?`Mari: "See? The dark is just the day with the lights off."`:`Mari: "You turned back once. Good. That's the whole lesson."`); });

/* ---- 14. a compact jobs board for small screens ---- */
function boardCompact(){ const st=S.st; const v=st&&st.ui&&st.ui.compact; return v==null ? window.innerWidth<560 : !!v; }
AFTER_RENDER.push(function compactBoard(){ if(S.view!=='board') return; const m=document.querySelector('main.board2'); if(!m) return; m.classList.toggle('b2-compact', boardCompact()); const h=m.querySelector('.b2-head'); if(h && !h.querySelector('[data-act="b2-compact"]')) h.insertAdjacentHTML('beforeend', `<button class="btn sm ghost" data-act="b2-compact" aria-pressed="${boardCompact()}">${boardCompact()?'Full view':'Compact view'}</button>`); });
document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="b2-compact"]')||!S.st) return; S.st.ui=S.st.ui||{}; S.st.ui.compact=!boardCompact(); save(); render(); });

/* ---- 15. milestone cards ---- */
const MILESTONES=[ ['h10',st=>st.minutes>=600,'10 hours here','Ten hours in the islands. The trade winds are starting to feel familiar.'], ['h50',st=>st.minutes>=3000,'50 hours here','Fifty hours in the islands. The ramp crews wave you through now.'], ['h100',st=>st.minutes>=6000,'100 hours here','A hundred hours in the islands. Most pilots never get here.'], ['h250',st=>st.minutes>=15000,'250 hours here','Two hundred and fifty hours in the islands, as many as your whole logbook had when you arrived. The trade winds feel like home.'],
  ['jet',(st,j)=>AC[j.ac]&&AC[j.ac].cls==='jet','Your first jet','Faster than anything you\'ve flown. Your hands only shook a little.'], ['liner',(st,j)=>AC[j.ac]&&AC[j.ac].cls==='airliner','Your first airliner','Seventy tons of airplane, and it goes where you point it. Nobody back home will believe it.'], ['jumbo',(st,j)=>j.ac==='B748','The 747','Four engines. The Queen of the Skies, and you\'re flying her.'] ];
AFTER_RESULT.push(function milestones(st, job, f, res){ if(res.crash) return; const R=r5(); const hit=MILESTONES.find(m=>!R.ms[m[0]] && m[1](st,job)); MILESTONES.forEach(m=>{ if(!R.ms[m[0]] && m[1](st,job)) R.ms[m[0]]=st.day; }); if(!hit) return; const txt=(hit[0]==='h250' && st.backstory==='bush') ? 'Two hundred and fifty hours in the islands. After the Rupununi, the trade winds feel like home.' : hit[3];
  addJournal(st,`Milestone: ${hit[2]}`,txt,[],'milestone'); setTimeout(()=>{ try{ if(!document.querySelector('.cut')) cutscene({col:'#c8962a', shots:[{card:true,kicker:'Milestone',title:hit[2],sub:`<p>${esc(txt)}</p>`,auto:3200}], onEnd:()=>{} }); }catch(_){} }, 2500); });

/* ---- 16. the Coral Wing group chat ---- */
const GROUP=[
  {id:'g1', need:'CW1', not:'CR3', L:[['dez','who parked the cessna crooked'],['mari','You did, Dez.'],['dez','slander']]},
  {id:'g2', need:'CR2', not:'CR4', L:[['mari','Fuel delivery Thursday. Someone has to be awake at 6.'],['dez','not it'],['mari','@you then. Sorry.']]},
  {id:'g3', need:'CR3', not:'CR5', L:[['dez','customs guy today was sweating more than me'],['mari','Why was anyone sweating?'],['dez','its hot mari. caribbean']]},
  {id:'g4', need:'CR5', not:'CR8', L:[['mari','Saw a Vision Jet on the ramp at Juliana. Very shiny.'],['dez','👀'],['mari','Whose is it?']]},
  {id:'g5', need:'CR8', not:'CR11', L:[['tico','is this the pilot chat?? can I be in the pilot chat'],['dez','no'],['mari','Welcome, Tico.']]},
  {id:'g6', need:'CR9', not:'CR11', L:[['tico','landed the sim at Saba 3 times today'],['dez','sim doesnt count'],['tico','it counts to ME']]},
  {id:'g7', need:'CR10', not:'CR11', L:[['mari','Hangar three is locked. Who has the key?'],['dez','dont worry about hangar three'],['mari','I worry about everything, Dez.']]},
  {id:'g8', need:'CR12', not:'CR14', gate:f=>f.dezFree, L:[['dez','im out. dont make it weird'],['mari',"We're making it weird. Dinner Friday."],['dez','fine. 🙏']]},
  {id:'g8b', need:'CR12', not:'CR14', gate:f=>f.dezJail, L:[['mari','Visiting day at Pointe Blanche is Thursday.'],['mari',"I'll take him the newspaper. He asked about you."],['mari',"He didn't say anything else."]]},
  {id:'g9', need:'CR13', not:'CR16', gate:f=>(f.mari||f.mariBooks)&&!f.dezJail, L:[['mari',"I'm not leaving this chat. Just so everyone knows."],['dez',"good"],['mari','Somebody has to keep you all honest. Ish.']]},
  {id:'g9c', need:'CR13', not:'CR16', gate:f=>(f.mari||f.mariBooks)&&f.dezJail, L:[['mari',"It's just us in here now."],['mari','I kept his name in the chat. I know.'],['mari','Fly safe tonight.']]},
  {id:'g9b', need:'CR13', not:'CR16', gate:f=>!(f.mari||f.mariBooks)&&!f.dezJail, L:[['dez','mari left the chat'],['dez','just you and me rookie'],['dez','this is sad. im adding the coffee machine']]},
  {id:'g10b', need:'CR16', not:'CR17', gate:f=>(f.mari||f.mariBooks), L:[['mari','Caribe Cargo 747 on the evening news.'],['mari','Turned it off. Turned it back on.'],['mari','Proud of you. Scared too.']]},
  {id:'g10', need:'CR16', not:'CR17', gate:f=>!f.dezJail && !(f.mari||f.mariBooks), L:[['dez','saw a 747 with caribe cargo on it. on the news'],['dez','turn off the news dez. thats what mari would say'],['dez','proud of you rookie. scared too']]},
];
const GROUP_WHO={dez:'Dez',mari:'Mari',tico:'Tico'};
DAY_HOOKS.push(function groupChat(st){ const R=r5(); const F=flagsOf(st); const g=GROUP.find(x=>!R.gseen[x.id] && st.story.done[x.need] && !st.story.done[x.not] && (!x.gate||x.gate(F))); if(!g || Math.random()<0.4) return; R.gseen[g.id]=st.day; R.group.unshift({id:g.id, day:st.day, L:g.L}); if(R.group.length>20) R.group.length=20; R.gUnread=(R.gUnread||0)+1; try{ phoneBadge(); }catch(_){} });
function groupHTML(){ const R=r5(); R.gUnread=0; if(!R.group.length) return `<p class="muted">The Coral Wing chat is quiet. Give it a day.</p>`;
  return `<ol class="ph-list r5-group">${R.group.map(m=>`<li><small class="mono muted">Day ${m.day}</small>${m.L.map(([w,t])=>`<p style="margin:4px 0"><b>${esc(GROUP_WHO[w]||w)}:</b> ${esc(t.replace('@you',(S.st.pilot&&S.st.pilot.name)||'you').replace(/Vision Jet/g, m.id==='g4'&&typeof storyAcNow==='function'&&storyAcNow('CR5')==='CJ4'?'Citation':'Vision Jet'))}</p>`).join('')}</li>`).join('')}</ol>`; }

/* ---- 17. photo mode (desktop app): a picture of your screen, MSFS and all ---- */
async function photoShot(){ const n=window.twNative; if(!n||!n.shot){ toast('Photo mode works in the desktop app.'); return; } const a=S.st&&S.st.active; const f=await n.shot(a?`${a.job.from}-${a.job.local?a.job.from:a.job.to}`:'calm-hands'); toast(f?'Photo saved in your Calm Hands photos folder.':'Couldn\'t take the photo.'); if(f) try{ twSfx&&twSfx('stamp'); }catch(_){} }
AFTER_RENDER.push(function photoBtn(){ if(S.view!=='flight' || !window.twNative || !window.twNative.shot) return; const m=document.querySelector('main'); if(!m || m.querySelector('[data-act="photo"]')) return; m.insertAdjacentHTML('beforeend', `<div class="row" style="justify-content:flex-end;margin-top:10px;gap:6px"><button class="btn sm ghost" data-act="photo">Take a photo</button><button class="btn sm ghost" data-act="photo-dir">Photos folder</button></div>`); });
document.addEventListener('click', e=>{ if(e.target.closest('[data-act="photo"]')) photoShot(); if(e.target.closest('[data-act="photo-dir"]') && window.twNative && window.twNative.openFolder) window.twNative.openFolder('photos'); });

/* ---- 18. achievements pay a small reward ---- */
(function(){ const o=checkAch; checkAch=function(st){ const fresh=o(st)||[]; if(fresh.length){ const amt=fresh.length*250; txn(st,amt,'Gifts & windfalls',`Achievement reward${fresh.length>1?'s':''}: ${fresh.map(a=>a&&a.n).filter(Boolean).join(', ')}`); } return fresh; }; })();

/* ---- 19. name the planes you own ---- */
function planeName(k){ const n=S.st&&r5().names[k]; return n ? `${n} (${AC[k].n})` : (AC[k]||{}).n||k; }
AFTER_RENDER.push(function nameBtns(){ document.querySelectorAll('.w-own [data-act="own-sell"]').forEach(b=>{ const k=b.dataset.id; if(b.parentElement.querySelector('[data-act="own-name"]')) return; b.insertAdjacentHTML('beforebegin', `<button class="btn sm ghost" data-act="own-name" data-id="${k}">${r5().names[k]?'Rename':'Name it'}</button>`); const t=b.closest('.row')&&b.closest('.row').querySelector('b'); if(t && r5().names[k]) t.textContent=planeName(k); }); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-name"]'); if(!b||!S.st) return; const k=b.dataset.id; twSheet('Name your plane', `<label class="field"><span>Name painted by the door</span><input id="r5-pname" maxlength="24" value="${esc(r5().names[k]||'')}" placeholder="Starling, Lucky Lady, Old Blue…"></label><div class="row" style="gap:8px;margin-top:12px"><button class="btn primary" data-act="own-name-ok" data-id="${k}">Save</button></div>`); setTimeout(()=>{ const i=document.getElementById('r5-pname'); if(i) i.focus(); },50); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-name-ok"]'); if(!b||!S.st) return; const v=(document.getElementById('r5-pname')||{}).value||''; const k=b.dataset.id; if(v.trim()) r5().names[k]=v.trim().slice(0,24); else delete r5().names[k]; twSheetClose(); save(); render(); });

/* ---- 20. a first-time guide to network runs ---- */
AFTER_RENDER.push(function netGuide(){ const st=S.st; if(!st || S.view!=='board' || !crime(st).on || !st.jobs.some(j=>j.network)) return; st.ui=st.ui||{}; if(st.ui.netGuide) return; st.ui.netGuide=1; save();
  const step=(n,t,d)=>`<li style="margin:0 0 12px"><b>${n}. ${t}</b><p class="small muted" style="margin:2px 0 0">${d}</p></li>`;
  twSheet('How network runs work', `<ol style="list-style:none;padding:0;margin:0">${step(1,'They pay dirty money','More than legit work, but it lands as Dirty cash. Clean it on the Money page before you spend big.')}${step(2,'They raise Heat','Every run adds Heat. Legit jobs bring it back down. High Heat means customs looks harder.')}${step(3,'Customs is about your landing','If customs comes out, a clean, calm landing (A, or B under 75 Heat) gets you waved through.')}${step(4,'Night runs and quiet runs help','Customs is thinner after dark. Quiet runs pay less but cool things down.')}</ol><button class="btn primary" onclick="twSheetClose()">Got it</button>`); });

/* where the round 5 panels show up */
AFTER_RENDER.push(function r5Panels(){ const st=S.st; if(!st) return;
  if(S.view==='money' && !document.querySelector('.r5-cash')){ const m=document.querySelector('main'); const h=cashChartHTML(st); if(m&&h){ const f=m.querySelector('section.panel'); if(f) f.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('afterbegin',h); } }
  if(S.view==='story' && !document.querySelector('.r5-ladder')){ const h=ladderHTML(st); const m=document.querySelector('main'); const ng=m&&m.querySelector('.ngp'); if(h&&ng) ng.insertAdjacentHTML('beforebegin',h); else if(h&&m) m.insertAdjacentHTML('afterbegin',h); } });   /* after the ending card, not above it */

document.head.insertAdjacentHTML('beforeend', `<style>
.cut[data-mood="worry"] .cut-who .av, .cut[data-mood="worry"] .cut-who img, .cut[data-mood="worry"] .cut-who svg{filter:saturate(.6) brightness(.9);box-shadow:0 0 0 3px rgba(120,160,220,.55)}
.cut[data-mood="happy"] .cut-who .av, .cut[data-mood="happy"] .cut-who img, .cut[data-mood="happy"] .cut-who svg{filter:saturate(1.2) brightness(1.06);box-shadow:0 0 0 3px rgba(240,190,80,.6)}
.cut[data-mood="hard"] .cut-who .av, .cut[data-mood="hard"] .cut-who img, .cut[data-mood="hard"] .cut-who svg{filter:contrast(1.15) saturate(.8);box-shadow:0 0 0 3px rgba(200,70,50,.6)}
.cut .cut-who{transition:filter .4s}
main.b2-compact .jc-line, main.b2-compact .jc-art{display:none}
main.b2-compact .jcard{padding-top:10px;padding-bottom:10px}
</style>`);

/* story: the 747 landing only puts Mari in the right seat if she's still with you */
AFTER_RESULT.push(function cr16Mari(st, job){ if(job.story!=='CR16') return; const o=st.last&&st.last.out; const f=flagsOf(st); if(!o||!o.story||f.mari||f.mariBooks) return; o.story=String(o.story).replace('Mari, in the right seat, just shakes her head and laughs.','Your first officer lets out a long, quiet whistle.'); });
/* story: Mari only texts from the office if she stayed */
(function(){ const p=PHONE_POOL.find(x=>x.id==='m4'); if(p && !p.gate) p.gate=f=>f.mari||f.mariBooks; })();
