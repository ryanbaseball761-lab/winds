/* Why each story choice changes Power or Heat, in plain words. Power = how much of the network listens to you (not how
   much Castillo likes you), so every gain or loss says what actually happened. Shown on the choice result everywhere. */
const CHOICE_WHY = {
  CW1:['Dez\'s friends hear you can keep a secret. That makes you useful to them.','You\'re in, but Dez now knows you ask questions.','You stay clean, and Dez learns you\'ll say no. He doesn\'t stop asking.'],
  CR2:['Word gets around: you carried $400,000 and didn\'t take a dollar. People with real money start asking for you.','Ten thousand richer, and the bag is ten thousand light. Someone may count it.','Dez likes that you checked in first. Careful pilots get more work.'],
  CR3:['You covered for Dez with Mari. He won\'t forget it.','Telling Mari some of it takes a little pressure off you.','You kept your mouth shut. Dez notices.'],
  CR4:['Taking his money makes you one of Castillo\'s people. The cash leaves a trail.','Asking for a cut tells Castillo you mean business. He likes that, and so do the police.','Castillo respects a polite no, and hires you anyway.'],
  CR6:['The ambulance brings police questions, and Castillo\'s people saw you ignore an order.','You did exactly what Castillo wanted. The network notices.','You kept the boy alive and the job mostly quiet. The clinic will remember your face.'],
  CR7:['Castillo likes pilots who clean up after themselves.','The copy is insurance, as long as nobody finds out you made it.','Whatever was on it is gone. Castillo\'s people are still looking for it.'],
  CR8:['Castillo pays more for a pilot he can\'t replace.','Castillo likes that you look after your crew.','Castillo owes you a favor now, and he keeps score.'],
  CR9:['Reyes calls off the search. You\'re her informant now.','Keeping quiet proves you to Castillo, and makes Reyes dig harder.','Castillo trusts you more than ever. Reyes will find out you lied.'],
  CR10:['Coral Wing is out of debt. The bank won\'t tell Mari who paid, and it cost you $20,000 of your own.','Money nobody can find, not Castillo and not the police. Yet.','More planes and crews answer to you now.'],
  CRM:['Castillo hears you turned his rival down.','Medina\'s money keeps a second door open, and doubles the risk.'],
  CR11:['Castillo\'s people know someone let Tico go, and they\'re asking who.','You did the ugly job. Everyone in the network knows it.','Hiding Tico costs you Castillo\'s trust, and the police wonder where he went.'],
  CR12:['The whole hangar sees you take care of your own.','Dez goes quietly, the case closes, and the police back off you.'],
  CR13:['With Mari running logistics, your side of the network gets much stronger.','You lose Mari, but nobody doubts where you stand.','Mari keeps the books straight, and the money moves faster.'],
  CR14:['With the ledgers, Castillo\'s money has to pass through you.','Reyes gets the ledgers and backs off you.'],
  CR15:['You keep most of the airline, and Castillo\'s respect.','Saying no makes you Castillo\'s equal, and his problem.','Three of Castillo\'s pilots fly for you now.'],
  CRB:['Half his pilots switch to your side. A war like that gets noticed.','You wait, and build quietly.'],
  CR16:['Your loads are never light. Buyers ask for you by name.','Ten tons is yours, if nobody counts.','Reyes gets her seizure. The buyers wonder who talked.'],
  CRT:['With Medina beside you, Castillo is finished.','Medina\'s routes are gone, and so is a lot of the heat on you.']
};
function choiceWhy(m, o){ try{ const i=m.choice.opts.indexOf(o); return (CHOICE_WHY[m.id]||[])[i]||''; }catch(_){ return ''; } }
function fxNums(o){ const b=[]; if(o.power) b.push(o.power>=100?'Power max':`Power ${o.power>0?'+':''}${o.power}`); if(o.heat) b.push(o.heat<=-100?'Heat cleared':`Heat ${o.heat>0?'+':''}${o.heat}`); if(o.cash) b.push(`${o.cash>0?'+':'−'}${money(Math.abs(o.cash))}`); return b.join(' · '); }
function choiceMOf(o){ try{ return CRIME.find(m=>m.choice && m.choice.opts && m.choice.opts.includes(o)); }catch(_){ return null; } }
fxSub=function(o){ if(o.ending) return `Ending: ${({kingpin:'Kingpin',witness:'Witness',ghost:'Ghost',walk:'Walk Away',home:'Coming Home'})[o.ending]||o.ending}`; const m=choiceMOf(o); const why=m?choiceWhy(m,o):''; const n=fxNums(o); return why ? `${why}${n?` (${n})`:''}` : n; };
fxLine=function(o){ const s=fxSub(o); return s?`<p class="small muted fx-line" style="margin-top:8px">${esc(s)}</p>`:''; };
/* The Rat: if you're the one talking to Reyes, Tico has done nothing, and he says so */
(function(){ const r=CRIME.find(x=>x.id==='CR11'); if(!r || !r.choice || r.choice._inf) return; const base=r.choice.q; r.choice._inf=1;
  Object.defineProperty(r.choice,'q',{configurable:true, get(){ const f=(S.st&&typeof flagsOf==='function')?flagsOf(S.st):{}; return f.informant ? `Castillo's driver steps off the jet to call the men in the car. Tico grabs your sleeve and whispers: "I never talked to anybody. You know I didn't. I have a daughter. Please."` : base; }}); })();
/* achievements that pointed at chapters from an older story, or shared a name with another one */
(function(){ const A=id=>ACH.find(a=>a.id===id);
  const co=A('coral'); if(co){ co.d='Finish Act 1, Clean Hands.'; co.t=s=>!!(s.story&&s.story.done.CR4); }
  const hw=A('hartwell'); if(hw){ hw.d='Finish Hartwell\'s Secret.'; hw.t=s=>!!(s.story&&s.story.done.CR14); }
  const my=A('mystery5'); if(my) my.n='Sealed Lips';
  const hv=A('cx_heavy'); if(hv) hv.n='Tons, Not Pounds';
  const tr=A('r8_allac'); if(tr){ tr.d='Fly 18 different aircraft types.'; tr.t=s=>new Set([...(s.log||[]).filter(l=>!l.practice).map(l=>l.ac), ...Object.keys(s.types||{}).filter(k=>(s.types[k]||0)>0)]).size>=18; }   /* the logbook keeps the last 300 flights; st.types remembers every type ever flown */
  if(!A('starling')) ACH.push({id:'starling', n:'Starling Crew', d:'Finish the Starling side story.', t:s=>!!(s.story&&s.story.done.VJ8)});
})();
/* once Mari has left, checkouts and lessons are with another instructor, not her */
/* Mari doesn't instruct once she's gone, or once she only keeps the books ("Runs your books. Not the flying.") */
function mariNotFlying(st){ if(!st || typeof castGone!=='function') return false; if(castGone(st,'mari')) return true; const f=flagsOf(st); return !!(st.story.done.CR13 && f.mariBooks && !f.mari); }
GEN_JOB_STEPS.push(function noMariCheckouts(st, L){ if(!L || !mariNotFlying(st)) return L;
  L.forEach(j=>{ if(j.arch==='checkout'){ j.label='Type checkout · with an instructor'; j.client='Island Aero Training'; j.paras=[`Your insurer wants you checked out before you fly this type on your own. An instructor from Island Aero Training rides in the right seat. Fly it to ${placeName(j.to)} to their standards, and they'll sign your logbook.`].concat((j.paras||[]).slice(1).map(t=>String(t).replace(/Mari's rule/g,'The rule').replace(/(^|[.!?]\s+)Mari\b/g,'$1The instructor').replace(/\bMari\b/g,'the instructor'))); } }); return L; });
AFTER_RENDER.push(function academyName(){ if(S.view!=='academy' || !S.st || !mariNotFlying(S.st)) return; const h=document.querySelector('main .ac-hero h1'); if(h && /Mari/.test(h.textContent)) h.textContent='Island Aero flight school'; document.querySelectorAll('main .ac-hero p').forEach(p=>{ if(/Mari pays you/.test(p.innerHTML)) p.innerHTML=p.innerHTML.replace(/Mari pays you/g,'The school pays you'); }); });
/* promises the story remembers */
(function(){ const r=CRIME.find(x=>x.id==='CR3'); if(!r || !r.choice || r.choice._pm) return; const base=Object.getOwnPropertyDescriptor(r.choice,'q'); const get=base&&base.get?base.get:(()=>base.value); r.choice._pm=1;
  Object.defineProperty(r.choice,'q',{configurable:true, get(){ const q=get.call(r.choice); const f=(S.st&&typeof flagsOf==='function')?flagsOf(S.st):{}; return f.promisedMari ? q.replace('Is there something you need to tell me?"','You said you\'d tell me later. It\'s later."') : q; }}); })();
if(typeof storyText==='function') storyText('CRB', f=> f.castilloFavor ? {from:'castillo', fromName:'Castillo', text:`You never collected that favor I owed you. Consider it collected: you walked off that ramp in Cancún.`} : null, 14000);
/* once Castillo has sold you out you aren't his Lieutenant or Partner any more */
(function(){ const base=crimeRank; crimeRank=function(c){ const r=base(c); try{ if(!c.ending && S.st && S.st.story.done.CRB && (r==='Lieutenant'||r==='Partner'||r==='Runner'||r==='Courier')) return (c.power||0)>=65 ? 'Boss' : 'Independent'; }catch(_){} return r; }; })();
/* the Setup recap matches what happened at Cancún */
(function(){ const m=CRIME.find(x=>x.id==='CRB'); if(!m || m._rc) return; const base=m.recap; m._rc=1; Object.defineProperty(m,'recap',{configurable:true, get(){ const f=(S.st&&typeof flagsOf==='function')?flagsOf(S.st):{}; return f.tipped ? `Castillo sold you out to the Medinas at Cancún. You'd been warned: you parked at the passenger terminal, and Medina's trucks circled an empty ramp.` : base; }}); })();
/* The Table: Medina only got your load if you didn't see the trap coming */
if(typeof proDyn==='function') proDyn('CRT', (f,P)=>{ if(!f.tipped) return P; P.forEach((s,i)=>{ if(Array.isArray(s) && s[1]==='medina' && /sold me your load/.test(s[2]||'')) P[i]=[s[0],'medina','About Cancún, amigo: nothing personal. Castillo sold me your load for half price, and you never showed up with it. I like that.']; }); return P; });
/* the airline licence comes when the story gets there: Castillo sends you for it after The Citation */
(function(){ const base=checkrideReady; checkrideReady=function(st, rid){ const r=base.apply(this, arguments); try{ if(rid==='ATP' && !st.ratings.ATP && !(st.story&&st.story.done&&st.story.done.CR10)){ r.ok=false; r.miss=(r.miss||[]).concat(['chapter 10 (The Citation) finished first']); } }catch(_){} return r; }; })();
/* the Private Pilot line stops calling you a trainee once you're past it */
try{ RATINGS.COMM.unlocks='Where you start: paid charter work, by day or night.'; }catch(_){}
/* a scene set at "8:30 AM" isn't drawn at night: the ramp art follows the first clock time in the scene */
(function(){ if(typeof cutscene!=='function') return; const base=cutscene; cutscene=function(opt){ try{ window.__cutT=null; if(opt && Array.isArray(opt.shots)){ for(const s of opt.shots){ const p=Array.isArray(s)?s[0]:null; const m=typeof p==='string' && p.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i); if(m){ let h=+m[1]%12; if(/pm/i.test(m[3])) h+=12; window.__cutT=h*60+(+m[2]); break; } } } if(opt && typeof opt.art==='string' && /class="(nightramp|dayramp)"/.test(opt.art) && Array.isArray(opt.shots)){
  let t=null; for(const s of opt.shots){ const p=Array.isArray(s)?s[0]:(s&&s.kicker); const m=typeof p==='string' && p.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i); if(m){ let h=+m[1]%12; if(/pm/i.test(m[3])) h+=12; t=h*60+(+m[2]); break; } if(typeof p==='string' && /that evening|tonight|night/i.test(p)){ t=1290; break; } }
  if(t==null && S.st && typeof S.st.clock==='number') t=S.st.clock;   /* no time in the scene: it's happening now */
  window.__cutT=t; if(t!=null){ const st=S.st, j=st&&((st.active&&st.active.job)||(st.last&&st.last.job)); const ac=(j&&j.ac)||'C172'; opt=Object.assign({}, opt, {art: (t>=420 && t<=1110 && typeof dayRampArt==='function') ? dayRampArt(ac,t) : nightRampArt(ac)}); } } }catch(_){} return base.call(this, opt); }; })();
/* the debrief's fuel box starts with what should be left (planned fuel minus the trip), so nobody is stuck on a required field */
AFTER_RENDER.push(function fuelPrefill(){ try{ const f=document.getElementById('fuel'); if(!f || f.value!=='' || f.dataset.pre) return; const a=S.st&&S.st.active; if(!a) return; const u=(document.getElementById('fuelUnit')||{}).value; if(!u || u==='pct') return; const p=plan(a.job); const leftLb=Math.max(0,(p.fuelLb||0)-(p.tripLb||0)); const v={gal:leftLb/(p.density||6), lb:leftLb, kg:leftLb*0.4536, l:leftLb/(p.density||6)*3.785, L:leftLb/(p.density||6)*3.785}[u]; if(v==null) return; f.value=String(Math.round(v)); f.dataset.pre='1'; const lab=f.closest('label'); if(lab && !lab.querySelector('.fuel-est')) lab.insertAdjacentHTML('beforeend','<small class="tiny muted fuel-est">Estimated from the plan. Change it to what your gauges showed.</small>'); }catch(_){} });

/* the ramp painting inside a scene follows that scene's clock, not the last flight's */
(function(){ if(typeof SCENES==='undefined' || !SCENES.ramp) return; const base=SCENES.ramp; SCENES.ramp=function(){ const t=window.__cutT; if(t==null || !document.querySelector('.cut')) return base.apply(this, arguments); const st=S.st, j=st&&((st.active&&st.active.job)||(st.last&&st.last.job)); const ac=(j&&j.ac)||'C172'; return (t>=420 && t<=1110 && typeof dayRampArt==='function') ? dayRampArt(ac,t) : nightRampArt(ac); }; })();
/* the Starling side story can start late now: it doesn't name Mari or Dez once they're gone */
try{ if(typeof briefDyn==='function'){
  briefDyn('VJ1', (f,B)=>{ const st=S.st; if(st && castGone(st,'mari')) B=B.map(t=>t.replace("Mari says you're the one who doesn't show off.","The whole ramp says you're the one who doesn't show off.")); return B; });
  briefDyn('VJ3', (f,B)=>{ const st=S.st; if(st && castGone(st,'dez')) B=B.map(t=>t.replace('"No photos, no tweets, no telling Dez," Vivienne says. "Especially no telling Dez."','"No photos, no tweets, no telling anyone," Vivienne says.')); return B; }); }
  if(typeof outDyn==='function') outDyn('VJ1','good',(f,t)=>{ const st=S.st; return (st && castGone(st,'mari')) ? t.replace('Vivienne is already texting Mari about "borrowing" you again.','Vivienne is already asking when she can "borrow" you again.') : t; });
}catch(_){}
/* "on Florida (Miami)" and "on Mayagüez, Puerto Rico" read badly: places that aren't small islands are "in" the town */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function placeWords(st, L){ if(!L) return L; for(const j of L){ for(const k of [j.from, j.to]){ const a=AP[k]; const isl=a&&a.isl; if(!isl || !/[(,]/.test(isl)) continue; const town=islSay(isl); const esc=isl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); const rx=new RegExp('\\bon '+esc,'g'); if(Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(rx,(/Island|\bCay\b/.test(town)?'on ':'in ')+town):p); }
    if(j.dep!=null && (j.dep%1440)<480 && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/since this morning/g,'since last night'):p);
    if((j.dep||0)>=720 && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/the morning mail/g,'the mail').replace(/at breakfast/g,'this morning'):p);
    if(((j.dep||0)>=1080 || (j.dep||0)+(j.est||0)>=1050) && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/The skipper wants them aboard by sunset\./,'The skipper wants them aboard tonight.').replace(/ and be back on the ground before dark\./,' and keep the turns gentle: it\'s dark out there.').replace(/this afternoon/g,'tonight'):p);
    if((j.pax||0)===1 && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/\bVisitors from ([^ ]+(?: [A-Z][a-z]+)?) booked/,'A visitor from $1 booked'):p); if((j.pax||0)===1 && typeof j.client==='string') j.client=j.client.replace(/ and friends$/,''); } return L; });
/* Dez is "away" while he sits in a cell waiting for his bail hearing, too (after The Rat, before his chapter) */
(function(){ if(typeof castGone!=='function') return; const base=castGone; castGone=function(st, who){ try{ if(who==='dez' && st && st.story && st.story.done && st.story.done.CR11 && !st.story.done.CR12) return true; }catch(_){} return base.apply(this, arguments); }; })();
/* Dez's box: "you made it out" only if you did */
try{ if(typeof briefDyn==='function') briefDyn('SX1',(f,B)=>{ const e=crime(S.st).ending; if(e==='kingpin') B=B.map(t=>t.replace(`"I lost my license for flying for a man like Castillo. I wanted to see if you'd make it out. You did."`,`"I lost my license for flying for a man like Castillo. I wanted to see if you'd make it out. You didn't. You became him." He closes the box. "Fly me anyway."`)); return B; }); }catch(_){}
/* once Caribe Cargo exists, the company page stops saying it "comes later" */
AFTER_RENDER.push(function caribeNow(){ try{ const st=S.st; if(!st||!st.story||!st.story.done||!st.story.done.CR15) return; document.querySelectorAll('main p').forEach(p=>{ if(p.textContent.trim()==='Your own airline, Caribe Cargo, comes later in the main story.') p.textContent='Caribe Cargo is your night freight airline. This is a separate company, flown in the open under your own name.'; }); }catch(_){} });
/* trainees fly in daylight only (the game says so), so the board doesn't offer them night work */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function traineeDaylight(st, L){ if(!L || hasRating(st,'COMM')) return L; return L.filter(j=>j.network || j.kind==='story' || !isNight(j.dep)); });
/* "Nobody's waiting for you" is premature while Mari and Dez are still around: say what it depends on */
(function(){ if(typeof ENDING_REQ==='undefined' || !ENDING_REQ.home) return; const h=ENDING_REQ.home; ENDING_REQ.home=function(c){ const r=h(c); if(r && S.st && S.st.story && !S.st.story.done.CR13) return `Depends on who is still in your corner by Act 4`; return r; }; })();
/* no "coastline and reefs" scenic tours or proposal flights over JFK or Gatwick */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function noScenicHubs(st, L){ if(!L) return L; return L.filter(j=>!(['sunset','proposal'].includes(j.arch) && AP[j.from] && AP[j.from].r==='LONG')); });
/* "Jamaica (Montego Bay)" reads as a database label in a sentence: use the town ("over Montego Bay", "reefs of Nassau") */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function placeTowns(st, L){ if(!L) return L; for(const j of L){ for(const k of [j.from, j.to]){ const a=AP[k]; const isl=a&&a.isl; if(!isl || !/\(([^)]+)\)/.test(isl)) continue; let town=islSay(isl); const rx=new RegExp(isl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'); const fix=s=>typeof s==='string'?s.replace(rx,town):s; if(Array.isArray(j.paras)) j.paras=j.paras.map(fix); j.title=fix(j.title); if(j.blurb) j.blurb=fix(j.blurb); if(j.client) j.client=fix(j.client); } } return L; });
/* special charters are leftovers of older stories: they must follow their own order (Celeste's guest after Celeste's champagne, Lost & Found in sequence),
   never feature someone who is gone (Dez in custody or prison, Mari after she left), and never refer to flights that don't exist in this story */
const SPECIAL_NEVER=new Set();
/* who is actually in each special charter (the old lists named people who never appear in the text) */
(function(){ const CH={SB1:['celeste'],SA1:['devries'],HR1:[],HR2:[],CL1:['calloway'],CL2:['calloway'],AB1:[],AB2:[],AB3:[],RS1:['rosa'],DZ1:['dez','mari'],CE2:['celeste'],RT1:[],RT2:[],LB1:['wilkins'],LB2:['wilkins'],LB3:['lucille','wilkins'],LB4:['wilkins'],LB5:['wilkins','lucille']};
  SPECIALS.forEach(m=>{ if(CH[m.id]) m.chars=CH[m.id]; }); })();
function specialOk(st, m){ if(!m || SPECIAL_NEVER.has(m.id)) return false; const r=m.req||{}; const known=id=>STORY.some(x=>x.id===id)||SPECIALS.some(x=>x.id===id);
  const did=id=>!known(id) || !!(st.story.done[id] || (st.specialDone||{})[id]);
  if(m.id==='HR1'){ const mo=monthOf(st.day); if(mo<5 || mo>10) return false; }   /* a hurricane only in hurricane season */
  if(r.after && !did(r.after)) return false; if((r.also||[]).some(x=>!did(x))) return false; if(r.hours && st.minutes/60 < r.hours) return false;
  const dezAway=c=>c==='dez' && st.story.done.CR11 && !st.story.done.CR12;
  if((m.chars||[]).some(c=>(typeof castGone==='function' && castGone(st,c)) || dezAway(c))) return false; return true; }
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function specialOrder(st, L){ if(!L) return L; return L.filter(j=>!j.special || specialOk(st, SPECIALS.find(m=>m.id===j.special))); });
/* nobody texts under their real name before you've met them: until then it's an unknown number */
const MET_AFTER={reyes:'CR9', castillo:'CR4', medina:'CRM', hartwell:'CR5', tico:'CR6', vivienne:'VJ1'};
(function(){ const base=phonePush; phonePush=function(m){ try{ const st=S.st; const ch=m&&MET_AFTER[m.from]; if(st && ch && !st.story.done[ch]) m=Object.assign({}, m, {from:'unknown', fromName:'Unknown number'}); }catch(_){} return base.call(this, m); }; })();
/* Starling: "no telling Dez" only makes sense while Dez is around */
if(typeof briefDyn==='function') briefDyn('VJ3', (f,B)=>{ const st=S.st; const away=st && (castGone(st,'dez') || (st.story.done.CR11 && !st.story.done.CR12)); return away ? B.map(t=>t.replace('"No photos, no tweets, no telling Dez," Vivienne says. "Especially no telling Dez."','"No photos, no tweets, no telling anyone," Vivienne says. "Especially not the ramp."')) : B; });
/* achievements: drop two that belong to stories no longer in the game (they could never be earned), and give duplicates their own names */
(function(){ for(let i=ACH.length-1;i>=0;i--) if(['coral','hartwell'].includes(ACH[i].id)) ACH.splice(i,1);
  const ren={cx_heavy:'Line Captain', mystery5:'Need to Know'}; ACH.forEach(a=>{ if(ren[a.id]) a.n=ren[a.id]; }); })();
/* after the Witness ending (new name, no contact) or the Ghost ending (you vanished), the old cast can't reach you */
(function(){ const base=castGone; castGone=function(st, who){ try{ const e=st && st.crime && st.crime.ending; if(e==='witness' && ['dez','mari','tico','castillo','medina','hartwell'].includes(who)) return true; if(e==='ghost' && ['dez','mari','tico','castillo','medina','hartwell','reyes'].includes(who)) return true; }catch(_){} return base.apply(this, arguments); }; })();
/* safety net: no network work after an ending that leaves the network */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function noNetworkAfterEnding(st, L){ const e=crime(st).ending; if(!L || !e || e==='kingpin') return L; return L.filter(j=>!j.network); });
/* small labels on dark panels: enough contrast to read (WCAG AA) */
(function(){ try{ const s=document.createElement('style'); s.id='tw-label-contrast'; s.textContent='.label:not(#z){opacity:1!important}.cup-card{display:flex;flex-direction:column}.cup-card>.stack{flex:1}.cup-card>.stack>[data-act="cup-start"]{margin-top:auto}'; document.head.appendChild(s); }catch(_){} })();
/* no two identical jobs on one board ("Charter to Miami" twice): keep the better-paying one */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function noDupJobs(st, L){ if(!L) return L; const best={}; L.forEach(j=>{ if(j.kind==='story'||j.special) return; const k=j.title+'|'+j.to; if(!best[k] || (j.pay||0)>(best[k].pay||0)) best[k]=j; }); return L.filter(j=> j.kind==='story'||j.special || best[j.title+'|'+j.to]===j); });
/* the closing card doesn't send you to a Starling story you've already finished */
function afterStoryLine(st){ const d=(st&&st.story&&st.story.done)||{}; if(st && crime(st).ending==='ghost') return 'Side jobs are still out there, for a pilot nobody knows.'; if(d.VJ8) return 'Side jobs are still out there, and so is Vivienne.'; if(d.VJ1) return 'Side jobs are still out there, and the Starling story isn’t finished yet.'; return 'Side jobs and the Starling story are still out there.'; }
/* towns take "in", not "on": "a restaurant in Kingston", not "on Kingston" (islands and cays keep "on") */
if(typeof AP!=='undefined' && AP.MKKJ && /^Ken Jones/.test(AP.MKKJ.isl||'')) AP.MKKJ.isl='Port Antonio, Jamaica';
const ISLAND_ON=new Set(['WJVD','WSTN','TFFM','MYEN','MYBC','MYAT','MYAB','MYLD','MYAN','MYAK','MYAF']);
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function townsIn(st, L){ if(!L) return L; for(const j of L){ for(const k of [j.from, j.to]){ const a=AP[k]; const isl=a&&a.isl; if(!isl || !/, /.test(isl) || ISLAND_ON.has(k)) continue;
  const e=isl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); const rx=new RegExp('\\b([Oo])n (the island of )?'+e,'g'); const fix=s=>typeof s==='string'?s.replace(rx,(m,o)=>(o==='O'?'In ':'in ')+isl):s;
  if(Array.isArray(j.paras)) j.paras=j.paras.map(fix); j.title=fix(j.title); if(j.blurb) j.blurb=fix(j.blurb); if(j.client) j.client=fix(j.client); } } return L; });
