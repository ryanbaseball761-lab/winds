/* =====================================================================
   feat-life.js: the islands keep living around you
   1. The Island Gazette: a headline on the Jobs page each day, following the story and your choices
   2. "Last time": come back after a few hours and the game reminds you where you are
   3. Regulars: deliver the same kind of load well three times and that shipper asks for you, and pays a bit more
   4. Scenic detour for passenger charters
   5. Old choices come back: the boy from Tortola, Medina's money
   6. A dispatcher line before ordinary flights, an arrival moment after them
   7. Mari notices when you take the extra package
   ===================================================================== */

/* ---------- 1. The Island Gazette ---------- */
const GAZETTE={
  CW1:f=>['Coral Wing Air behind on fuel bills, sources say','The family airline has flown the Juliana mail run for twelve years.'],
  CR2:f=>f.skim?['Nevis yacht broker reports a "small accounting error"','He declined to say how small.']:['Nevis yacht broker buys his second boat this month','"Business is good," he told the Gazette.'],
  CR3:f=>['Customs: random ramp checks at Juliana to continue','"Mostly fish," an officer said.'],
  CR4:f=>['Mustique philanthropist Hartwell hosts reef gala','Guests included a Mr. M. Castillo of San Juan.'],
  CR5:f=>['Private jet traffic at Juliana up 30% this year','Airport officials call it "a sign of confidence".'],
  CR6:f=>f.boy?['Boy, 10, treated for asthma attack at Beef Island','Paramedics say the pilot who called them may have saved his life.']:f.clinic?['Pilot drives sick boy to Tortola clinic','Staff say the man left before anyone could thank him.']:['Police appeal for witnesses after van seen near Beef Island fence','No one has come forward.'],
  CR7:f=>['Tortola lawyer found dead in San Juan harbor','Philippe Arnaud, 51, leaves a wife and a daughter.'],
  CR8:f=>['Lone aircraft flies through tropical wave as Coast Guard stays grounded','Officials call it "reckless". Nobody knows who it was.'],
  CR9:f=>['DEA presence grows on St. Croix','An agency spokesperson would not comment on "ongoing matters".'],
  CR10:f=>['Montego Bay welcomes new weekly business jet service','The operator could not be reached.'],
  CRM:f=>['Medina brothers named in Venezuelan smuggling probe','Rafael Medina says he exports "fruit, mostly".'],
  CR11:f=>f.ticoRan?['Young man seen running from Grand Cayman airport fence','Police are not looking for him.']:f.ticoHidden?['Unscheduled jet lands, refuels and leaves Grand Cayman in minutes','Nobody filed a flight plan.']:['Grand Cayman police: young man missing after late-night flight','His mother is asking for help.'],
  CR12:f=>f.dezJail?['Coral Wing mechanic gets eight years','He said nothing at his trial.']:['Coral Wing mechanic out on bail','"I don\'t forget," he told reporters, then went back to work.'],
  CR13:f=>f.mari?['Coral Wing Air\'s Vega takes on a new partner','"We\'re growing," she said, and didn\'t smile.']:f.mariBooks?['Coral Wing Air hires new head of accounts','It\'s Mari Vega. She already knew where everything was.']:['Coral Wing Air changes hands for one dollar','Former owner Marisol Vega has left the island.'],
  CR14:f=>['Hartwell Reef Trust under quiet review','The billionaire was last seen boarding a 737 at Juliana.'],
  CR15:f=>['New freight carrier Caribe Cargo launches nightly flights','Eighteen tons of flowers a night. "The Caribbean loves flowers," says the owner.'],
  CRB:f=>f.tipped?['Armed men circle empty cargo ramp at Cancún','The plane they were waiting for parked at the passenger terminal.']:['Cargo seized at gunpoint at Cancún','Police say the trucks had no plates and no lights.'],
  CR16:f=>f.tipReyes?['DEA raids Jamaican warehouse after anonymous tip','Agents seize more than seventy tons.']:['747 cargo flight lands at Montego Bay','The biggest cargo flight in the island\'s history, officials say.'],
  CRT:f=>f.medinaBurned?['DEA boats hit Medina routes across the Caribbean','"A coordinated operation," says Agent E. Reyes.']:['Mexican suppliers switch carriers, sources say','Caribe Cargo declined to comment.'],
  CR17:f=>{ const e=crime(S.st).ending; return e==='witness'?['Castillo arrested on Miami cargo ramp','A key witness is in federal protection.']:e==='kingpin'?['New name rises over Caribbean cargo','Nobody will say it on the record.']:e==='ghost'?['Pilot vanishes after Miami cargo flight','The Citation was found in Bogotá with its tanks dry.']:e==='home'?['Coral Wing Air orders a third Cessna','Owner says the airline is "back where it belongs".']:['Former cargo pilot returns to island charters','"Mostly sunsets," the pilot says.']; } };
const GAZETTE_FILLER=[['Saba ferry delayed again by swell','Passengers advised to fly.'],['Carnival committee announces this year\'s theme','Rehearsals start Monday.'],['Anguilla wins inter-island cricket by four wickets','Celebrations continue.'],['Fuel prices steady at Juliana','Pilots cautiously optimistic.'],['Turtle nesting season starts early on Nevis','Beach lights to stay off after dark.'],['Sargassum season expected to be heavy','Hotels prepare their rakes.'],['Statia dive shop finds 1700s anchor','"We\'re not moving it," says the owner.'],['St. Barth runway closes for evening resurfacing','Pilots, read the NOTAMs.']];
function gazetteToday(st){ const done=st.story.done||{}; const f=flagsOf(st); const MC=mainChapters(); let last=null; const pend=(typeof choicePending==='function')?choicePending(st):null; MC.forEach(m=>{ if(done[m.id] && !(pend && pend.id===m.id)) last=m; });
  const w=twW(); w.gz=w.gz||{}; if(last && GAZETTE[last.id] && w.gz.id!==last.id){ w.gz={id:last.id, day:st.day||0}; save(); }
  if(last && GAZETTE[last.id] && (st.day||0)-(w.gz.day||0)<=2) return GAZETTE[last.id](f);
  const c=crime(st); if(c.on && c.heat>=70) return ['Customs steps up searches across the Leewards','"We know someone is flying at night," a spokesman said.'];
  if(typeof stormOn==='function' && stormOn(st.day||0)) return ['Storm warning for the islands today','Small aircraft advised to stay on the ground. Some won\'t.'];
  const g=GAZETTE_FILLER[hashStr('gz'+(st.day||0))%GAZETTE_FILLER.length];
  if(/^Fuel prices steady/.test(g[0])){ const oil=((typeof fin==='function'?fin(st):st.fin)||{}).oil||1; if(oil>=1.1) return ['Fuel prices climb at Juliana','Operators pass the cost on.']; if(oil<=0.9) return ['Fuel prices fall at Juliana','Pilots fill the tanks while it lasts.']; }
  return g; }
AFTER_RENDER.push(function gazette(){ const st=S.st; if(S.view!=='board'||!st||!st.flights) return; const m=document.querySelector('main'); if(!m||m.querySelector('.gazette')) return; const h=m.querySelector('.b2-head'); if(!h) return; let g; try{ g=gazetteToday(st); }catch(_){ return; } if(!g) return;
  h.insertAdjacentHTML('beforebegin', `<aside class="gazette" aria-label="The Island Gazette"><span class="gz-name">The Island Gazette · Day ${st.day||1}</span><b class="gz-h">${esc(g[0])}</b><span class="gz-s">${esc(g[1]||'')}</span></aside>`); });