/* sightseeing, proposals, photo surveys, location scouting and kitesurf runs need daylight: none departing after dark */
const DAYLIGHT_ARCH=new Set(['record','checkout','sunset','proposal','surveyor','film','kite','school','honeymoon','vet','turtle','realestate']);
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function daylightWork(st, L){ if(!L) return L; return L.filter(j=>j.lesson==='night' || !((DAYLIGHT_ARCH.has(j.arch) || j.lesson) && j.dep!=null && (isNight(j.dep) || isNight(j.dep+(j.est||60))))); });
/* the same for towns that come from "Country (Town)" names: "in Kingston", "in San Juan", "in Nassau" */
const TOWNS_IN=['Castries','Vieux Fort','San Juan','Punta Cana','Santo Domingo','Puerto Plata','La Romana','Montego Bay','Kingston','Nassau','Fort Lauderdale','Miami','West Palm Beach','Key West','Cancún','Liberia','Teterboro','Roosevelt Roads'];
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function townsIn2(st, L){ if(!L) return L; const rx=new RegExp('\\b([Oo])n ('+TOWNS_IN.join('|')+')\\b(?!,? (Airport|Intl|International))','g'); const fix=s=>typeof s==='string'?s.replace(rx,(m,o,t)=>(o==='O'?'In ':'in ')+t):s;
  for(const j of L){ if(j.kind==='story') continue; if(Array.isArray(j.paras)) j.paras=j.paras.map(fix); j.title=fix(j.title); if(j.blurb) j.blurb=fix(j.blurb); if(j.client) j.client=fix(j.client); } return L; });
/* passenger requests that fit the flight: no "youngest passenger's birthday" with one passenger, no proposal or sightseeing
   detour on an air ambulance, a crew change or a board meeting */
const NO_REQUEST_ARCH=new Set(['medevac_jet','medical','doctor','aog','vet','rig','vip_ceo','checkout','priest','missed_ship','lost','ferry','radio','bush','crewswap','airline']);
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function sensibleRequests(st, L){ if(!L) return L; for(const j of L){ if(j.hiddenCeleb && (j.network || !(j.pax>0) || NO_REQUEST_ARCH.has(j.arch))) delete j.hiddenCeleb; if(!j.request) continue;
  const p=j.pax||0; if(j.network || !p || NO_REQUEST_ARCH.has(j.arch) || j.urgent || j.regular || (['birthday','cockpit','propose'].includes(j.request) && p<2)) delete j.request; } return L; });
/* once you've left the network (any ending but Kingpin), Castillo's jets, the leased 737, the 747 and the network crew are gone:
   no upkeep, no wages, and no "hire a loading crew" for runs that no longer exist */
(function(){ const dc=dailyCosts; dailyCosts=function(st){ const L=dc(st); const e=crime(st).ending; return (e && e!=='kingpin') ? L.filter(x=>/^Your /.test(x[0]) || !/upkeep|wages/i.test(x[0])) : L; }; })();   /* Castillo's fleet and crew go away; planes you bought yourself still need a hangar */
(function(){ const f=fleetCrewHTML; fleetCrewHTML=function(st){ const e=crime(st).ending; if(e && e!=='kingpin') return ''; return f.apply(this, arguments); }; })();
/* the Ghost vanished: nobody can send them postcards, letters, rum or drawings, and nobody can call */
(function(){ const base=epilogue; epilogue=function(st){ const L=base.apply(this, arguments)||[]; if(crime(st).ending!=='ghost') return L;
  const swap=[[/^Mari sends a postcard once a year.*$/, (flagsOf(st).dezFree ? `Mari kept writing to the hangar for a year. Dez read every postcard, then put them in a drawer with your name on it.` : `Mari kept writing to the hangar for a year. Nobody was there to read the postcards.`)],
    [/(He wrote once, to say thank you|Now and then a photo turns up on your phone from a cockpit, with no message)\.$/, `He wrote once, to an address you no longer use.`],
    [/Every Christmas his daughter mails you a drawing of an airplane\.$/, `His daughter still draws airplanes. Nobody knows where to send them.`],
    [/^Medina moved to Panama\. He sends a bottle of rum every Christmas, with no card\.$/, `Medina moved to Panama. He never found out where you went.`],
    [/^Vivienne still calls whenever the Vision Jet needs a pilot\.$/, `Vivienne still calls your old number sometimes. It just rings.`],
    [/^Vivienne flies the Starling II herself now\. She calls when she needs a second pilot.*$/, `Vivienne flies the Starling II herself now. She kept the right seat empty for a while.`],
    [/^Mari's postcards never mention the bank letter\. You never ask\.$/, `Mari never found out who paid off the bank.`],
    [/He keeps your old headset on a hook, in case\.$/, `He keeps your old headset on a hook. Just in case.`]];
  return L.map(t=>{ for(const [rx,r] of swap) if(rx.test(t)) return t.replace(rx, r); return t; }); }; })();
/* a network run's brief matches where it goes: a night drop at Anguilla is delivered at Anguilla, not "at the Nevis fence";
   and nobody flies a 1 lb load across the islands */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function netBriefFix(st, L){ if(!L) return L; for(const j of L){ if(!j.network || j.kind==='story') continue;
  if((j.cargo||0)<40) j.cargo=40+Math.floor((fevHash ? fevHash(j.id+'|lb') : Math.random())*60);
  const drop=j.drop && Array.isArray(j.paras) && /closes at sunset/.test(j.paras[0]||'') ? j.paras[0] : null; try{ netBrief(st, j); }catch(_){ continue; }
  if(drop){ j.paras=[drop].concat(j.paras); j.brief=j.paras; } } return L; });
/* weather that fits the place and the hour: no "Saharan dust" or "trade-wind day" at Gatwick or O'Hare, and a calm
   evening isn't a "glassy morning" */
if(typeof WX!=='undefined') WX.temperate={n:`Gray and cool`,dir:[200,280],spd:[8,18],gust:.4,vis:8,wx:'-RA',cl:[['BKN',2200],['OVC',4500]],t:[8,16],cat:'MVFR',desc:`Northern weather: cooler air, a low gray deck and the odd shower. Nothing like the islands.`};
(function(){ const base=genWx; genWx=function(st, code, force, depMin){ const w=base.apply(this, arguments); try{
  if(AP[code] && AP[code].r==='LONG' && !w.ifr){ const p=WX.temperate; let dir=Math.round(rnd(p.dir[0],p.dir[1])/10)*10%360||360; const spd=ri(p.spd[0],p.spd[1]); const mo=(st&&st.day)?monthOf(st.day):0; const t=(mo>=5&&mo<=8)?ri(17,25):(mo>=3&&mo<=9)?ri(11,18):ri(3,10);
    Object.assign(w,{key:'temperate', n:p.n, cat:p.cat, ifr:false, desc:p.desc, dir, spd, gust:Math.random()<p.gust?spd+ri(5,10):0, vis:p.vis, wx:p.wx, cl:p.cl, t, td:t-ri(2,5)}); }
  else if(AP[code] && AP[code].r==='LONG' && w.ifr){ Object.assign(w,{n:'Front coming through', desc:'Low cloud, steady rain and a gusty crosswind. Instrument conditions, northern style.', wx:'RA', t:((st&&st.day&&monthOf(st.day)>=5&&monthOf(st.day)<=8)?ri(15,22):ri(4,12)), dir:Math.round(rnd(180,260)/10)*10}); w.td=w.t-ri(1,3); }
  else if(w.key==='calm' && depMin!=null && ((depMin%1440)>=660)){ const m=depMin%1440; w.n = m<1080 ? 'Calm, glassy afternoon' : 'Calm, glassy evening'; }
 }catch(_){} return w; }; })();
/* New Game+ replays the story, so the story's texts, Halcón's races and the paper's front pages start over too
   (they used to stay "already seen", so round two had none of chapter one's texts) */
AFTER_RENDER.push(function ngFresh(){ const st=S.st; if(!st) return; const c=crime(st); if(!c.ng || st.story.done.CW1) return; const w=twW(); if(w.ngReset===c.ng) return;
  w.ngReset=c.ng; const keep=new Set(['b1']); (typeof PHONE_POOL!=='undefined'?PHONE_POOL:[]).forEach(p=>{ if(!keep.has(p.id)) delete w.phone.seen[p.id]; });
  w.st2={}; w.st2p={}; w.halcon={w:0,l:0}; w.gz={}; w.loan=null; try{ save(); }catch(_){} });
/* jobs whose departure moves after the weather was drawn (night drops) keep the right "calm" label */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function calmLabel(st, L){ if(!L) return L; for(const j of L){ const w=j.wx; if(!w || j.dep==null) continue; const mm=j.dep%1440; if(w.key==='tstorm'){ w.n=(typeof isNight==='function'&&isNight(j.dep)&&mm>=900)?'Evening thunderstorms':(mm>=660&&mm<1080)?'Afternoon thunderstorms':(mm>=1080&&mm<1260)?'Evening thunderstorms':(mm>=300&&mm<660)?'Morning thunderstorms':'Night thunderstorms'; continue; } if(w.key==='trades'){ w.n=(typeof isNight==='function'?!isNight(j.dep):(mm>=360&&mm<1140))?'Classic trade-wind day':'Classic trade-wind night'; continue; } if(w.key!=='calm') continue; const m=j.dep%1440; w.n = (m<660 && m>=300) ? 'Calm, glassy morning' : (m<1080 && m>=660) ? 'Calm, glassy afternoon' : (m>=1080 && m<1260) ? 'Calm, glassy evening' : 'Calm, still night'; } return L; });
/* jobs whose story names a time of day leave at a time that fits it: the morning mail in the morning, the eye surgeon
   before his 7 a.m. clinic, tonight's fish before tonight, this afternoon's deal before the afternoon */
const ARCH_WINDOW={doctor:[300,540], priest:[420,1080], vip_ceo:[360,840], catch:[420,1050], chef:[420,1050], band:[420,1140], mail:[300,720], rosa:[300,660], vip_celeb:[240,480], sail:[360,1020], election:[420,1140], divers:[420,960]};
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function timeFits(st, L){ if(!L) return L; return L.filter(j=>{ const w=ARCH_WINDOW[j.arch]; if(!w || j.regular || j.realtime || j.urgent || j.dep==null || j.network) return true; const m=j.dep%1440; return m>=w[0] && m<=w[1]; }); });
/* job briefs don't quote people who are gone ("Dez recommends flying with the vents open" while Dez is in prison) */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function goneInBriefs(st, L){ if(!L) return L; const gone=[['dez','Dez'],['mari','Mari']].filter(([k])=>castGone(st,k) || (k==='dez' && st.story.done.CR11 && !st.story.done.CR12)).map(x=>x[1]); if(!gone.length) return L;
  const rx=new RegExp('\\b('+gone.join('|')+')\\b'); const fix=p=>typeof p!=='string'?p:p.split(/(?<=[.!?]["”]?)\s+/).filter(x=>!rx.test(x)).join(' ');
  for(const j of L){ if(j.kind==='story' || j.special || !Array.isArray(j.paras)) continue; j.paras=j.paras.map(fix).filter(Boolean); } return L; });
/* journal entries don't show the faces of people who are gone */
(function(){ const base=addJournal; addJournal=function(st, title, text, chars, kind, grade){ try{ if(Array.isArray(chars) && typeof castGone==='function') chars=chars.filter(k=>!castGone(st,k) && !(k==='dez' && st.story && st.story.done.CR11 && !st.story.done.CR12)); }catch(_){} return base.call(this, st, title, text, chars, kind, grade); }; })();
/* metric units also cover what other screens add after the first pass (the cargo waybill, sheets, cards) */
AFTER_RENDER.push(function metricLast(){ try{ if(!uiP().metric || typeof toMetric!=='function') return; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const L=[]; while(w.nextNode()) L.push(w.currentNode); L.forEach(n=>{ const p=n.parentElement; if(p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return; if(/\d\s?(lb|gal)\b/.test(n.nodeValue)) n.nodeValue=toMetric(n.nodeValue); }); }catch(_){} });
(function(){ const conv=n=>{ try{ if(!S.st || !uiP().metric || typeof toMetric!=='function') return; const p=n.parentElement; if(!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.tagName)) return; if(/\d\s?(lb|gal)\b/.test(n.nodeValue)) n.nodeValue=toMetric(n.nodeValue); }catch(_){} };
  try{ new MutationObserver(ms=>{ for(const m of ms){ m.addedNodes.forEach(nd=>{ if(nd.nodeType===3) conv(nd); else if(nd.nodeType===1){ const w=document.createTreeWalker(nd, NodeFilter.SHOW_TEXT); while(w.nextNode()) conv(w.currentNode); } }); if(m.type==='characterData') conv(m.target); } }).observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(_){} })();
/* after an ending, the People list says what the epilogue says ("Your handler. You wear her wire." stops once it's over) */
(function(){ const base=personStatus; personStatus=function(st, k){ const s=base.apply(this, arguments); const c=crime(st), e=c.ending; if(!e) return s; const f=flagsOf(st), d=st.story.done||{};
  if(k==='mari'){ if(f.mari||f.mariBooks) return {kingpin:'Runs the logistics. No kids in the back, ever.', witness:'Testified too. Runs a flight school in Florida under another name.', ghost:'Found the books balanced and a note that said "Sorry."', home:'Runs Coral Wing again. You fly the Monday mail.', walk:'Back on the Juliana mail run. Never asks where you went.'}[e]||s;
    if(d.CR13) return e==='ghost'?(f.dezFree?'Wrote to the hangar for a year. Dez kept the postcards.':'Wrote to the hangar for a year. Nobody read it.'):'Sends a postcard once a year from somewhere cold.'; return s; }
  if(k==='dez' && !f.dezFree && !f.dezJail) return 'Never left the hangar. Still won\'t let anyone else touch the coffee machine.';
  if(k==='dez' && f.dezFree) return (e==='kingpin'||e==='home')?'Runs your hangar. Still calls you "rookie".':e==='witness'?'Says he\'s never heard of you.':'Still fixes Coral Wing\'s Cessnas.';
  if(k==='tico'){ if(f.ticoRan) return 'Flies crop dusters in Belize now.'; if(f.ticoHidden) return 'Flies freight out of Cayman Brac under another name.'; return s; }
  if(k==='hartwell' && d.CR14) return f.hartwellSafe?'Dives the reefs off Mustique again.':'His foundation closed. Nobody has seen him since.';
  if(k==='medina') return f.medinaBurned?'In a Florida prison. Says it was you.':f.medinaAlly?(e==='kingpin'?'Kept his half for a year. Then he wanted yours.':'Took the Caribbean after you left. Kept it a year.'):f.medinaDeal?'Never asked for his fifty thousand back.':e==='kingpin'?'Works for you now. Neither of you says it out loud.':'Moved to Panama.';
  if(k==='castillo' && e==='walk') return 'Arrested two years later, for something else.';
  if(k==='reyes' && ['walk','ghost'].includes(e)) return 'Closed her file on you. Keeps a copy at home.';
  if(k==='reyes' && e==='home') return (f.informant||f.reyesTalked) ? 'Deputy director now. Lists you as a source, nothing more.' : 'Still has your photo on a whiteboard, with a question mark.';
  return s; }; })();
/* the manifest names the people the brief names: Mrs. Baptiste is in seat 1A on her own charter, and the honeymooners are
   the honeymooners, not two strangers */
(function(){ const base=makeManifest; makeManifest=function(job){ const M=base.apply(this, arguments); try{ if(M && ['horses','medevac_jet','rig'].includes(job.arch)) M.forEach((p,i)=>{ if(p.trait==='kid'||p.trait==='photo'||p.trait==='vip') p.trait=i%2?'sleeper':'business'; }); if(!M || !M.length || !job.client) return M;
  const c=String(job.client).replace(/\s*\(.*\)\s*$/,'').replace(/^((?:Dr\.|Mr\.|Mrs\.|Ms\.|Captain|Father|Chef)?\s*[A-ZÀ-Ý][^\s,]*(?: [A-ZÀ-Ý][^\s,]*){0,2}), [a-z][\w ]+$/,'$1').trim();
  if(/^(The |Clinic|Post office|Restaurant|Airline|Caribbean |Name withheld|Island |Sea turtle|Your |A |An )/i.test(c) || /,/.test(c) || /\b(club|team|family|party|orchestra|school|crew|office|center|station|trust|fund|studio|group|energy|divers|radio|bloodstock|council|store|market|fishermen|observatory|maintenance|medical|airways|airlines|cargo|logistics|FM)\b/i.test(c)) return M;
  const pair=c.match(/^(.+?)\s+(?:&|and)\s+(.+?)\s+(\S+)$/); if(pair && M.length>=2){ M[0].name=`${pair[1]} ${pair[3]}`; M[1].name=`${pair[2]} ${pair[3]}`; return M; }
  if(/^[A-ZÀ-Ý][^\s,]*( [A-ZÀ-Ý][^\s,]*){1,3}$/.test(c)) M[0].name=c; }catch(_){} return M; }; })();
/* nothing is offered out of a runway it can't use: no A330 charter out of St. Barth's 2,119 ft or a 737 out of Statia */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function departureFits(st, L){ if(!L) return L; return L.filter(j=>{ if(j.kind==='story' || j.kind==='check' || j.special || !AC[j.ac] || !AP[j.from]) return true; try{ return apOk(st, j.from, j.ac); }catch(_){ return true; } }); });
/* a story choice that costs money needs the money: dirty cash can cover the gap (lawyers take cash), otherwise the choice
   is shown as out of reach instead of pushing you into overdraft or a "Mari bails you out" rescue */
function choiceCost(o){ return (o && o.cash<0) ? -o.cash : 0; }
function choiceShort(st, o){ const need=choiceCost(o); if(!need) return 0; const have=Math.max(0,st.cash)+Math.max(0,crime(st).dirty||0); return Math.max(0, need-have); }
window.addEventListener('click', e=>{ const b=e.target.closest('[data-act="crime-choose"]'); if(!b || !S.st || !S.st.last) return; const st=S.st; const m=CRIME.find(x=>x.id===st.last.job.story); if(!m||!m.choice) return; const o=m.choice.opts[Number(b.dataset.i)]; const need=choiceCost(o); if(!need) return;
  if(choiceShort(st,o)>0){ e.stopImmediatePropagation(); e.preventDefault(); toast(`You need ${money(need)} for that, in cash or dirty cash.`); return; }
  const gap=need-Math.max(0,st.cash); if(gap>0){ const c=crime(st); c.dirty-=gap; move(st, gap, 'Network', 'Dirty cash put toward it'); } }, true);
(function(){ const T=typeof crimeChoiceHTML==='function'?crimeChoiceHTML:null; if(!T) return; crimeChoiceHTML=function(st){ const h=T.apply(this, arguments); try{ const m=CRIME.find(x=>x.id===st.last.job.story); if(!h || !m || !m.choice) return h; const t=document.createElement('template'); t.innerHTML=h;
  t.content.querySelectorAll('[data-act="crime-choose"]').forEach(b=>{ const o=m.choice.opts[Number(b.dataset.i)]; if(choiceShort(st,o)>0 && !b.disabled){ b.disabled=true; b.title=`Needs ${money(choiceCost(o))}`; b.insertAdjacentHTML('beforeend',` <small>(needs ${money(choiceCost(o))})</small>`); } }); return t.innerHTML; }catch(_){ return h; } }; })();
/* the manual landing choices use the same fpm bands the game grades with (they said 100/200/350/600 while Standard grades 110/220/450) */
(function(){ if(typeof LANDING==='undefined') return; const T=()=>{ const d=(typeof diff==='function')?diff():'standard'; return d==='expert'?[80,170,320]:d==='casual'?[130,260,600]:[110,220,450]; };
  Object.defineProperty(LANDING.butter,'n',{configurable:true,get(){ return `Butter (under ${T()[0]} fpm)`; }});
  Object.defineProperty(LANDING.smooth,'n',{configurable:true,get(){ const t=T(); return `Smooth (${t[0]}–${t[1]} fpm)`; }});
  Object.defineProperty(LANDING.firm,'n',{configurable:true,get(){ const t=T(); return `Firm (${t[1]}–${t[2]} fpm)`; }});
  Object.defineProperty(LANDING.hard,'n',{configurable:true,get(){ return `Hard (${T()[2]} fpm or more)`; }}); })();
/* electrical failure wording: turbine aircraft have starter-generators, not an alternator and ammeter */
(function(){ try{ const E=SCEN.electrical; if(!E) return; const base={text:E.text, book:E.book.slice()};
  const turb=()=>{ const st=S&&S.st; const j=st&&((st.active&&st.active.job)||(st.last&&st.last.job)); const a=j&&AC[j.ac]; return !!a && (a.cls==='turbo'||a.cls==='jet'||j.ac==='PC6'); };
  const sw=t=>t.replace(/alternator warning comes on and the ammeter shows a discharge/,'generator warning comes on and the load meter drops to zero').replace(/Reset the alternator/,'Reset the generator');
  Object.defineProperty(E,'text',{get(){ return turb()?sw(base.text):base.text; }, configurable:true});
  Object.defineProperty(E,'book',{get(){ return turb()?base.book.map(sw):base.book; }, configurable:true}); }catch(_){} })();
/* rough engine in a twin (the Goose): you still have the other engine, so the single-engine glide advice doesn't fit */
(function(){ try{ const E=SCEN.rough_engine; if(!E) return; const base=E.book.slice();
  const twin=()=>{ const st=S&&S.st; const j=st&&((st.active&&st.active.job)||(st.last&&st.last.job)); return !!j && (['GOOSE','DC3','DHC6','KA350','DA62'].includes(j.ac) || (AC[j.ac]&&AC[j.ac].cls==='twin')); };
  Object.defineProperty(E,'book',{get(){ return twin() ? [`Fly the airplane first: hold blue line (Vyse), keep it straight with rudder and trim.`, `Run the rough-engine checklist on the sick engine: mixture, fuel selector and magnetos. If it gets worse, shut it down and feather it.`, base[2], `Plan your arrival for one engine: a longer runway, a wider pattern and no go-around if you can help it.`] : base; }, configurable:true}); }catch(_){} })();
/* London, Paris, New York, Chicago, Atlanta: no island errands there (yacht crews, dive shops, coastline surveys, steel bands, turtle releases) */
const FAR_OK=new Set(['mainland','airline','aog','vip_ceo','vip_celeb','celebrity','medevac_jet','ferry','lost']);
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function farAwayJobs(st, L){ if(!L) return L; const out=L.filter(j=>{ if(j.lesson || (j.kind!=='gen' && !j.network)) return true; const far=[j.from,j.to].some(k=>AP[k]&&AP[k].r==='LONG'); return !far || (!j.network && FAR_OK.has(j.arch)); });
  /* at a long-haul airport, top the board up with work that belongs there, so you're not stranded */
  if(AP[st.loc] && AP[st.loc].r==='LONG' && typeof makeJob==='function'){ const pool=ARCH.filter(a=>FAR_OK.has(a.id) && a.id!=='airline' && (typeof archOk!=='function' || archOk(st,a))); for(let t=0;t<30 && out.filter(j=>j.kind==='gen').length<5 && pool.length;t++){ try{ const j=makeJob(st, pool[t%pool.length], false); const w=ARCH_WINDOW[j&&j.arch]; if(j && w && j.dep!=null && !j.urgent && ((j.dep%1440)<w[0] || (j.dep%1440)>w[1])) continue; if(j && j.to!==st.loc && !out.some(x=>x.to===j.to && x.arch===j.arch)) out.push(j); }catch(_){} } }
  return out; });
/* city names take "in", and the long-haul airports read as their city ("in JFK" -> "in New York") */
const PLACE_CITY=['Atlanta','Paris','Amsterdam','Madrid','Belize City','Panama City','New York','Chicago','London','Teterboro','Miami','Fort Lauderdale','West Palm Beach','Key West','Cancún','Liberia','San Juan','Santo Domingo','Kingston','Montego Bay','Punta Cana','Puerto Plata','La Romana','Castries','Vieux Fort','Nassau','Freeport'];
const PLACE_ALIAS={"JFK":'New York',"O'Hare":'Chicago',"Gatwick":'London'};
function placeTidyText(t){ if(typeof t!=='string') return t; t=t.replace(/\bTortola \(Beef Island\)/g,'Tortola').replace(/\bCeiba \(Roosevelt Roads\), Puerto Rico\b/g,'Ceiba').replace(/\b(New York|Chicago|London) \((JFK|O'Hare|Gatwick)\)/g,'$1').replace(/\b(?:Florida|New Jersey|Mexico|Costa Rica|Bahamas|Turks & Caicos|Dominican Republic|Jamaica|Puerto Rico|St Lucia) \((?![A-Z0-9]{4}\))([^)]+)\)/g,'$1'); t=t.replace(/(^|[^(])\bBeef Island\b(?!\))/g,'$1Tortola').replace(/\bin Tortola\b/g,'on Tortola');
  t=t.replace(/\b(on|in) (JFK|O'Hare|Gatwick)\b/g,(m,p,a)=>'in '+PLACE_ALIAS[a]);
  for(const c of PLACE_CITY) t=t.replace(new RegExp('\\bon '+c.replace(/[.']/g,'\\$&')+'\\b','g'),'in '+c);
  t=t.replace(/([A-ZÀ-Þ][\wÀ-ÿ'’.–-]*(?: [A-ZÀ-Þ][\wÀ-ÿ'’.–-]*)*) (Intl|International|Airport) in ([A-ZÀ-Þ][\wÀ-ÿ'’-]*(?: [A-ZÀ-Þ][\wÀ-ÿ'’-]*)*)/g,(m,x,k,y)=>x.indexOf(y)===0?x+' '+k:m);
  t=t.replace(/\b(Arecibo|Aguadilla|Mayagüez|Ponce|Barahona|Samaná|Santiago|Ocho Rios|Port Antonio|Placencia|Roseau|Marie-Galante), (?:Puerto Rico|Dominican Republic|Jamaica|Belize|Dominica|Guadeloupe)\b/g,'$1');
  return t; }
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function placeTidy(st, L){ if(!L) return L; for(const j of L){ j.title=placeTidyText(j.title); j.client=placeTidyText(j.client); if(Array.isArray(j.paras)) j.paras=j.paras.map(placeTidyText); } return L; });
/* island errands that only fit some places */
const CRICKET_C=new Set(['SXM','AIA','KNA','ATG','MSR','DMA','LCA','BRB','VCT','GRD','TTO','VIR','VGB','JAM','CYM','TCA','BHS','GBR']);
const CITY_HOSPITAL=new Set(['TJSJ','TJIG','MDSD','MDJB','MDST','MKJP','MKTP','MKJS','MYNN','MYGF','TTPP','TBPB','TFFR','TFFF','MWCR','MBPV','TNCC','TNCA','TLPC']);
function shortPlace(code){ const s=String((AP[code]&&AP[code].isl)||code); if(/^(Tortola|Ceiba) \(/.test(s)) return s.replace(/ \(.*$/,''); const m=s.match(/\(([^)]+)\)/); return (m?m[1]:s.split(',')[0]).trim(); }
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function islandErrands(st, L){ if(!L) return L; return L.filter(j=>{
  if(j.arch==='cricket'){ const ok=[j.from,j.to].every(k=>AP[k]&&CRICKET_C.has(AP[k].c)); if(!ok) return false;
    const raw=AP[j.from].isl, sh=shortPlace(j.from); if(raw!==sh){ const fix=t=>typeof t==='string'?t.split(raw+' cricket').join(sh+' cricket'):t; j.client=fix(j.client); if(Array.isArray(j.paras)) j.paras=j.paras.map(fix); } }
  if(j.arch==='medevac_jet'){ const big=k=>CITY_HOSPITAL.has(k) || (AP[k]&&['FL','LONG'].includes(AP[k].r)) || ['MMUN','MPTO'].includes(k); if(!big(j.to) || big(j.from)) return false; }
  if(j.kind==='gen' && !j.network && !j.urgent && !j.airline && !j.lesson && (j.pax||0)>0 && j.dep!=null && !['medevac_jet','crewswap','airline','rig'].includes(j.arch)){ const m=((j.dep%1440)+1440)%1440; if(m>=1380 || m<330) return false; }
  { const CAP={catch:250,chef:250,priest:120,vet:150,mail:200,radio:300,turtle:200,school:250,kite:300,band:250,divers:350,doctor:300}; const cap=CAP[j.arch]; if(cap && !j.regular && !j.local && AP[j.from] && AP[j.to] && distNm(AP[j.from],AP[j.to])>cap) return false; }
  if(['chef','catch','school'].includes(j.arch) && j.dep!=null){ const arr=(j.dep+(j.est||0))%1440; if(arr>(j.arch==='school'?690:1080) || arr<300) return false; }
  if(j.arch==='rosa'){ const a=AP[j.to]; if(!a || a.r!=='VI' || (j.dep!=null && ((j.dep%1440)>=660 || (j.dep%1440)<330))) return false; }
  if(j.arch==='aog'){ const a=AP[j.to]; if(!a || a.water || longestRwy(a)<5000) return false; }
  if(!j.network && !j.lesson && j.dep!=null && ['TFFJ','TNCS'].some(k=>k===j.from||k===j.to) && (isNight(j.dep) || isNight(j.dep+(j.est||30)))) return false;
  if(j.arch==='radio'){ const a=AP[j.to]; if(!a || ['FL','CAM','LONG'].includes(a.r) || CITY_HOSPITAL.has(j.to)) return false; j.client=`Radio ${shortPlace(j.to)}`;
    if(!CRICKET_C.has(a.c) && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace('no cricket commentary', ['PRI','DOM'].includes(a.c)?'no baseball scores':'no football commentary'):p); }
  if(j.arch==='medical'){ const a=AP[j.to]; if(!a || ['FL','CAM','LONG'].includes(a.r) || CITY_HOSPITAL.has(j.to)) return false; }
  return true; }); });
/* story and special flights get the same time-of-day weather names as the job board ("Classic trade-wind night" at 9 PM) */
(function(){ if(typeof storyJob!=='function' || typeof GEN_JOB_STEPS==='undefined') return; const step=GEN_JOB_STEPS.find(f=>f.name==='calmLabel'); if(!step) return; const base=storyJob; storyJob=function(){ const j=base.apply(this, arguments); try{ if(j && j.wx && j.dep!=null) step(S.st, [j]); }catch(_){} return j; }; })();

/* New Game+ promises bigger network pay (+50%): honour it */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function ngNetPay(st, L){ if(!L) return L; const c=crime(st); if(!c.ng) return L; for(const j of L){ if(j.network && !j.ngPay){ j.ngPay=1; j.pay=Math.round(j.pay*1.5/10)*10; } } return L; });

/* passenger manifests that fit the flight: no duplicate names, no kids on a proposal or with the cricket team */
(function(){ const base=makeManifest; makeManifest=function(job){ const M=base.apply(this, arguments); try{ if(!M) return M; const seen=new Set(); M.forEach((p,i)=>{ let n=p.name, k=0; while(seen.has(n) && k<20){ n=`${NAMES.first[(hashStr(job.id+i+k)%NAMES.first.length)]} ${p.name.split(' ').slice(-1)[0]}`; k++; } p.name=n; seen.add(n); });
  const adults={proposal:['photo','nervous'],honeymoon:['photo','sleeper','nervous'],cricket:['sleeper','nervous','photo','business'],team:['sleeper','nervous','photo'],vip_ceo:['business','vip','nervous'],doctor:['business','sleeper'],film:['photo','business'],surveyor:['photo','business'],sail:['sleeper','nervous','photo'],kite:['photo','sleeper','nervous']}[job.arch];
  if(adults) M.forEach((p,i)=>{ if(!adults.includes(p.trait)) p.trait=adults[i%adults.length]; });
  if(job.arch==='school') M.forEach((p,i)=>{ p.trait = i<2 ? 'business' : (p.trait==='business'||p.trait==='elder'||p.trait==='vip') ? 'kid' : p.trait; }); }catch(_){} return M; }; })();
/* prose never shows a bare airport code: "BUSTED at TQPF", "You landed at TJIG instead of TJSJ", "You're now at TNCM." */
function codeTidy(t){ if(typeof t!=='string' || typeof AP==='undefined') return t; const codes=[...new Set((t.match(/\b[A-Z]{4}\b/g)||[]).filter(k=>AP[k]))]; if(!codes.length) return t;
  const nm=k=>{ try{ return (typeof placeName==='function'?placeName(k):AP[k].isl)||AP[k].n; }catch(_){ return AP[k].n; } };
  const clash=k=>codes.some(b=>b!==k && nm(b)===nm(k));
  return t.replace(/\b[A-Z]{4}\b/g, k=>AP[k] ? (clash(k) ? AP[k].n : nm(k)) : k); }
if(typeof AFTER_RESULT!=='undefined') AFTER_RESULT.push(function noteCodes(st){ const o=st&&st.last&&st.last.out; if(o && Array.isArray(o.notes)) o.notes=o.notes.map(n=>placeTidyText(codeTidy(n))); });
(function(){ if(typeof toast!=='function') return; const base=toast; toast=function(m){ return base.call(this, typeof m==='string'?placeTidyText(codeTidy(m)):m, ...[].slice.call(arguments,1)); }; })();
(function(){ if(typeof addJournal!=='function') return; const base=addJournal; addJournal=function(st, title, text, ...rest){ const t=x=>typeof x==='string'?placeTidyText(codeTidy(x)):x; return base.call(this, st, t(title), t(text), ...rest); }; })();
/* a checkout or one of Mari's lessons carries Mari, not a paying stranger: no manifest, no comfort score */
(function(){ if(typeof makeManifest!=='function') return; const base=makeManifest; makeManifest=function(job){ if(job && (job.arch==='checkout' || job.checkout || job.lesson)) return null; return base.apply(this, arguments); }; })();
if(typeof AFTER_RESULT!=='undefined') AFTER_RESULT.push(function noComfortForMari(st, job){ if(!job || !(job.arch==='checkout' || job.checkout || job.lesson)) return; const o=st.last&&st.last.out; if(o && Array.isArray(o.notes)) o.notes=o.notes.filter(n=>!/^Passenger comfort:|^Bonus objective (met|missed): Keep the cabin happy/.test(n)); });
(function(){ if(typeof phonePush!=='function') return; const base=phonePush; phonePush=function(m){ if(m && typeof m.text==='string') m=Object.assign({}, m, {text:placeTidyText(codeTidy(m.text))}); return base.apply(this, [m, ...[].slice.call(arguments,1)]); }; })();
/* the airliner chapters say "737" and Keys to the Jet teaches the Vision Jet: when you fly them in an A320/A321 or the CJ4,
   the words follow the airplane you're actually in */
function storyAcNow(id){ try{ const st=S.st; if(!st) return null; const kept=st.story&&st.story.acUsed&&st.story.acUsed[id]; const isDone=!!(st.story&&st.story.done&&st.story.done[id]); if(kept && isDone && !(st.active&&st.active.job&&st.active.job.story===id)) return kept; const flown=isDone && (st.log||[]).find(l=>l.story===id && l.kind==='story'); if(flown && flown.ac && !(st.active&&st.active.job&&st.active.job.story===id)) return flown.ac; const a=st.active&&st.active.job; if(a && a.story===id) return a.ac; const l=st.last&&st.last.job; if(l && l.story===id) return l.ac;
  const m=STORY.find(x=>x.id===id); const L=m&&typeof storyAircraft==='function'?storyAircraft(st,m):[]; return L[0]||null; }catch(_){ return null; } }
const AIRBUS_SHORT={A320:'A320', A321:'A321'};
function swap737(id, t){ if(typeof t!=='string') return t; const ac=storyAcNow(id), n=AIRBUS_SHORT[ac]; t=t.replace(/is twenty-two years old and smells/,'has had three owners in five years and smells'); return n ? t.replace(/\b737\b/g, n) : t; }
['CR14','CR15','CRB'].forEach(id=>{ try{ briefDyn(id, (f,B)=>B.map(t=>swap737(id,t))); }catch(_){}
  try{ ['good','ok','bad'].forEach(k=>outDyn(id, k, (f,t)=>swap737(id,t))); }catch(_){}
  try{ if(PRO[id]) proDyn(id, (f,P)=>P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2?swap737(id,y):y):x)); }catch(_){} });
(function(){ if(typeof storyJob!=='function') return; const base=storyJob; storyJob=function(st, m, ac){ const j=base.apply(this, arguments); try{ if(j && j.story==='CR5' && j.ac==='CJ4') j.teachStory=[`The CJ4 is a pressurized twin jet. Climb into the 30s, start down early: jets don't slow down or descend like a Cessna. Approach at about ${typeof vappOf==='function'&&vappOf('CJ4')||115} knots.`];
  if(j && ['CR14','CR15','CRB'].includes(j.story) && AIRBUS_SHORT[j.ac] && Array.isArray(j.paras)) j.paras=j.paras.map(t=>typeof t==='string'?t.replace(/\b737\b/g, AIRBUS_SHORT[j.ac]):t); }catch(_){} return j; }; })();
try{ outDyn('CR5','good',(f,t)=>storyAcNow('CR5')==='CJ4' ? t.replace('before the engine spools down','before the engines spool down') : t); }catch(_){}
try{ proDyn('CR7',(f,P)=>storyAcNow('CR7')==='CJ4' ? P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?y.replace('You start the engine before','You start the engines before'):y):x) : P); }catch(_){}
try{ ['good','ok','bad'].forEach(k=>outDyn('CR9',k,(f,t)=>storyAcNow('CR9')==='SF50' ? t.replace('before the engines have spooled down','before the engine has spooled down') : t)); }catch(_){}
function plu(n, w, p){ return `${n} ${n===1?w:(p||w+'s')}`; }
(function(){ if(typeof txn!=='function') return; const base=txn; txn=function(st, amt, cat, memo){ return base.call(this, st, amt, cat, typeof memo==='string'?codeTidy(memo):memo); }; })();
/* strips with no runway lights (and the seaplane water) are daylight-only in real life: no legit work lands or leaves there after dark.
   (Network night drops at an unlit strip are the point of a night drop, so they stay.) */
const DAY_ONLY=new Set(['TFFJ','TNCS','TAPH','TRPG','TVSU','TGPZ','TJCP','TUPW','TUPA','MYES','MZPL','TDCF','TVSM','TFFM']);
function dayOnlyAp(k){ return DAY_ONLY.has(k) || !!(AP[k] && AP[k].water); }
GEN_JOB_STEPS.push(function unlitStrips(st, L){ if(!Array.isArray(L)) return L; return L.filter(j=>{ if(!j || j.network || j.kind==='story' || j.dep==null) return true;
  const est=j.est || (typeof plan==='function' ? (plan(j).est||0) : 0); const to=j.local?j.from:j.to;
  if(dayOnlyAp(j.from) && isNight(j.dep%1440)) return false; if(dayOnlyAp(to) && isNight((j.dep+est)%1440)) return false; return true; }); });
/* nothing on the board is over the airplane's max weight: trim spare cargo, and if the people alone (with fuel) are too heavy, it isn't offered */
GEN_JOB_STEPS.push(function underMaxWeight(st, L){ if(!Array.isArray(L) || typeof plan!=='function') return L; return L.filter(j=>{ if(!j || j.kind==='story') return true; let p; try{ p=plan(j); }catch(_){ return true; } if(!(p.over>0)) return true;
  if((j.cargo||0)>0){ j.cargo=Math.max(0, Math.floor(((j.cargo||0)-p.over-10)/5)*5); try{ p=plan(j); }catch(_){ return true; } } return !(p.over>0); }); });
/* the load sheet never offers a load the airplane can't lift with this trip's fuel */
(function(){ if(typeof loadOpts!=='function' || typeof plan!=='function') return; const base=loadOpts;
  const overWith=(job, cargo)=>{ try{ return plan(Object.assign({}, job, {cargo})).over||0; }catch(_){ return 0; } };
  loadOpts=function(job){ const L=base.apply(this, arguments); const cb=job.cargoBase!=null?job.cargoBase:(job.cargo||0);
    return L.filter(o=>{ if(o.heavy) return overWith(job, cb+350)<=0; if(o.add) return overWith(job, cb+o.add)<=0; return true; }); };
  const pick=loadPick; loadPick=function(k){ pick.apply(this, arguments); const a=S.st&&S.st.active, job=a&&a.job; if(!job||job.load!=='heavy') return; let over=overWith(job, job.cargo); if(over>0){ job.cargo=Math.max(job.cargoBase||0, Math.floor((job.cargo-over-20)/10)*10); save(); S.keepScroll=true; render(); } };
})();
/* the cruise ship's sailing time follows when you actually get there */
GEN_JOB_STEPS.push(function shipSails(st, L){ if(!Array.isArray(L)) return L; for(const j of L){ if(!j || j.arch!=='crewswap' || !Array.isArray(j.paras) || j.dep==null) continue; const est=j.est||(typeof plan==='function'?(plan(j).est||0):0); const arr=(j.dep+est)%1440;
  const when = arr<300 ? 'at six this morning' : arr<960 ? 'at six' : arr<1260 ? 'at midnight' : 'at dawn'; j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/ at six, with or without them/, ` ${when}, with or without them`):p); } return L; });