/* ---------- 2. "Last time" ---------- */
const LAST_SEEN=(function(){ try{ const o=JSON.parse(localStorage.getItem(KEY)||'null'); return o&&o.savedAt||0; }catch(_){ return 0; } })();
function lastTime(){ const st=S.st; if(S._ltDone||!st||!LAST_SEEN) return; if(Date.now()-LAST_SEEN<3*3600e3){ S._ltDone=1; return; } if(document.querySelector('.title-screen,.cut,.tw-sheet-bg')){ clearTimeout(S._ltT); S._ltT=setTimeout(()=>{ try{ lastTime(); }catch(_){} }, 2000); return; } S._ltDone=1;
  const MC=mainChapters(), done=st.story.done||{}; let last=null; MC.forEach(m=>{ if(done[m.id]) last=m; }); if(!last) return; const next=MC.slice(MC.indexOf(last)+1).find(m=>!done[m.id]);
  const rec=(typeof CHOICE_RECAP!=='undefined' && CHOICE_RECAP[last.id] && crime(st).choice && crime(st).choice[last.id]!=null) ? CHOICE_RECAP[last.id][crime(st).choice[last.id]] : null;
  setTimeout(()=>{ if(document.querySelector('.tw-sheet-bg,.cut,.title-screen')){ S._ltTries=(S._ltTries||0)+1; if(S._ltTries<30){ S._ltDone=0; setTimeout(()=>{ try{ lastTime(); }catch(_){} }, 2000); } return; } try{ twSheet('Last time', `<p class="label">Chapter ${MC.indexOf(last)+1} · ${esc(last.title)}</p><p>${esc(last.recap||'')}</p>${rec?`<p class="small muted">${esc(rec)}</p>`:''}
    ${next?`<p class="label" style="margin-top:14px">Up next</p><p><b>${esc(next.title)}</b>: ${esc(next.hook||'')}</p>`:''}<div class="row" style="margin-top:12px;gap:8px"><button class="btn primary" onclick="twSheetClose()">Back to it</button></div>`); }catch(_){} }, 600); }
AFTER_RENDER.push(lastTime);

/* ---------- 3. regulars ---------- */
const REGULAR_WHO={fresh:['The chef','We\'ve talked it over in the kitchen. You\'re our pilot now. The co-op will pay you a little extra to keep it that way.'],fragile:['The shipper','Three crates, not a scratch. Our insurer asked who you are. From now on the glass goes with you, and we pay for the privilege.'],heavy:['The shipper','Three full holds and nothing bent. The foreman wants you on every run. A bit extra for the trouble.'],mail:['Post office','The postmistress says the mail has never been so on time. There\'s a small raise in it for you.'],premium:['The hotel concierge','I\'ve started telling our guests to ask for you by name. They do. Expect more champagne flights.']};
function regulars(){ const w=twW(); w.regs=w.regs||{}; return w.regs; }
function isRegular(k){ return (regulars()[k]||0)>=3; }
(function(){ const base=loadOpts; loadOpts=function(job){ return base(job).map(o=> isRegular(o.k) && o.k!=='std' && !LOADS.network.includes(o) ? Object.assign({}, o, {pay:o.pay?Math.round((o.pay+0.05)*100)/100:o.pay, flat:o.flat?Math.round(o.flat*1.25):o.flat, t:o.t, d:o.d+' You\'re their regular: a little extra.', reg:true}) : o); };
  const pick=loadPick; loadPick=function(k){ return pick(k); }; })();
AFTER_RESULT.push(function regularCount(st, job, f, res){ if(!job.load||res.crash) return; const k=job.load; if(!REGULAR_WHO[k]) return; const land=f&&f.landing; const est=job.est||0;
  const good = k==='fresh' ? !(est && res.block && res.block>est+10) : k==='fragile' ? (land!=='hard'&&land!=='firm') : k==='premium' ? (f&&f.smooth!==false&&land!=='hard'&&land!=='firm') : true; if(!good) return;
  const R=regulars(); R[k]=(R[k]||0)+1; if(R[k]===3){ const W=REGULAR_WHO[k]; setTimeout(()=>{ try{ phonePush({from:'contact', fromName:W[0], text:W[1]}); }catch(_){} }, 9000); } save(); });
AFTER_RENDER.push(function regularChip(){ if(S.view!=='flight') return; document.querySelectorAll('main .ls-opt').forEach(b=>{ if(isRegular(b.dataset.k) && b.dataset.k!=='std' && !b.querySelector('.ls-reg') && !['extra','light'].includes(b.dataset.k)) b.querySelector('b').insertAdjacentHTML('afterend','<span class="ls-reg">Regular</span>'); }); });