(function(){ if(typeof echoFor!=='function') return; const base=echoFor; echoFor=function(st,id){ const e=base.apply(this, arguments); return (typeof e==='string' && ['CR14','CR15','CRB'].includes(id)) ? swap737(id, e) : e; }; })();
/* one plane, one name: "Name it" in the hangar and the name box in aircraft history are the same name */
(function(){ const A=ACH.find(a=>a.id==='sx_name'); if(A) A.t=s=>!!((s.w&&s.w.ac&&Object.values(s.w.ac).some(h=>h&&h.nick)) || (s.w&&s.w.r5&&s.w.r5.names&&Object.values(s.w.r5.names).some(Boolean)));
  if(typeof planeName==='function'){ const base=planeName; planeName=function(k){ const n=S.st&&r5().names[k]; if(n) return base(k); let h=null; try{ h=S.st&&S.st.w&&S.st.w.ac&&S.st.w.ac[k]; }catch(_){} return h&&h.nick ? `${h.nick} (${(AC[k]||{}).n||k})` : base(k); }; }
  document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-name-ok"]'); if(!b||!S.st) return; setTimeout(()=>{ try{ const k=b.dataset.id, n=r5().names[k]; const h=acHist(k); if(h) { if(n) h.nick=n; else delete h.nick; save(); } }catch(_){} }, 0); });
  document.addEventListener('change', e=>{ const i=e.target.closest('.w-nick'); if(!i||!S.st) return; try{ const v=i.value.trim().slice(0,24); if(v) r5().names[i.dataset.id]=v; else delete r5().names[i.dataset.id]; save(); }catch(_){} });
})();
(function(){ const A=ACH.find(a=>a.id==='cx_jet'); if(A) A.d='Fly Castillo\'s jet in Keys to the Jet.'; })();
(function(){ if(typeof acName!=='function') return; const base=acName; acName=function(k){ const n=base.apply(this, arguments); if(n) return n; try{ const r=S.st && r5().names[k]; return r ? `"${r}"` : n; }catch(_){ return n; } }; })();
/* Hartwell's jet is the one you flew in Keys to the Jet */
(function(){ const base=phonePush; phonePush=function(m){ try{ if(m && m.pid==='h1' && typeof m.text==='string' && storyAcNow('CR5')==='CJ4') m=Object.assign({}, m, {text:m.text.replace('the Vision Jet','the Citation')}); }catch(_){} return base.apply(this, [m, ...[].slice.call(arguments,1)]); }; })();
/* "keep the cabin happy" needs a cabin: no comfort objective on cargo-only work, network runs or flights with Mari */
GEN_JOB_STEPS.push(function comfortNeedsPax(st, L){ if(!Array.isArray(L)) return L; for(const j of L){ if(j && j.bonus && j.bonus.k==='comfort' && (!(j.pax>0) || j.network || j.lesson || j.arch==='checkout')) j.bonus={k:'butter', amt:j.bonus.amt, text:`Grease it: touch down under 150 fpm`, auto:'fpm'}; } return L; });
/* the story's sense of time follows your calendar: "two years ago" only if it really was */
function agoWords(st){ const d=(st&&st.day)||1; return d<50?'A few weeks ago':d<120?'A few months ago':d<300?'Last year':d<600?'A year ago':'Two years ago'; }
function forWords(st){ const d=(st&&st.day)||1; return d<50?'For weeks':d<120?'For months':d<365?'For most of a year':'For a year'; }
try{ proDyn('CR16', (f,P)=>P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?y.replace(/^Two years ago you were scared/, agoWords(S.st)+' you were scared'):y):x)); }catch(_){}
try{ briefDyn('CR13', (f,B)=>B.map(t=>typeof t==='string'?t.replace(/^For a year you've been stacking/, forWords(S.st)+" you've been stacking"):t)); }catch(_){}
(function(){ if(typeof BEATS==='undefined' || !Array.isArray(BEATS.CR16)) return; BEATS.CR16=BEATS.CR16.map(b=>Array.isArray(b)&&typeof b[2]==='string'&&/Two years ago a box/.test(b[2]) ? [b[0], b[1], ()=>b[2].replace('Two years ago a box', agoWords(S.st)+' a box')] : b); })();
(function(){ if(typeof proFor!=='function') return; const base=proFor; proFor=function(id){ const P=base.apply(this, arguments); if(id!=='CR16' || !Array.isArray(P)) return P; return P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?y.replace(/^Two years ago you were scared/, agoWords(S.st)+' you were scared'):y):x); }; })();
/* jobs added after the board is built (the Starling trip, jobs for the plane loaded in MSFS) get the same place-name tidy */
(function(){ if(typeof ensureJobs!=='function') return; const base=ensureJobs; ensureJobs=function(st){ const r=base.apply(this, arguments); try{ for(const j of (st&&st.jobs)||[]){ if(j._tidy) continue; j.title=placeTidyText(j.title); j.client=placeTidyText(j.client); if(Array.isArray(j.paras)) j.paras=j.paras.map(placeTidyText); j._tidy=1; } }catch(_){} return r; }; })();
/* an island-reputation key ("Florida (Miami)", "Aguadilla, Puerto Rico", "Tortola (Beef Island)") as a name you'd say, and "On" or "In" for it */
function islSay(isl){ const s=String(isl||''); if(/^Tortola \(/.test(s)) return 'Tortola'; if(/^(New York|Chicago|London) \(/.test(s)) return s.replace(/ \(.*$/,''); return s.replace(/^([^(,]+) \([^)]*\), .*$/,'$1').replace(/^.*\((.*)\)$/,'$1').replace(/^([^,(]+), .*$/,'$1'); }
function islPrep(isl){ const s=String(isl||''), n=islSay(s); if(typeof PLACE_CITY!=='undefined' && PLACE_CITY.includes(n)) return 'In'; if(/^Tortola \(|^(Bahamas|Turks & Caicos) \(|^(Marie-Galante|Cozumel)\b|\(Cozumel\)/.test(s)) return 'On'; return /[(,]/.test(s)?'In':'On'; }
/* no jobs across town: San Juan to San Juan, Kingston to Kingston, Santo Domingo to Santo Domingo, Dominica to Roseau */
function sameTownPair(a,b){ if(!AP[a]||!AP[b]||a===b) return false; const n=k=>placeName(k).replace(/, .*$/,''); return n(a)===n(b) || ['TDCF|TDPD','TDPD|TDCF'].includes(a+'|'+b); }
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function noCrossTown(st, L){ if(!L) return L; return L.filter(j=>!j || j.kind==='story' || j.local || j.special || j.followup || !sameTownPair(j.from, j.to)); });
/* the Gazette names the airliner Hartwell boarded: the one you flew him in, not always a 737 */
if(typeof GAZETTE!=='undefined' && GAZETTE.CR14){ const g14=GAZETTE.CR14; GAZETTE.CR14=f=>g14(f).map(t=>swap737('CR14',t)); }
/* scenes that happen after a story landing wait until the landing scene, the choice and "Chapter complete" have played (they used to play first, so "the ramp is empty again" came before "you grease it onto runway 10") */
function afterAftermath(job, res, fn){ const key=job.id+':'+(job.accepted||'')+':'+(res&&res.score); let clear=0, n=0;
  const tick=()=>{ n++; try{ const st=S.st; const c=st&&crime(st); const seen=(S._aftPlayed&&S._aftPlayed[job.id]) || (c&&c.afterSeen&&c.afterSeen[key]); const busy=document.querySelector('.cut') || (st&&choicePending(st)); if(seen && !busy){ if(++clear>=1){ fn(); return; } } else clear=0; }catch(_){ fn(); return; } setTimeout(tick, n<900?400:3000); };
  setTimeout(tick, 400); }
/* the Miami landing said "every flight for two years" even when the story took a few weeks */
try{ ['good','ok','bad'].forEach(k=>outDyn('CR17', k, (f,t)=>{ const d=(S.st&&S.st.day)||1; const w=d<50?'these last few weeks':d<120?'these last few months':d<365?'this past year':d<600?'for a year and more':'for two years'; return t.replace('Every flight for two years has been heading','Every flight '+w+' has been heading'); })); }catch(_){}
/* Mari's drums held "a year of your cut" even a few weeks in */
(function(){ const fix=P=>P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?y.replace('a year of your cut', (()=>{ const d=(S.st&&S.st.day)||1; return d<50?'weeks of your cut':d<120?'months of your cut':'a year of your cut'; })()):y):x);
  try{ proDyn('CR13', (f,P)=>fix(P)); }catch(_){}
  if(typeof proFor==='function'){ const base=proFor; proFor=function(id){ const P=base.apply(this, arguments); return (id==='CR13' && Array.isArray(P)) ? fix(P) : P; }; } })();
/* no generated job right at the edge of the plane's range ("700 of its 700 nm"): leave a real margin */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function rangeMargin(st, L){ if(!L) return L; return L.filter(j=>{ if(!j || j.kind==='story' || j.local || j.special || j.followup) return true; const a=AC[j.ac]; if(!a||!a.range||!AP[j.from]||!AP[j.to]) return true; return distNm(AP[j.from],AP[j.to]) <= a.range*0.9; }); });
/* the small-plane mail run is for small islands, not Santo Domingo, Fort-de-France or Curaçao */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function mailSmall(st, L){ if(!L) return L; return L.filter(j=>!(j && j.arch==='mail' && (CITY_HOSPITAL.has(j.to) || j.to==='TNCM' || (AP[j.to] && /^(USA|MEX|PAN|COL|VEN|CRI|HND|GTM|FRA|NLD|GBR|CAN|DEU|ESP)$/.test(AP[j.to].c||''))))); });

(function(){ if(typeof playAftermath!=='function') return; const base=playAftermath; playAftermath=function(){ try{ const L=S.st&&S.st.last; if(L&&L.job){ S._aftPlayed=S._aftPlayed||{}; S._aftPlayed[L.job.id]=1; } }catch(_){} return base.apply(this, arguments); }; })();
(function(){ const o=cutscene; cutscene=function(opts){ try{ const sh=opts&&opts.shots; const m=STORY.find(x=>x.id==='CR5'); if(S._halQ && sh && m){ const i=sh.findIndex(s=>s&&s.card&&s.kicker==='Chapter complete'&&s.title===m.title); if(i>=0){ const q=S._halQ; S._halQ=null; const firstNonOutcome=i; sh.splice(firstNonOutcome,0,...q); } } }catch(_){} return o.apply(this, arguments); }; })();
/* Vivienne's side story can start after Mari or Dez are gone */
try{ briefDyn('VJ1', (f,B)=>{ const st=S.st; if(!st || !castGone(st,'mari')) return B; return B.map(t=>typeof t==='string'?t.replace(`Mari says you're the one who doesn't show off.`, `Everyone on the ramp says you're the one who doesn't show off.`):t); }); }catch(_){}
try{ briefDyn('VJ3', (f,B)=>{ const st=S.st; if(!st || !castGone(st,'dez')) return B; return B.map(t=>typeof t==='string'?t.replace(`"No photos, no tweets, no telling Dez," Vivienne says. "Especially no telling Dez."`, `"No photos, no tweets, no telling anyone," Vivienne says.`):t); }); }catch(_){}
/* Keys to the Jet flown in the CJ4 (Vision Jet unticked in the hangar): the chapter, its recap and Castillo's promise name the jet you actually get */
function swapJet(t){ if(typeof t!=='string' || storyAcNow('CR5')!=='CJ4') return t; return t.replace(/\ba Cirrus Vision Jet\b/g,'a Citation CJ4').replace(/\bCirrus Vision Jet\b/g,'Citation CJ4').replace(/\bA white Vision Jet\b/g,'A white Citation CJ4').replace(/\ba Vision Jet\b/g,'a Citation').replace(/\bVision Jet\b/g,'Citation').replace(/single-engine jet/g,'twin-engine jet'); }
(function(){ try{
  ['CR4','CR5'].forEach(id=>{ const m=STORY.find(x=>x.id===id); if(!m) return;
    ['hook','recap'].forEach(k=>{ const d=Object.getOwnPropertyDescriptor(m,k); if(!d) return; const get=d.get?d.get.bind(m):()=>d.value; Object.defineProperty(m,k,{configurable:true, enumerable:true, get(){ return swapJet(get()); }, set(v){} }); });
    try{ briefDyn(id,(f,B)=>B.map(swapJet)); }catch(_){}
    ['good','ok','bad'].forEach(k=>{ try{ outDyn(id,k,(f,t)=>swapJet(t)); }catch(_){} });
    try{ if(PRO[id]) proDyn(id,(f,P)=>P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?swapJet(y):y):x)); }catch(_){} });
  if(typeof proFor==='function'){ const base=proFor; proFor=function(id){ const P=base.apply(this, arguments); return (['CR4','CR5'].includes(id) && Array.isArray(P)) ? P.map(x=>Array.isArray(x)?x.map((y,i)=>i===2&&typeof y==='string'?swapJet(y):y):x) : P; }; }
  if(typeof CH_GOAL!=='undefined') ['CR5','CR6'].forEach(id=>{ const v=CH_GOAL[id]; if(!v) return; Object.defineProperty(CH_GOAL,id,{configurable:true, enumerable:true, get(){ return v.map(swapJet); }}); });
}catch(_){} })();
(function(){ try{ const a=CRIME_ACTS.find(x=>x.arc==='Fast Money'); if(!a) return; const v=a.tag; Object.defineProperty(a,'tag',{configurable:true, enumerable:true, get(){ return swapJet(v); }, set(_){}}); }catch(_){} })();
/* The Rat flown in the Vision Jet: one engine, not two */
(function(){ try{ const m=STORY.find(x=>x.id==='CR11'); if(!m||!m.choice) return; const fix=t=>typeof t==='string'&&storyAcNow('CR11')==='SF50' ? t.replace('before the engines spool down','before the engine spools down').replace('start the engines again','start the engine again') : t;
  m.choice.opts.forEach(o=>{ let v=o.out; Object.defineProperty(o,'out',{configurable:true, enumerable:true, get(){ return fix(v); }, set(x){ v=x; }}); });
  ['good','ok','bad'].forEach(k=>{ try{ outDyn('CR11',k,(f,t)=>fix(t)); }catch(_){} }); }catch(_){} })();
try{ briefDyn('CR14',(f,B)=>B.map(swapJet)); }catch(_){}
/* real-world licensing: the CJ4 has two engines, so it needs the multi-engine rating as well as the jet type rating,
   and the Citation chapter asks for it the way Keys to the Jet asks for the jet rating */
(function(){ try{ if(AC.CJ4 && Array.isArray(AC.CJ4.req) && !AC.CJ4.req.includes('ME')) AC.CJ4.req=AC.CJ4.req.concat('ME');
  const m=STORY.find(x=>x.id==='CR10'); if(m){ m.req=m.req||{}; m.req.ratings=[...new Set([...(m.req.ratings||[]),'ME'])]; }
  if(typeof LADDER!=='undefined'){ const j=LADDER.find(x=>x[0]==='JET'), e=LADDER.find(x=>x[0]==='ME'); if(j) j[1]='Act 2 · the Vision Jet'; if(e) e[1]='Before the Citation · two engines'; } }catch(_){} })();
/* until the multi-engine checkride is done, "The Citation" still shows the Citation it's about, not the Vision Jet */
(function(){ if(typeof storyAircraft!=='function') return; const base=storyAircraft; storyAircraft=function(st, m){ const L=base.apply(this, arguments); try{ if(m && m.id==='CR10' && st && !st.ratings.ME && st.hangar && st.hangar.CJ4 && L[0]!=='CJ4') return ['CJ4'].concat(L.filter(k=>k!=='CJ4')); }catch(_){} return L; }; })();
/* "Starling II" is Vivienne's new CJ4: it waits for the multi-engine rating, and it's never flown in the Vision Jet she just sold */
(function(){ try{ const m=STORY.find(x=>x.id==='VJ8'); if(m){ m.req=m.req||{}; m.req.ratings=[...new Set([...(m.req.ratings||[]),'JET','ME'])]; }
  const base=storyAircraft; storyAircraft=function(st, mm){ const L=base.apply(this, arguments); return (mm && mm.id==='VJ8') ? L.filter(k=>k==='CJ4') : L; }; }catch(_){} })();
/* follow-ups saved before the grammar fix still said "Declan & Owen Moreno wants you again" */
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ (st.jobs||[]).forEach(j=>{ if(j && typeof j.title==='string' && /( & | and ).* wants you again$/.test(j.title)) j.title=j.title.replace(/ wants you again$/,' want you again'); }); }catch(_){} return r; }; })();
/* "Butter week" asked for under 100 fpm while a butter landing is graded under 110 on Standard (80 Expert, 130 Casual) */
(function(){ if(typeof WEEKLY==='undefined') return; const w=WEEKLY.find(x=>x.id==='butter'); if(!w) return; const T0=()=>{ const d=(typeof diff==='function')?diff():'standard'; return d==='expert'?80:d==='casual'?130:110; };
  Object.defineProperty(w,'d',{configurable:true, enumerable:true, get(){ return `Make 3 butter landings (under ${T0()} fpm).`; }});
  w.test=(c)=>!c.f.watched && (c.fpm!=null ? Math.abs(c.fpm)<T0() : c.f.landing==='butter'); })();
/* a checkride started wherever you were standing: an A320 ATP checkride out of Grand Case's 3,900 ft strip.
   If your airport's runway is too short for the checkride aircraft, you're flown to the nearest one that isn't, for free. */
(function(){ if(typeof checkrideJob!=='function') return; const base=checkrideJob; checkrideJob=function(st, rid, acId){ const a=AC[acId], here=AP[st.loc];
  const fits=k=>{ const p=AP[k]; return p && !p.water && (!p.q || hasRating(st,p.q)) && longestRwy(p)>=a.rwy; };
  if(rid!=='SEA' && a && here && !fits(st.loc)){ let best=null, bd=1e9; for(const k in AP){ if(!fits(k)) continue; const d=distNm(here,AP[k]); if(d<bd){ bd=d; best=k; } }
    if(best){ const from=st.loc; st.loc=best; const j=base.apply(this, [st, rid, acId]); try{ (j.paras=j.paras||[]).unshift(`The runway at ${AP[from].n} is too short for the ${a.n}, so the examiner had you flown over to ${placeName(best)} for the checkride, free of charge.`); }catch(_){} return j; } }
  return base.apply(this, arguments); }; })();
/* the CR10 prologue opened "St. Croix · hotel terrace · that evening" even when you came back for the Citation days after Reyes let you go */
try{ proDyn('CR10', (f,P)=>{ const st=S.st; if(!st) return P; const e=(st.log||[]).find(l=>l.story==='CR9'); const gap=e?(st.day||0)-(e.day||0):0; if(gap<1) return P;
  const when=gap===1?'the next evening':gap<7?'a few days later':'weeks later'; return P.map(s=>Array.isArray(s)&&s[0]==='St. Croix · hotel terrace · that evening' ? [`St. Croix · hotel terrace · ${when}`].concat(s.slice(1)) : s); }); }catch(_){}
/* careers started before the backstory rewrite still open the journal with "Fresh license, 62 hours in the logbook, and a trainee job",
   which contradicts the intro (250 hours, a junior pilot's job) */
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ const s=r||st; (s.journal||[]).forEach(e=>{ if(e && e.title==='Arrived in St. Martin' && /^Fresh license, 62 hours in the logbook, and a trainee job at Coral Wing Air\./.test(e.text||'')) e.text=e.text.replace(/^Fresh license, 62 hours in the logbook, and a trainee job at Coral Wing Air\./,'A fresh commercial license, 250 hours in the logbook, and a junior pilot\'s job at Coral Wing Air.'); }); }catch(_){} return r; }; })();
/* (proFor can take its lines from PRO_DYN, which skips proDyn: apply the CR10 time-gap label on the final list too) */
(function(){ if(typeof proFor!=='function') return; const base=proFor; proFor=function(id){ const P=base.apply(this, arguments); if(id!=='CR10' || !Array.isArray(P) || !S.st) return P; const st=S.st; const e=(st.log||[]).find(l=>l.story==='CR9'); const gap=e?(st.day||0)-(e.day||0):0; if(gap<1) return P;
  const when=gap===1?'the next evening':gap<7?'a few days later':'weeks later'; return P.map(s=>Array.isArray(s)&&s[0]==='St. Croix · hotel terrace · that evening' ? [`St. Croix · hotel terrace · ${when}`].concat(s.slice(1)) : s); }; })();
/* layout fixes (round 8) */
(function(){ const s=document.createElement('style'); s.textContent=`
/* on phones a long job title was cut off with "…" and took its Bonus tag with it: let it wrap to two lines */
@media (max-width:560px){ html.ckp .jr-t>span{white-space:normal!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical} }
/* on phones the achievement card (bottom-left) landed on top of the notifications (bottom, full width): it shows at the top instead */
@media (max-width:560px){ .achpop{top:110px!important;bottom:auto!important;left:12px!important;right:12px!important;width:auto!important;max-width:none!important} }
`; document.head.appendChild(s); })();
/* Mari was "on the radio" coaching you through Castillo's network runs, which she isn't supposed to know about: Dez takes those, or Mari once she's in */
(function(){ if(typeof coachFor!=='function') return; const base=coachFor; coachFor=function(job){ const k=base.apply(this, arguments); const st=S.st; if(!st||!job||!job.network||k!=='mari') return k; const f=flagsOf(st);
  if(f.mari||f.mariBooks) return k; const dezAway=castGone(st,'dez') || (st.story.done.CR11 && !st.story.done.CR12); return dezAway ? k : 'dez'; }; })();
/* the "New message" pop-up sat at a fixed height and covered the top of any toast below it: it now sits above the toast stack */
(function(){ setInterval(()=>{ try{ const pp=document.querySelector('.ph-pop'); if(!pp) return; const t=document.getElementById('toasts'); let b=84; if(t && t.children.length){ const r=t.getBoundingClientRect(); if(r.height>0) b=Math.max(84, Math.round(innerHeight-r.top+10)); } if(pp.dataset.b!==String(b)){ pp.style.bottom=b+'px'; pp.dataset.b=String(b); } }catch(_){} }, 250); })();
/* on phones the cutscene's Skip button and progress dots sat on top of the last line of text and on the answer buttons; decisions can't be skipped anyway, so they hide while you choose */
(function(){ const s=document.createElement('style'); s.textContent=`.cut.choosing .cut-skip,.cut.choosing .cut-prog{display:none!important}
@media (max-width:560px){ .cut:not(.choosing) .cut-stage{bottom:calc(11vh + 64px)!important} }`; document.head.appendChild(s); })();
/* turboprops have a starter-generator, not an alternator, and no ammeter "discharge" needle: the electrical failure reads right for the type you're flying */
(function(){ const E=SCEN.electrical; if(!E) return; const base={n:E.n, text:E.text, book:E.book.slice()};
  const turbo=()=>{ const st=S.st; const j=(st&&st.active&&st.active.job)||(st&&st.last&&st.last.job); return !!(j && AC[j.ac] && (AC[j.ac].cls==='turbo' || j.ac==='PC6')); };
  const g=s=>s.replace(/alternator warning comes on and the ammeter shows a discharge/,'GEN warning comes on and the load meter drops to zero').replace(/Alternator/g,'Generator').replace(/alternator/g,'generator');
  Object.defineProperty(E,'n',{get:()=>turbo()?g(base.n):base.n, configurable:true});
  Object.defineProperty(E,'text',{get:()=>turbo()?g(base.text):base.text, configurable:true});
  Object.defineProperty(E,'book',{get:()=>turbo()?base.book.map(g):base.book, configurable:true}); })();