/* ---------- 4. scenic detour ---------- */
LOADS.pax.splice(1, 0, {k:'scenic', t:'The scenic way', d:'Your passengers ask for the long way round: over the reef, past the volcano. Twelve more minutes in the plan, and happy passengers tip well.', label:'the scenic route', scenic:12});
/* the plan itself includes the detour, so block time, fuel and the clock all expect it */
(function(){ const base=plan; plan=function(job){ const p=base(job); if(job && job.load==='scenic' && p){ p.est=(p.est||0)+12; } return p; }; })();
(function(){ const pick=loadPick; loadPick=function(k){ const r=pick(k); const a=S.st&&S.st.active; const job=a&&a.job; if(job && !a.started){ try{ job.est=plan(job).est; }catch(_){} } return r; }; })();
AFTER_RESULT.push(function scenicTips(st, job, f, res){ if(job.load!=='scenic'||res.crash) return; const N=st.last&&st.last.out&&st.last.out.notes; const smooth=f&&f.smooth!==false&&f.landing!=='hard'; const n=job.pax||1;
  if(smooth){ const tip=Math.round((20+n*15)/5)*5; txn(st,tip,'Tips & bonuses','Scenic route tips'); N&&N.splice(1,0,`They loved the long way round: ${money(tip)} in tips, and about four hundred photos.`); } else N&&N.splice(1,0,'The scenic route was a bit too bumpy to enjoy. Nobody tipped.'); save(); });
LOAD_AIR.scenic=[['self','You bank gently over the reef. Every phone in the cabin is pressed to a window.']];

/* ---------- 5. old choices come back ---------- */
storyText('CR12', f=> f.boy||f.clinic ? {from:'contact', fromName:'Unknown number', text:`This is the mother from the Tortola night. My son is well. He still draws airplanes, every single day. Thank you.`} : null, 30000);
storyText('CR14', f=> f.medinaDeal ? {from:'medina', text:`I paid you fifty thousand to keep a door open, amigo. Doors swing both ways. Don't forget whose money that was.`} : null, 20000);
storyText('CR5', f=> f.skim ? {from:'dez', fromName:'Dez', text:`The broker in Nevis brought up that light count again. He still hasn't told Castillo. Yet. Be careful, rookie.`} : null, 25000);

/* ---------- 6. a dispatcher line before the flight, an arrival moment after ---------- */
function dispatchLine(st, job){ const done=(st.story&&st.story.done)||{}; const f=flagsOf(st); const dezHere=(!done.CR11 && !done.CR12) || !!f.dezFree; const mariHere=!done.CR13 || f.mari || f.mariBooks; const pool=[mariHere&&'Mari', dezHere&&'Dez'].filter(Boolean); const k=job.load||'std'; const shady = job.network || k==='extra'; const who = shady ? (dezHere ? 'Dez' : done.CRB ? 'Your loader' : 'Castillo\'s man') : pool.length ? pool[hashStr(job.id)%pool.length] : ((done.CR15 && (!crime(st).ending || crime(st).ending==='kingpin')) ? 'Caribe Ops' : 'Ops');
  const L={ fresh:'Fish are on ice. Ice doesn\'t last. Don\'t stop for coffee.', fragile:'That crate is glass. Land it like there\'s an egg under each wheel.', heavy:'She\'s heavy today. Use the whole runway and don\'t rush the rotation.', mail:'Birthday cards and electric bills. Somebody\'s waiting on every one.', premium:'Champagne\'s chilled. Smooth air and they\'ll love you.', scenic:'Take them the pretty way. Keep it smooth and keep the bank gentle.', extra:'That second bag wasn\'t on any list. Neither were you.', light:'Good. Nothing on board you didn\'t see.', std: job.network ? 'Lights off, mouth shut, on time.' : job.wx&&job.wx.ifr ? 'Weather\'s down. Brief the approach twice.' : (j=>{ const nt=j.dep!=null&&typeof isNight==='function'&&isNight(j.dep); const nw=S.st&&S.st.types&&!S.st.types[j.ac]; return nt ? 'Night flight. Lights on, fuel checked, and trust the instruments over your eyes.' : nw ? 'New type for you. Read the guide, then fly it by the numbers.' : j.urgent ? 'They\'re in a hurry. You aren\'t. Same checklist as always.' : 'Easy one. Fly it like the boss is watching.'; })(job) }[k];
  return L ? [who, L] : null; }