/* the Porter is a turbine: no carb heat, mixture or magnetos on its rough-engine checklist */
(function(){ const R=SCEN.rough_engine; if(!R) return; const base=R.book.slice();
  const tur=()=>{ const st=S.st; const j=(st&&st.active&&st.active.job)||(st&&st.last&&st.last.job); return !!(j && j.ac==='PC6'); };
  Object.defineProperty(R,'book',{get:()=>tur()?base.map(s=>s.replace(/Run the rough-engine checklist: carb heat \(if fitted\), mixture, fuel selector, magnetos\./,'Run the checklist: watch ITT and torque, check fuel pressure and the fuel selector, and don\'t make big power changes.')):base, configurable:true}); })();
/* Coming Home when Mari has left: the hangar was handed to you ("It's all yours now"), so there's no boss paying you a junior wage */
(function(){ const m=CRIME.find(x=>x.id==='CR17'); const o=m&&m.choice&&m.choice.opts.find(x=>x.ending==='home'); if(!o) return; const base=o.out;
  Object.defineProperty(o,'out',{get:()=>{ const st=S.st; if(st && castGone(st,'mari')) return base.replace(/again, on a junior pilot's wage\./, `again. Coral Wing is yours now, and you pay yourself a junior pilot's wage.`); return base; }, configurable:true}); })();
/* if you travel as a passenger into a region your licenses don't cover yet (the Bahamas before the Instrument Rating, say),
   the board there only offers work that takes you back into your own regions: no local loops or bush runs inside it */
GEN_JOB_STEPS.push(function regionLock(st, L){ if(!Array.isArray(L) || !st || typeof allowedRegions!=='function') return L; const R=allowedRegions(st); if(!AP[st.loc] || R.includes(AP[st.loc].r)) return L;
  return L.filter(j=>{ if(!j || j.locked || j.kind==='story' || j.network || j.company || j.airline) return true; const to=j.local?j.from:j.to; return !AP[to] || R.includes(AP[to].r); }); });
/* phones: the transactions table was wider than the screen, so the Amount column sat off to the right behind a sideways scroll.
   Drop the Category column there (the details say what it was) and let the day wrap, so every amount is visible */
(function(){ const s=document.createElement('style'); s.textContent=`@media (max-width:560px){ table.tx-table th:nth-child(2), table.tx-table td:nth-child(2){display:none} table.tx-table td:first-child{white-space:normal;min-width:4.5em} }`; document.head.appendChild(s); })();
/* Hartwell's charity owns whichever jet you flew in Keys to the Jet */
(function(){ try{ briefDyn('CR14',(f,B)=>B.map(t=>typeof t==='string'&&storyAcNow('CR5')==='CJ4'?t.replace('owns the Vision Jet on paper','owns the Citation on paper'):t)); }catch(_){} })();
/* the fleet card lists the jet and the airliner you actually flew in those chapters */
(function(){ try{ const dyn=(id, names)=>{ const r=FLEET.find(x=>x[0]===id); if(!r) return; const ac0=r[1], n0=r[2];
    Object.defineProperty(r,1,{configurable:true, enumerable:true, get(){ const a=storyAcNow(id); return names[a] ? a : ac0; }});
    Object.defineProperty(r,2,{configurable:true, enumerable:true, get(){ const a=storyAcNow(id); return names[a] || n0; }}); };
  if(UPKEEP.B38M){ UPKEEP.A320=UPKEEP.A320||UPKEEP.B38M; UPKEEP.A321=UPKEEP.A321||UPKEEP.B38M; }
  dyn('CR5', {CJ4:'Citation CJ4'}); dyn('CR14', {A320:'Airbus A320neo', A321:'Airbus A321LR'}); }catch(_){} })();
/* the logbook keeps only the last 300 flights: remember which aircraft each chapter was flown in, so the story keeps naming it */
if(typeof AFTER_RESULT!=='undefined') AFTER_RESULT.push(function keepStoryAc(st, job, f, res){ if(job && job.kind==='story' && job.story && job.ac && !(res&&res.crash)){ st.story.acUsed=st.story.acUsed||{}; st.story.acUsed[job.story]=job.ac; } });
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ if(st && st.story && Array.isArray(st.log)){ st.story.acUsed=st.story.acUsed||{}; for(let i=st.log.length-1;i>=0;i--){ const l=st.log[i]; if(l && l.kind==='story' && l.story && l.ac && st.story.done && st.story.done[l.story]) st.story.acUsed[l.story]=l.ac; } } }catch(_){} return r; }; })();
/* the Gazette names the airliner you actually flew Hartwell in */
(function(){ try{ const g=GAZETTE.CR14; if(typeof g!=='function') return; GAZETTE.CR14=f=>{ const r=g(f); return Array.isArray(r)?r.map(t=>swap737('CR14',t)):r; }; }catch(_){} })();
/* backstory echoes name the aircraft you're actually flying in Keys to the Jet and Hartwell's Secret */
(function(){ if(typeof echoFor!=='function') return; const base=echoFor; echoFor=function(st, id){ let t=base.apply(this, arguments); try{ if(typeof t==='string'){ if(id==='CR5') t=swapJet(t); if(id==='CR14') t=swap737('CR14', t); } }catch(_){} return t; }; })();
/* older saves: drop the "public reviews" the story cast left on story flights */
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ if(st && Array.isArray(st.reviews) && typeof CAST!=='undefined'){ const names=new Set(['mari','dez','castillo','hartwell','tico','reyes','medina','devries','vivienne','abe'].map(k=>CAST[k]&&CAST[k].n).filter(Boolean)); st.reviews=st.reviews.filter(v=>!names.has(v.who)); } }catch(_){} return r; }; })();
/* "Sunday service" runs only show up at the weekend: the top bar shows the weekday */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function sundayService(st, L){ if(!L) return L; let wd=0; try{ wd=dateOf(st.day).getUTCDay(); }catch(_){ return L; } const weekend=(wd===6||wd===0); const preWeekend=(wd===4||wd===5||wd===6); return L.filter(j=>(weekend ? j.arch!=='school' : j.arch!=='priest') && (j.arch!=='team' || preWeekend) && (j.arch!=='mail' || wd!==0)); });   /* and no post office mail run on a Sunday */   /* team charters fly in "for the weekend": Thursday to Saturday */   /* and school trips only on school days */
/* Tinson Pen and Norman Manley are both Kingston: one island reputation, not two */
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ const w=st&&st.w; for(const [o,n] of [['Kingston, Jamaica','Jamaica (Kingston)'],['La Isabela (Santo Domingo)','Dominican Republic (Santo Domingo)']]) if(w&&w.isl&&w.isl[o]!=null){ w.isl[n]=Math.max(-50,Math.min(50,(w.isl[n]||0)+w.isl[o])); delete w.isl[o]; } }catch(_){} return r; }; })();
/* Abe's proficiency check carries Abe, in the right seat, not Vivienne as a nervous passenger */
(function(){ if(typeof makeManifest!=='function') return; const base=makeManifest; makeManifest=function(job){ if(job && job.arch==='starling' && /^Abe's Proficiency Check/.test(job.title||'')) return null; return base.apply(this, arguments); }; })();
AFTER_RENDER.push(function abeAboard(){ const a=S.st&&S.st.active; if(!a||!a.job||a.job.arch!=='starling'||!/^Abe's Proficiency Check/.test(a.job.title||'')) return; document.querySelectorAll('main p.tiny.muted').forEach(p=>{ if(/ is on the radio today\.$/.test(p.textContent)) p.textContent=p.textContent.replace(/ is on the radio today\.$/,' is riding along today.'); }); });
/* count A grades for the whole career (the logbook only keeps 300 flights) */
if(typeof AFTER_RESULT!=='undefined') AFTER_RESULT.push(function countA(st, job, f, res){ if(!job || job.practice || !res || res.grade!=='A') return; st.stats=st.stats||{}; if(st.stats.gradeA==null) st.stats.gradeA=(st.log||[]).filter(l=>l.grade==='A').length; else st.stats.gradeA++; });
/* weekend events keep to their real season, like the festival calendar: no "Carnival in Trinidad" in October, no Sumfest in March */
(function(){ if(typeof WEEKEND==='undefined' || typeof weekendEvent!=='function') return; const MO={regatta:[3,4], jazz:[4], carnival:[0,1,2], reggae:[6]}; WEEKEND.forEach(e=>{ if(MO[e.id]) e.mo=MO[e.id]; });
  weekendEvent=function(st){ const d=dateOf(st.day); const wd=d.getUTCDay(); if(wd!==5 && wd!==6 && wd!==0) return null; const sat = wd===0 ? st.day-1 : wd===5 ? st.day+1 : st.day; const m=dateOf(sat).getUTCMonth(); const pool=WEEKEND.filter(e=>!e.mo || e.mo.includes(m)); if(!pool.length) return null; return pool[Math.floor(sat/7) % pool.length]; }; })();
/* ballots are counted in their own country: no "ballot boxes from Sint Maarten to the counting center on Anguilla" */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function ballotsStayHome(st, L){ if(!L) return L; return L.filter(j=>(j.arch!=='election' || (AP[j.from] && AP[j.to] && AP[j.from].c===AP[j.to].c && j.from!==j.to)) && (j.arch!=='missed_ship' || (AP[j.to] && AP[j.to].r!=='LONG' && !['MDST','MRLB'].includes(j.to)))); });   /* and a cruise ship only "reaches" a port town */
/* coastal errands need a coast: no "Santiago's coves", yacht crews leaving inland Santiago, or a coastline survey off Liberia, Costa Rica */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function coastOnly(st, L){ if(!L) return L; const INLAND=new Set(['MDST','MRLB','KATL','KORD','LEMD','LFPG','EHAM']); const COAST=new Set(['film','proposal','sail','surveyor','dive','kite','catch','chef','divers','turtle','honeymoon','island']);
  const ROAD=new Set(['TJBQ','TJAB','TJRV','TJMZ','TJPS','MKBS','MKKJ','MDBH','MDLR','MDPC','MDPP','MDCY']);   /* towns on PR, Jamaica and the DR mainland: a road away from a city hospital and a dozen radio stations */
  return L.filter(j=>(!COAST.has(j.arch) || !(INLAND.has(j.to) || (j.local && INLAND.has(j.from)))) && !(['medical','radio'].includes(j.arch) && ROAD.has(j.to)) && !(['mail','doctor'].includes(j.arch) && (ROAD.has(j.to) || (typeof CITY_HOSPITAL!=='undefined' && CITY_HOSPITAL.has(j.to)) || (AP[j.to] && ['FL','CAM','LONG'].includes(AP[j.to].r))))); });
/* a night flight's review doesn't praise the views or the island commentary */
(function(){ const base=makeReview; makeReview=function(st, job, f, res){ const r=base.apply(this, arguments); try{ if(r && typeof isNight==='function' && (isNight(job.dep) || isNight((job.dep||0)+(job.est||0)))){
  const N={'Our pilot narrated every island like a tour guide. Five stars, would fly again tomorrow.':'Our pilot named every island by its lights. Five stars, would fly again tomorrow.',
           'My pilot narrated every island like a tour guide. Five stars, would fly again tomorrow.':'My pilot named every island by its lights. Five stars, would fly again tomorrow.',
           'Great flight and great views. A little bumpy, but that\'s the islands.':'Great flight, and the island lights were beautiful. A little bumpy, but that\'s the islands.',
           'Very good. Would have loved a bit more commentary on the sights.':'Very good. Quiet and smooth all the way through the dark.'};
  if(N[r.text]) r.text=N[r.text]; } }catch(_){} return r; }; })();
/* northern weather follows the season and the city: Madrid in July is hot and clear, O'Hare in January is below
   freezing (and the shower is snow), and a July day at JFK isn't "gray and cool" */
(function(){ const CL={KTEB:[[-3,5],[10,19],[25,31]],KJFK:[[-3,5],[10,19],[24,30]],KORD:[[-9,1],[8,18],[24,30]],KATL:[[3,12],[14,23],[27,33]],EGKK:[[2,9],[8,16],[17,24]],LFPG:[[1,8],[8,17],[19,27]],EHAM:[[1,7],[7,15],[17,23]],LEMD:[[2,11],[11,21],[29,36]]};
  const base=genWx; genWx=function(st, code, force, depMin){ const w=base.apply(this, arguments); try{ const c=CL[code]; if(!c || !(AP[code]&&AP[code].r==='LONG')) return w; const mo=(st&&st.day)?monthOf(st.day):0;
    const season = (mo>=5&&mo<=7) ? 2 : (mo>=3&&mo<=9) ? 1 : 0; const [lo,hi]=c[season];
    if(w.key==='temperate'){ w.t=ri(lo,hi); w.td=w.t-ri(season===2?6:2, season===2?12:5);
      if(season===2){ Object.assign(w,{n:'Warm summer day', cat:'VFR', vis:10, wx:'', cl:[['SCT',4500]], desc:'Northern summer: warm, hazy and a few fair-weather clouds. Still nothing like the trades.'}); }
      else if(season===0 && w.t<=1){ Object.assign(w,{n:'Gray and cold', wx:'-SN', desc:'Northern winter: cold air, a low gray deck and light snow. Nothing like the islands.'}); }
      else if(season===0){ w.n='Gray and cold'; w.desc='Northern winter: cold air, a low gray deck and the odd shower. Nothing like the islands.'; } }
    else if(w.ifr){ w.t=ri(lo, Math.max(lo, hi-4)); w.td=w.t-ri(1,3); if(w.t<=1){ w.wx='SN'; w.n='Snow coming through'; w.desc='Low cloud, steady snow and a gusty crosswind. Instrument conditions, northern style.'; } }
  }catch(_){} return w; }; })();
/* aircraft you buy are registered where the company is based: Caribe Cargo (Panama) gets HP- tails like the 737 and
   747 it started with, and a Cancún company gets XA-, not a US N-number */
(function(){ if(typeof regFor!=='function') return; const base=regFor; regFor=function(st){ try{ const c=st.company; const cc=c&&AP[c.base]&&AP[c.base].c; const pre={PAN:'HP-',MEX:'XA-',BLZ:'V3-',CRI:'TI-',GBR:'G-',FRA:'F-',NLD:'PH-',ESP:'EC-'}[cc];
  if(pre){ const n=c.fleet.length+1; const letters=(c.name.replace(/[^A-Za-z]/g,'').toUpperCase()+'XXX').slice(0,2); const seq=String.fromCharCode(64+((n-1)%26)+1);
    return pre==='HP-' ? `HP-${1400+n*7}${letters}` : (pre==='G-'||pre==='F-') ? `${pre}${letters}${seq}${String.fromCharCode(65+((n*7)%26))}` : `${pre}${letters}${seq}`; } }catch(_){} return base.apply(this, arguments); }; })();
/* "In the Exumas", not "In Exumas"; you're "on" a cay that's an island (Norman's Cay, Chub Cay, Great Harbour Cay) and
   "in" a country (St Vincent & the Grenadines) */
(function(){ const bs=islSay, bp=islPrep; islSay=function(isl){ const n=bs.apply(this, arguments); return n==='Exumas' ? 'the Exumas' : n; };
  islPrep=function(isl){ const n=islSay(isl); if(n==='the Exumas' || n==='St Vincent & the Grenadines') return 'In'; if(/^(Norman's Cay|Chub Cay|Great Harbour Cay)$/.test(n)) return 'On'; return bp.apply(this, arguments); }; })();
/* a water landing spot is named for itself: "You're now at Lac Bay", not "at Bonaire"; "Starts at Big Major Cay", not
   "at Exumas, Bahamas"; the Tobago Cays, not "St Vincent & the Grenadines" */
(function(){ if(typeof placeName!=='function') return; const base=placeName; placeName=function(code){ const a=AP[code]; if(a && a.water && a.n){ const n=String(a.n).replace(/\s*\(water\)\s*$/i,''); return ({WJVD:'White Bay, Jost Van Dyke', WLAC:'Lac Bay, Bonaire'})[code] || n; } return base.apply(this, arguments); }; })();
/* type ratings for the King Air 350 and the DC-3: in real life any aircraft over 12,500 lb needs one, not only jets */
(function(){
  RATINGS.TR_BE300={n:`King Air 350 Type Rating`,code:`BE300`,req:{after:['TURB','ME'],hours:22},ac:['KA350'],examiner:'wilkins',
    unlocks:`The King Air 350i. At 15,000 lb it's over the 12,500 lb line, so it needs a type rating like a jet does.`,
    tasks:[`Engine start on both sides, watching ITT through light-off`,`Engine failure after V1: identify, verify, feather, and keep climbing at Vyse`,`Single-engine instrument approach to minimums`,`Emergency descent from cruise after a pressurization failure`,`Landing in the touchdown zone with beta and reverse on the rollout`]};
  RATINGS.TR_DC3={n:`DC-3 Type Rating`,code:`DC-3`,req:{after:['ME','IR'],hours:18},ac:['DC3'],examiner:'wilkins',
    unlocks:`The Douglas DC-3. At 25,200 lb it's well over the 12,500 lb line, so it needs a type rating.`,
    tasks:[`Radial engine start: prime, pull the props through, and watch the oil pressure`,`Tailwheel takeoff: rudder ahead of the swing, tail up gently`,`Engine failure in the climb: feather the right propeller and hold the heading`,`Three-point or wheel landing, and keep it straight to taxi speed`]};
  const i=RATING_ORDER.indexOf('JET'); RATING_ORDER.splice(i, 0, 'TR_BE300', 'TR_DC3');
  if(typeof TRAINING_FEES!=='undefined'){ TRAINING_FEES.TR_BE300=12000; TRAINING_FEES.TR_DC3=9000; }
  if(AC.KA350 && !AC.KA350.req.includes('TR_BE300')) AC.KA350.req.push('TR_BE300');
  if(AC.DC3 && !AC.DC3.req.includes('TR_DC3')) AC.DC3.req.push('TR_DC3');
  RATINGS.ME.unlocks=`Twins: DA62, Grumman Goose and Twin Otter, and the King Air, DC-3 and Citation CJ4 once you hold their type or jet rating.`;
})();
/* an existing career that already flies the King Air or the DC-3 keeps flying it */
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); try{ if(st && st.ratings){
  const flown=k=>(st.types&&st.types[k]>0) || (st.owned&&Object.keys(st.owned).some(x=>(st.owned[x]&&st.owned[x].ac)===k||x===k)) || (st.company&&(st.company.fleet||[]).some(f=>f.ac===k));
  if(flown('KA350')) st.ratings.TR_BE300=true; if(flown('DC3')) st.ratings.TR_DC3=true; } }catch(_){} return r; }; })();
RATINGS.TURB.unlocks=`Turboprops (Caravan, Porter, PC-12, TBM, Twin Otter, and the King Air with its type rating) and Mexico & Central America.`;
/* the new-career screen fills the window: no dark frame around the art, and the form sits on its own dark card so the
   artwork doesn't show through the buttons */
(function(){ const s=document.createElement('style'); s.textContent=`main.setup-wrap.setup2{padding:0!important;margin:0!important;width:100%!important;max-width:none!important}
.setup2 .setup-hero{min-height:100vh!important;border-radius:0!important;margin:0!important;width:100%!important}
main.setup2 section .setup-card:not(#q):not(#q){background:rgba(12,13,15,.86)!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:14px!important;padding:24px 28px!important;backdrop-filter:blur(6px);box-shadow:0 20px 60px rgba(0,0,0,.45)!important}
.setup2 .setup-diff .diff:not(#q){display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;width:100%!important;border:0!important}
.setup2 .setup-diff .diff:not(#q) label{justify-content:center!important;margin:0!important}`; document.head.appendChild(s); })();
/* after landing a chapter, the "You're on the ground" card sits in the middle of the page instead of a thin strip at
   the top of an empty screen */
document.head.insertAdjacentHTML('beforeend', `<style>main .landed:not(.done):not(#q){max-width:620px;margin:14vh auto 0!important;padding:34px 36px!important;text-align:center;border-radius:14px!important;background:linear-gradient(180deg,rgba(232,115,90,.08),rgba(20,22,26,.95))!important;box-shadow:0 24px 60px rgba(0,0,0,.45)}
main .landed:not(.done):not(#q) .label{font-size:13px;letter-spacing:.12em;text-transform:uppercase}
main .landed:not(.done):not(#q) p:not(.label){font-size:18px;margin:8px 0 22px!important}
main .landed:not(.done):not(#q) .row{justify-content:center}</style>`);
/* ===================== 1.0 SCOPE: features taken out of the release (the code stays, switched off) =====================
   Spanish menus (half-translated), The Market (no server), premium AI voices (needed the player's own OpenAI key),
   and businesses & investments (dive shop, beach bar, hangar, maintenance contract, booking office, flight school,
   buying out Castillo). Housing and safehouses stay. A save that already owns any of these keeps it and can still sell it. */
const CUT_10 = { spanish:true, market:true, voices:true, invest:true };
/* Spanish */
try{ if(CUT_10.spanish){ langES=function(){ return false; }; try{ if(localStorage.getItem('tw.lang')==='es'){ localStorage.removeItem('tw.lang'); document.documentElement.lang='en'; } }catch(_){}
  AFTER_RENDER.push(function noLangRow(){ document.querySelectorAll('.lang-row').forEach(e=>e.remove()); }); } }catch(_){}
/* The Market */
try{ if(CUT_10.market){ mktBase=function(){ return ''; }; for(const g of NAV5){ if(g.tabs) g.tabs=g.tabs.filter(t=>t[0]!=='market'); }
  AFTER_RENDER.push(function noMarketWords(){ document.querySelectorAll('.watch-row p').forEach(p=>{ if(/The Market/.test(p.textContent)) p.textContent=p.textContent.replace(/ in The Market or the landing league/,' in the landing league'); }); }); } }catch(_){}
/* premium AI voices: Windows voices only */
try{ if(CUT_10.voices){ Object.defineProperty(PV,'on',{configurable:true, get(){ return false; }, set(_){} }); premiumVoiceHTML=function(){ return ''; }; } }catch(_){}
/* businesses & investments */
try{ if(CUT_10.invest){
  const ownedInv=()=>{ try{ const R=r4(); return Object.keys(R.inv||{}).filter(k=>R.inv[k]); }catch(_){ return []; } };
  const baseInv=investHTML; investHTML=function(st){ return ownedInv().length ? baseInv.apply(this, arguments) : ''; };
  if(typeof UNLOCK_TEXT!=='undefined' && UNLOCK_TEXT.props) UNLOCK_TEXT.props=function(){ return null; };
  for(const id of ['r4_invest','r4_buyout']){ const i=ACH.findIndex(a=>a.id===id); if(i>=0) ACH.splice(i,1); }
  AFTER_RENDER.push(function noBusinesses(){ if(S.view!=='money') return; const rows=[...document.querySelectorAll('tr.w-biz:not(.w-pgroup)')]; rows.forEach(r=>{ if(!r.querySelector('.chip.good')) r.remove(); });
    if(!document.querySelector('tr.w-biz:not(.w-pgroup)')) document.querySelectorAll('tr.w-pgroup.w-biz').forEach(r=>r.remove());
    document.querySelectorAll('.r4-tour li, .tw-sheet li').forEach(li=>{ if(/The investments further down this page lower them\./.test(li.innerHTML)) li.innerHTML=li.innerHTML.replace(/ The investments further down this page lower them\./,''); }); });
} }catch(_){}
/* a checkride starts where you are, so it only offers aircraft that can use this runway: no DA62 or jet checkride
   booked on Saba's 1,312 ft strip, no A320 out of Anguilla. When the runway is the only problem, the game says so
   instead of "add an aircraft" */
(function(){ const base=checkrideAircraft; const fitsHere=(st,k)=>{ const ap=AP[st.loc]; return !!ap && !ap.water && AC[k].rwy <= longestRwy(ap); };
  checkrideAircraft=function(st, rid){ return base.apply(this, arguments).filter(k=>fitsHere(st,k)); };
  window.checkrideRunwayNote=function(st, rid){ const all=base(st, rid); if(!all.length || all.some(k=>fitsHere(st,k))) return null; const need=Math.min(...all.map(k=>AC[k].rwy)); return `The ${RATINGS[rid].n} checkride needs a runway of at least ${need.toLocaleString()} ft. Fly to a bigger airport to take it.`; };
  AFTER_RENDER.push(function checkrideRunwayHint(){ const st=S.st; if(!st) return;
    document.querySelectorAll('[data-act="nav"][data-v="hangar"]').forEach(b=>{ const m=/Add an aircraft for the (.+) checkride/.exec(b.textContent); if(!m) return; const rid=Object.keys(RATINGS).find(k=>RATINGS[k].n===m[1]); const note=rid&&checkrideRunwayNote(st,rid); if(note){ b.outerHTML=`<span class="chip warn">${esc(note)}</span>`; } });
    document.querySelectorAll('.rung').forEach(r=>{ const c=[...r.querySelectorAll('.chip.warn')].find(x=>/No suitable aircraft in your hangar/.test(x.textContent)); if(!c) return; const rid=Object.keys(RATINGS).find(k=>r.textContent.includes(RATINGS[k].n)); const note=rid&&checkrideRunwayNote(st,rid); if(note) c.textContent=note; }); }); })();
/* selling an aircraft you own took one click and lost 20% of its price on the spot (over $2 million on a CJ4).
   The first click now asks "Sell for $X?" and only a second click within five seconds sells */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="own-sell"],[data-act="own-buy"]'); if(!b||!S.st) return; const k=b.dataset.id; if(!AC[k]) return; const buying=b.dataset.act==='own-buy';
  if(b.dataset.armed==='1' && Date.now()-(+b.dataset.at||0)<5000) return;   // second click: let the sale through
  e.stopImmediatePropagation(); e.preventDefault(); b.dataset.armed='1'; b.dataset.at=Date.now(); const was=b.textContent;
  b.textContent=buying?`Buy for ${money(AC[k].price)}? Click again`:`Sell for ${money(Math.round(AC[k].price*0.8))}? Click again`; b.classList.add('danger');
  setTimeout(()=>{ if(b.isConnected){ b.dataset.armed=''; b.textContent=was; b.classList.remove('danger'); } }, 5000); }, true);
/* the same for buying an aircraft for your airline (a down payment plus a loan) */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="co-buy"]'); if(!b||!S.st) return;
  if(b.dataset.armed==='1' && Date.now()-(+b.dataset.at||0)<5000) return;
  e.stopImmediatePropagation(); e.preventDefault(); b.dataset.armed='1'; b.dataset.at=Date.now(); const was=b.textContent; b.textContent='Buy it? Click again'; b.classList.add('danger');
  setTimeout(()=>{ if(b.isConnected){ b.dataset.armed=''; b.textContent=was; b.classList.remove('danger'); } }, 5000); }, true);
/* a decision with many options (or long ones) never runs off the bottom of the screen: the question and options sit
   between the black bars, centred when they fit and scrollable when they don't; five or more options get a little tighter */
document.head.insertAdjacentHTML('beforeend', `<style>.cut.choosing .cut-stage{top:calc(11vh + 14px)!important;bottom:calc(11vh + 14px)!important;overflow-y:auto;display:flex;flex-direction:column;padding-top:4px;padding-bottom:4px}
.cut.choosing .cut-stage>:first-child{margin-top:auto}
.cut.choosing .cut-stage>:last-child{margin-bottom:auto}
.cut.choosing .cut-opts:has(.cut-opt:nth-child(5)) .cut-opt{padding:10px 16px;font-size:16px}
.cut.choosing .cut-stage:has(.cut-opt:nth-child(5)) .cut-q{font-size:clamp(18px,2.4vh,26px)!important;margin-bottom:12px!important}</style>`);
/* lines that assumed something about your career that may not be true */
TEXT_FIX.push(
  /* Ferry North: only "your first flight into the United States" if it really is */
  [/It's your first flight into the United States as pilot in command\./, m=>{ try{ const been=(S.st.log||[]).some(l=>l.story!=='AB1' && [l.from,l.to].some(k=>AP[k]&&ZONE(AP[k].c)==='US')); return been ? `It isn't your first time into the United States, but the rules haven't gotten any shorter.` : m; }catch(_){ return m; } }],
  /* Mari's text about your first logbook entry quotes the flight you actually flew first */
  [/Found your first logbook entry from Coral Wing\. Twenty minutes to Anguilla\./, m=>{ try{ const f=firstFlightOf(S.st); if(f==='lost') return `Found one of your early logbook pages from Coral Wing.`; if(!f||!AP[f.to]) return m; const pl=placeName(f.to), n=Math.max(1,Math.round(f.min||0)); if(pl==='Anguilla' && n>=15 && n<=25) return m; return `Found your first logbook entry from Coral Wing. ${n} minutes ${f.from===f.to?'around':'to'} ${pl}.`; }catch(_){ return m; } }]);
/* Hartwell thanks you for looking after his Vision Jet: not if you flew Keys to the Jet in the CJ4 */
(function(){ try{ const h=PHONE_POOL.find(m=>m.id==='h1'); if(!h) return; const g=h.gate; h.gate=function(f){ return (!g||g.apply(this,arguments)) && !(typeof storyAcNow==='function' && storyAcNow('CR5')==='CJ4'); }; }catch(_){} })();
/* the handwritten line over the title says where and when your career actually is (it always said "Sint Maarten,
   about 1 a.m.", over a sunset, even with your pilot parked on Saba at noon) */
(function(){ const cap=()=>{ try{ const st=S.st; if(!st||!st.loc||!AP[st.loc]||!(st.log||[]).length) return 'Sint Maarten, at sunset'; const h=Math.round(((st.clock||0)%1440)/60)%24;
    const t= h===0?'about midnight' : h===12?'about noon' : `about ${h%12} ${h<12?'a.m.':'p.m.'}`; return `${placeName(st.loc)}, ${t}`; }catch(_){ return 'Sint Maarten, at sunset'; } };
  const set=()=>document.querySelectorAll('.title-screen .ts-logo').forEach(e=>{ const c=cap(); if(e.dataset.cap!==c) e.dataset.cap=c; });
  try{ new MutationObserver(()=>{ if(document.querySelector('.title-screen .ts-logo:not([data-cap])')) set(); }).observe(document.body,{childList:true,subtree:true}); }catch(_){} set(); })();
/* last pass over a job's words, after every step that can move its departure: "this afternoon's deal" on a 10 p.m.
   flight becomes tonight's, a lost-bags run at 1 a.m. says the bags turned up yesterday, and the compressor weighs
   what the waybill says */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function timeWordsLast(st, L){ if(!Array.isArray(L)) return L;
  for(const j of L){ if(!j || j.kind==='story' || j.dep==null || !Array.isArray(j.paras)) continue; let est=j.est; if(est==null){ try{ est=plan(j).est||0; }catch(_){ est=0; } }
    const dep=j.dep%1440, arr=dep+est; const map=f=>{ j.paras=j.paras.map(p=>typeof p==='string'?f(p):p); };
    if(arr>=1050) map(p=>p.replace(/this afternoon/g,'tonight').replace(/The skipper wants them aboard by sunset\./,'The skipper wants them aboard tonight.').replace(/ and be back on the ground before dark\./,' and keep the turns gentle: it\'s dark out there.'));
    if(dep<300){ map(p=>p.replace(/ this morning, including/,' yesterday morning, including').replace(/The wedding is tomorrow at noon\. Get the bags there today/,'The wedding is at noon today. Get the bags there in time').replace(/since this morning/g,'since last night')); if(typeof j.title==='string') j.title=j.title.replace(/ this afternoon/,' tonight'); }
    map(p=>p.replace(/\b([A-Z][\w'’.-]*(?: [A-Z][\w'’.-]*)*) in \1\b/g,'$1'));   /* "to Teterboro in Teterboro" */
    if(j.arch==='divers' && j.cargo>0) map(p=>p.replace(/A 200-lb compressor/, `A ${Math.round(j.cargo/10)*10}-lb compressor`)); }
  return L; });
/* a review only praises the landing you actually made, and only a family has kids crying in the back */
(function(){ if(typeof makeReview!=='function') return; const base=makeReview; makeReview=function(st, job, f, res){ const r=base.apply(this, arguments); try{ if(r && typeof r.text==='string'){ const l=f&&f.landing;
  if(l!=='butter') r.text=r.text.replace('Professional, friendly, and that landing was pure butter.','Professional, friendly, and right on time.').replace('Smoothest flight of my life. Didn\'t even feel the landing.', l==='smooth'?'Smoothest flight of my life. Barely felt the landing.':'Smoothest flight of my life.');
  if(/My kids are still crying\./.test(r.text) && !/family/i.test(String(job.client||''))) r.text='I think I left a few years of my life on that runway.'; } }catch(_){} return r; }; })();
/* a "Book the checkride" button never does nothing: if no aircraft can fly it from here, say why */
document.addEventListener('click', e=>{ const b=e.target.closest && e.target.closest('[data-act="book-check"]'); if(!b || !S.st) return; const rid=b.dataset.r; if(!rid || document.getElementById('cr-'+rid)) return;
  try{ if(checkrideAircraft(S.st, rid).length) return; e.preventDefault(); e.stopImmediatePropagation(); const note=typeof checkrideRunwayNote==='function' && checkrideRunwayNote(S.st, rid);
    toast(note || `No aircraft in your hangar can fly the ${RATINGS[rid].n} checkride. Tick one in the Hangar.`); }catch(_){} }, true);