AFTER_RENDER.push(function dispatcher(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||a.started||S.showResult||!loadEligible(a.job)) return; const ls=document.querySelector('main .load-sheet'); if(!ls||ls.querySelector('.ls-disp')) return; const d=dispatchLine(st,a.job); if(!d) return;
  ls.insertAdjacentHTML('beforeend', `<p class="ls-disp"><b>${esc(d[0])}:</b> “${esc(d[1])}”</p>`); });
const ARRIVAL={ vet:'A farmer is waiting at the fence with a pickup truck and a very worried face.', wedding:'The bride\'s grandmother is at the fence in her church hat, waving a handkerchief.', honeymoon:'They walk off hand in hand without looking back. That\'s how you know it went well.', medical:'An ambulance has its back doors open before you\'ve shut down.', doctor:'The doctor is out of the door before the engines stop. The first patient is already waiting.', chef:'The chef meets you at the plane in kitchen whites and inspects every box.', priest:'The priest blesses the airplane on his way out. It can\'t hurt.', school:'A row of kids in uniforms is pressed against the fence, waving.', cricket:'The team sings the whole way to the bus.', band:'The drummer is still drumming on his knees as he walks to the terminal.', dive:'They\'re in wetsuits before they reach the van.', festival:'You can hear the steel band from the ramp.', relief:'Volunteers form a chain and the boxes are gone in ten minutes.', aog:'A mechanic grabs the part and runs. Somewhere an airliner full of people is about to go home.', proposal:'The answer was yes. You know because the whole ramp is clapping.', turtle:'The turtle people wave with both arms. They seem very happy.', mail:'The postmistress signs for the sacks and offers you a mango.', surveyor:'The surveyor is already arguing on the phone about boundaries.', film:'The director asks if you\'d do that landing again, for the cameras.' };
AFTER_RESULT.push(function arrivalMoment(st, job, f, res){ if(res.crash||job.kind==='story'||job.network||job.regular) return; const lt=(f&&f.landedAt)||job.to; if(!job.local && lt!==job.to) return; if(['D','F'].includes(res.grade) && ['honeymoon','proposal','wedding','cricket','band','festival','dive'].includes(job.arch)) return; const t=ARRIVAL[job.arch]; const N=st.last&&st.last.out&&st.last.out.notes; if(t&&N) N.unshift(t); });

/* ---------- 7. Mari notices the extra package ---------- */
AFTER_RESULT.push(function mariNotices(st, job){ if(job.load!=='extra') return; const done=(st.story&&st.story.done)||{}; if(done.CR13) return; const w=twW(); if(w.mariExtra) return; w.mariExtra=1; save();
  setTimeout(()=>{ try{ phonePush({from:'mari', fromName:'Mari', text:`Fuel guy says you loaded a bag today that wasn't on anybody's list. Tell me he's wrong. Actually, don't tell me anything.`}); }catch(_){} }, 14000); });

document.head.insertAdjacentHTML('beforeend', `<style id="life">
main .gazette{display:grid;grid-template-columns:auto 1fr;gap:2px 14px;align-items:baseline;margin:0 0 16px;padding:10px 14px;border-top:2px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.08)}
main .gazette .gz-name{grid-row:span 2;font-family:Georgia,'Times New Roman',serif;font-style:italic;color:#a49c8c;font-size:13px;white-space:nowrap}
main .gazette .gz-h{font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:700;letter-spacing:.01em}
main .gazette .gz-s{color:#9a9488;font-size:13px}
@media (max-width:600px){ main .gazette{grid-template-columns:1fr} main .gazette .gz-name{grid-row:auto} }
main .ls-opt .ls-reg{display:inline-block;width:max-content;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7fc9a5;border:1px solid rgba(127,201,165,.4);border-radius:3px;padding:1px 6px}
main .ls-disp{margin:12px 0 0;font-size:14px;color:#c9c2b4}
main .ls-disp b{color:var(--mission,#e0a43a);font-weight:600}
</style>`);