/* photo and filming flights need daylight: aerial shots of the coves, shoreline survey passes and reef photos only
   show up when you'd land before dark. And "Norman's Cay, Exumas's coves" reads as "the coves around Norman's Cay, Exumas" */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function daylightPhotos(st, L){ if(!Array.isArray(L)) return L;
  const out=L.filter(j=>{ if(!j || j.kind==='story' || j.dep==null || !Array.isArray(j.paras)) return true; const t=j.paras.join(' '); if(!/aerial shots of the coastline|shoreline photographed|photos of the reef/.test(t)) return true;
    let est=j.est; if(est==null){ try{ est=plan(j).est||0; }catch(_){ est=0; } } const dep=j.dep%1440; return dep>=360 && dep+est<=1110; });
  out.forEach(j=>{ if(j && Array.isArray(j.paras)) j.paras=j.paras.map(p=>typeof p==='string'?p.replace(/, and ([^.]+?)'s coves are on the shortlist/, ', and the coves around $1 are on the shortlist'):p); });
  return out; });
/* a kitesurfing team only flies to "perfect wind" when the destination actually has wind */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function kiteWind(st, L){ if(!Array.isArray(L)) return L; return L.filter(j=>!(j && j.arch==='kite' && j.wx && (j.wx.spd||0)<10)); });
/* your very first flight is kept on its own in the save (the logbook only holds the latest 300). Older saves:
   if no flight has dropped off the logbook yet, its last entry IS the first flight; otherwise it's gone, and
   Mari's text says "one of your early pages" instead of claiming to know which one was first */
function firstFlightOf(st){ if(!st) return null; if(st.firstFlight) return st.firstFlight.lost ? 'lost' : st.firstFlight; const L=st.log||[];
  if(!L.length) return null; if((st.flights||0) > L.length) return 'lost'; return L[L.length-1]; }
const keepFirst=st=>{ try{ if(!st || st.firstFlight) return; const L=st.log||[]; if(!L.length) return; if((st.flights||0) > L.length){ st.firstFlight={lost:true}; return; }
  const f=L[L.length-1]; st.firstFlight={from:f.from,to:f.to,min:f.min,day:f.day,ac:f.ac,story:f.story}; }catch(_){} };
AFTER_RESULT.push(function rememberFirstFlight(st){ keepFirst(st); });
(function(){ if(typeof migrate!=='function') return; const base=migrate; migrate=function(st){ const r=base.apply(this, arguments); keepFirst(r||st); return r; }; })();

/* the early-story airplane, named for what you actually flew: the C172 or C152 is "the Cessna", the DA40 "the
   Diamond", the G36 "the Bonanza". The taped box and the cracked seat were Chapter 1's airplane; the sunglasses
   Chapter 2's. If the game can't tell, it says "the trainer" */
function earlyAcWord(id){ let k=null; try{ k=storyAcNow(id); }catch(_){} if(!k){ try{ const f=(S.st.log||[]).filter(l=>l.story===id).pop(); k=f&&f.ac; }catch(_){} }
  return ({C172:'Cessna',C152:'Cessna',DA40:'Diamond',G36:'Bonanza'})[k] || (k&&AC[k]&&AC[k].n ? AC[k].n.replace(/^(Cessna|Diamond|Beechcraft|Piper)\s+/,'').split(' ')[0] : 'trainer'); }
function earlyAcText(t){ if(typeof t!=='string' || !/[Cc]essna/.test(t)) return t; const w1=earlyAcWord('CW1'), w2=earlyAcWord('CR2'); if(w1==='Cessna' && w2==='Cessna') return t;
  return t.replace(/a Cessna with a cracked seat/g, `a ${w1} with a cracked seat`).replace(/a taped box in a Cessna/g, `a taped box in a ${w1}`)
          .replace(/that Cessna with the cracked seat/g, `that ${w1} with the cracked seat`).replace(/the Cessna still has your seat set/g, `the ${w1} still has your seat set`)
          .replace(/your sunglasses in the cessna again/g, `your sunglasses in the ${w2.toLowerCase()} again`); }
TEXT_FIX.push([/a Cessna with a cracked seat|a taped box in a Cessna|that Cessna with the cracked seat|the Cessna still has your seat set|your sunglasses in the cessna again/g, m=>earlyAcText(m)]);
(function(){ if(typeof cutscene!=='function') return; const base=cutscene; cutscene=function(o){ try{ if(o && Array.isArray(o.shots)) o.shots=o.shots.map(sh=>Array.isArray(sh)&&typeof sh[2]==='string' ? [sh[0],sh[1],earlyAcText(sh[2])].concat(sh.slice(3)) : sh); }catch(_){} return base.apply(this, arguments); }; })();
/* "click again to confirm" means a second, deliberate click: a double-click (two clicks within half a second) no
   longer arms and confirms in one go, on every confirm button in the game (buying and selling aircraft and
   property, New Game+, restoring a backup, deleting a career...). Safehouses get the same confirm as other purchases */
(function(){ const last=new WeakMap();
  window.addEventListener('click', e=>{ const b=e.target && e.target.closest && e.target.closest('[data-act]'); if(!b) return; const now=Date.now(), prev=last.get(b)||0; last.set(b, now);
    if((b.dataset.ok || b.dataset.armed) && now-prev < 450){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  document.addEventListener('click', e=>{ const b=e.target && e.target.closest && e.target.closest('[data-act="buy-safe"]'); if(!b || b.disabled) return;
    if(b.dataset.armed && Date.now()-(+b.dataset.at||0) < 5000) return; e.stopImmediatePropagation(); e.preventDefault(); b.dataset.armed='1'; b.dataset.at=Date.now();
    const was=b.textContent; b.textContent='Buy it? Click again'; b.classList.add('danger'); setTimeout(()=>{ if(b.isConnected && b.dataset.armed){ delete b.dataset.armed; b.textContent=was; b.classList.remove('danger'); } }, 5000); }, true); })();
/* Dez's "you left your sunglasses in the plane again. third pair" can't arrive in your first week */
(function(){ if(typeof phonePush!=='function') return; const base=phonePush; phonePush=function(m){ try{ if(m && typeof m.text==='string' && /your sunglasses in the cessna again\. third pair\. /.test(m.text) && S.st && (S.st.day||1)<8){
    m=Object.assign({}, m, {text:`rookie you left your sunglasses in the ${earlyAcWord('CR2').toLowerCase()}. im keeping them`}); } }catch(_){} return base.apply(this, [m].concat([].slice.call(arguments,1))); }; })();
/* a chapter's outcome (good / ok / bad) comes from the whole flight, but many outcome lines describe the landing:
   a firm touchdown on an A flight read "A smooth landing", a butter touchdown on a messy flight read "A rough
   landing". The outcome stays; only the words about the landing follow the landing you actually made */
const LANDING_WORDS=[
  // [pattern, when butter/smooth, when firm, when hard]   (null = leave as written)
  [/The box took a beating on that landing\./, 'The box took a beating on the way.', null, null],
  [/Castillo straightens his cuffs after the landing\./, 'Castillo straightens his cuffs after the flight.', null, null],
  [/A decent landing in a jet/, null, null, 'A hard landing in a jet'],
  [/A firm landing at Beef Island\./, 'A smooth landing at Beef Island.', null, 'A hard landing at Beef Island.'],
  [/A clean landing, for all the good/, null, 'A firm landing, for all the good', 'A hard landing, for all the good'],
  [/A rough landing, and an audience\./, 'A rough flight, and an audience.', null, null],
  [/"Rough landing\. Let's talk anyway\."/, '"Rough flight. Let\'s talk anyway."', null, null],
  [/A smooth landing at Grand Cayman\./, null, 'A firm landing at Grand Cayman.', 'A hard landing at Grand Cayman.'],
  [/A firm landing at Grand Cayman\./, 'A smooth landing at Grand Cayman.', null, 'A hard landing at Grand Cayman.'],
  [/A rough landing at Grand Cayman\./, 'A rough flight into Grand Cayman.', 'A firm landing at Grand Cayman.', null],
  [/still pale from the landing\./, 'still pale from the flight.', null, null],
  [/A heavy landing\./, 'A rough flight.', 'A firm landing.', null],
  [/A rough night and a firm landing, but/, 'A rough night and a soft landing, but', null, 'A rough night and a hard landing, but'],
  [/A heavy, heavy landing, but/, 'A rough, heavy flight, but', 'A firm, heavy landing, but', null],
  [/A perfect landing in front of everyone who matters\./, null, 'A firm, tidy landing in front of everyone who matters.', 'A hard landing in front of everyone who matters.'],
  [/A solid landing\./, null, null, 'A hard landing.'],
  [/A heavy landing in front of everyone who matters\./, 'A messy flight in front of everyone who matters.', 'A firm landing in front of everyone who matters.', null],
  [/A hard landing at Miami jolts Castillo awake\./, 'The wheels touch down at Miami and Castillo wakes.', 'A firm landing at Miami jolts Castillo awake.', null],
  [/explains the landing to you on a napkin/, 'explains the flight to you on a napkin', null, null],
  [/A firm landing jolts the cabin, but/, "It wasn't a tidy flight, but", null, 'A hard landing jolts the cabin, but'],
  [/A bumpy landing\./, 'A bumpy flight.', null, null],
  [/"The landing we can fix\."/, '"The rest we can fix."', null, null]];
function landingWords(text, landing){ if(typeof text!=='string' || !landing) return text; const col=(landing==='butter'||landing==='smooth')?1:landing==='firm'?2:landing==='hard'?3:0; if(!col) return text;
  for(const row of LANDING_WORDS){ if(row[col] && row[0].test(text)){ text=text.replace(row[0], row[col]); } } return text; }
AFTER_RESULT.push(function landingMatchesWords(st, job, f, res){ try{ if(!job || job.kind!=='story' || !f || res.crash) return; const o=st.last&&st.last.out; if(o && typeof o.story==='string') o.story=landingWords(o.story, f.landing); }catch(_){} });
/* on a 720-800 px tall screen the Story page's main button (▶ Play chapter) slid below the bottom edge once a
   chapter had a longer quote or a deadline line: on short screens, if the button row would sit below the window,
   it moves up to just under the chapter's one-line summary, so the main action is always in view */
AFTER_RENDER.push(function storyButtonInView(){ try{ if(S.view!=='story' || innerHeight>820) return; const go=document.querySelector('main .sc-next .sc-go'); const hook=document.querySelector('main .sc-next .sc-hook'); if(!go || !hook || go.dataset.moved) return;
  const r=go.getBoundingClientRect(); if(r.bottom + (document.scrollingElement.scrollTop||0) <= innerHeight - 4) return; hook.insertAdjacentElement('afterend', go); go.dataset.moved='1'; go.style.margin='0 0 18px'; }catch(_){} });
/* the very first screen: on a 1280x720 or 1366x768 window "Start the story" sat 150 px below the bottom edge
   with nothing hinting you could scroll. On short screens the setup card packs a little tighter so the whole
   form, Start button included, fits on screen */
document.head.insertAdjacentHTML('beforeend', `<style>@media (max-height:820px){
 main.setup2 .s2-grid{padding-top:14px!important}
 main.setup2 section .setup-card:not(#q):not(#q){padding-top:16px!important;padding-bottom:16px!important;gap:10px!important}
 main.setup2 .setup-card h2{margin:0 0 2px!important}
 main.setup2 .setup-card .field{margin:0!important;gap:4px!important}
 main.setup2 .setup-card .field input{padding-top:8px!important;padding-bottom:8px!important}
 main.setup2 .setup-card fieldset label{padding-top:6px!important;padding-bottom:6px!important;min-height:0!important}
 main.setup2 .setup-card fieldset p,main.setup2 .setup-card fieldset small{margin-top:4px!important;margin-bottom:0!important}
 main.setup2 .setup-card .row.small{margin:0!important}
 main.setup2 .setup-card .btn.big{margin-top:4px!important}
 main.setup2 .setup-card .setup-diff label,main.setup2 .setup-card .setup-back label{padding:7px 12px!important;min-height:0!important;height:auto!important}
 main.setup2 .setup-card .setup-diff p{margin:2px 0 0!important;line-height:1.35!important}
 main.setup2 .s2-side{padding-top:0!important;margin-top:-28px!important}}</style>`);

// 0.99.199: phone Alerts were stamped with the real-world clock (e.g. "02:20 PM") beside game-time messages ("Day 1 · 9:35 AM"). Stamp and show game time.
(function(){ const o=toast; toast=function(msg){ const r=o.apply(this,arguments); try{ const n=S.notifs&&S.notifs[0]; if(n&&S.st&&n.gd==null&&n.m===String(msg)){ n.gd=S.st.day; n.gt=S.st.clock; } }catch(_){} return r; }; })();
(function(){ const o=phoneHTML; phoneHTML=function(tab){ let h=o.apply(this,arguments); try{ if(/ph-notifs/.test(h)){ const L=S.notifs||[]; let i=0; h=h.replace(/(<ul class="ph-notifs">)([\s\S]*?)(<\/ul>)/,(all,a,body,c)=>a+body.replace(/<li><small class="mono">[^<]*<\/small>/g,()=>{ const n=L[i++]; const s=n&&n.gd!=null?`Day ${n.gd} · ${hhmm(n.gt)}`:''; return `<li><small class="mono">${s}</small>`; })+c); } }catch(_){} return h; }; })();

// 0.99.201: desktop app: a clear title strip to drag the window by, plus a thin window border. The native min/max/close buttons sit at the right end of it.
function twStrip(){ const H=document.documentElement; if(!H.classList.contains('tw-app') || document.getElementById('tw-drag')) return; H.classList.add('tw-strip');
  document.head.insertAdjacentHTML('beforeend', `<style id="tw-strip-css">
html.tw-strip{--tbh:38px}
#tw-drag{position:fixed;top:0;left:0;right:0;height:var(--tbh);z-index:2147483646;-webkit-app-region:drag;user-select:none;display:flex;align-items:center;gap:10px;padding:0 14px;background:#08171c;border-bottom:1px solid rgba(232,115,90,.55);color:#9fb4b2;font:600 12px/1 "Instrument Sans","Segoe UI",system-ui,sans-serif;letter-spacing:.06em;cursor:grab}
#tw-drag .grip{width:14px;height:10px;opacity:.6;background:radial-gradient(circle,#9fb4b2 1.2px,transparent 1.6px) 0 0/5px 5px}
#tw-frame{position:fixed;inset:0;z-index:2147483647;pointer-events:none;border:1px solid rgba(159,180,178,.35)}
html.tw-strip body{padding-top:var(--tbh)!important}
html.tw-strip .cut,html.tw-strip .cut-veil,html.tw-strip .title-screen,html.tw-strip .tw-sheet-bg,html.tw-strip .overlay,html.tw-strip .pc-wrap,html.tw-strip .takeover,html.tw-strip .lic-overlay,html.tw-strip .cmd,html.tw-strip .bigmode,html.tw-strip #tw-splash,html.tw-strip .confetti{top:var(--tbh)!important}
html.tw-strip .side,html.tw-strip .topbar,html.tw-strip .cbar,html.tw-strip .band{top:var(--tbh)!important}
html.tw-strip .side{height:calc(100vh - var(--tbh))!important}
html.tw-strip.tw-app .cbar{padding-right:0!important}
@media (max-height:760px){ html.tw-strip main.setup2 section .setup-card:not(#q):not(#q){gap:5px!important;padding-top:12px!important;padding-bottom:12px!important}
 html.tw-strip main.setup2 .setup-card .setup-diff label,html.tw-strip main.setup2 .setup-card .setup-back label{padding:5px 12px!important}
 html.tw-strip main.setup2 .s2-grid{padding-top:8px!important} }
html.tw-strip .tb-in{padding-right:max(16px,env(safe-area-inset-right,0px))}
</style>`);
  document.body.insertAdjacentHTML('afterbegin', `<div id="tw-drag" title="Drag here to move the window · double-click to maximize"><span class="grip"></span>CALM HANDS</div><div id="tw-frame"></div>`); }
try{ if(document.body) twStrip(); else document.addEventListener('DOMContentLoaded', twStrip); }catch(_){}

// 0.99.202: real-life rule (14 CFR 61.133): a commercial pilot without an instrument rating may not carry passengers for hire
// more than 50 nm or at night. The IR now comes before Chapter 4 (a 93 nm charter to Antigua with two passengers), and until then
// passenger work stays within 50 nm and in daylight. Cargo-only work and checkouts with Mari (training, not for hire) are unaffected.
const IR_PAX_NM=50;
function irPaxBlocked(st, j){ if(!st || !j || (st.ratings&&st.ratings.IR) || !(j.pax>0)) return false; if(j.kind==='story' || j.kind==='check' || j.arch==='checkout' || j.lesson || j.network) return false;
  const far=!j.local && AP[j.from] && AP[j.to] && distNm(AP[j.from],AP[j.to])>IR_PAX_NM; const nt=isNight(j.dep||0) || isNight((j.dep||0)+(j.est||30)); return far||nt; }
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function irPaxRule(st, L){ if(!L) return L; return L.filter(j=>!irPaxBlocked(st,j)); });
(function(){ try{ for(const id of ['CR4','LB2','LB3','DZ1']){ const m=STORY.find(x=>x.id===id)||(typeof SPECIALS!=='undefined'&&SPECIALS.find(x=>x.id===id)); if(m){ m.req=m.req||{}; m.req.ratings=[...new Set([...(m.req.ratings||[]),'IR'])]; } }
  RATINGS.IR.unlocks=`Passenger charters beyond 50 nm and at night (without it, a commercial pilot can't carry paying passengers that far or after dark), flights in cloud and low visibility, the Greater Antilles, the Bahamas and South Florida.`;
}catch(_){} })();
try{ const i=LADDER.findIndex(x=>x[0]==='IR'); if(i>=0) LADDER[i][1]='Before chapter 4 · longer charters, night and cloud'; }catch(_){}
AFTER_RENDER.push(function irPaxNote(){ try{ const st=S.st; if(S.view!=='board' || !st || st.ratings.IR || document.getElementById('ir-pax-note')) return; const h=document.querySelector('main .b2-head'); if(!h) return;
  h.insertAdjacentHTML('afterend', `<p id="ir-pax-note" class="small muted" style="margin:4px 0 8px">Until your Instrument Rating, passenger jobs stay within ${IR_PAX_NM} nm and in daylight (real-world rule). Cargo can go farther. <a href="#" data-act="nav" data-v="pilot">Instrument Rating</a></p>`); }catch(_){} });
// 0.99.203: Mari's lessons were built from a local job and kept its label, so the board said "Sightseeing tour" under "Mari's lesson: night circuits".
GEN_JOB_STEPS.push(function lessonLabel(st, L){ (L||[]).forEach(j=>{ if(j.lesson){ j.label=j.lesson==='night'?'Lesson with Mari · night flying':'Lesson with Mari · low cloud'; j.cat='pax'; } }); return L; });

// 0.99.203 design pass (1280x720): the Jobs page shows jobs without scrolling, quieter message pop-up, pay stamped at landing, season note on Jobs, coral setup dots.
document.head.insertAdjacentHTML('beforeend', `<style id="dp203">
main.board2 .b2-story.with-voice figure.sv{display:none!important}
main.board2 .b2-story{padding-top:12px!important;padding-bottom:12px!important;min-height:0!important}
main.board2 .b2-after{margin-top:22px}
.ph-pop{width:280px!important;padding:10px 14px!important}.ph-pop .ph-pop-t{margin:2px 0 8px!important;font-size:13px}
main.setup2 input[type=radio],main.setup2 input[type=checkbox]{accent-color:#e8735a}
</style>`);
AFTER_RENDER.push(function boardJobsFirst(){ try{ if(S.view!=='board') return; const m=document.querySelector('main.board2'); if(!m) return; const list=m.querySelector('.jlist'); if(!list) return;
  let box=m.querySelector('.b2-after'); const movers=[...m.querySelectorAll(':scope > .r6-fw, :scope > .r4-fc, :scope > .gazette')]; if(movers.length){ if(!box){ box=document.createElement('div'); box.className='b2-after'; const foot=m.querySelector(':scope > .b2-foot'); if(foot) foot.before(box); else m.appendChild(box); } movers.forEach(x=>box.appendChild(x)); }
  const stt=m.querySelector('.b2-status'); const st=S.st; if(stt && st && !stt.querySelector('.b2-season')){ const d=demandIndex(st); stt.insertAdjacentHTML('beforeend', `<span class="small muted b2-season" style="margin-left:14px">${esc(seasonName(st))} · charter demand ${d>=1?'+':''}${Math.round((d-1)*100)}%</span>`); }
}catch(_){} });
(function(){ const o=phPop; phPop=function(){ const r=o.apply(this,arguments); try{ clearTimeout(phPop._m2); phPop._m2=setTimeout(()=>{ const d=document.querySelector('.ph-pop'); if(d) d.classList.add('ph-mini'); }, 5000); }catch(_){} return r; }; })();
(function(){ const o=applyResult; applyResult=function(st){ let F=null, top=null; try{ F=fin(st); top=F.ledger[0]; }catch(_){} const r=o.apply(this,arguments);
  try{ if(F){ const fresh=[]; for(const e of F.ledger){ if(e===top) break; fresh.push(e); } if(fresh.length) setTimeout(()=>{ try{ fresh.forEach(e=>{ if(e.d===st.day && st.clock>e.t) e.t=st.clock; }); save(); }catch(_){} }, 0); } }catch(_){} return r; }; })();
