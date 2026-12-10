/* Why each story choice changes Power or Heat, in plain words. Power = how much of the network listens to you (not how
   much Castillo likes you), so every gain or loss says what actually happened. Shown on the choice result everywhere. */
const CHOICE_WHY = {
  CW1:['Dez\'s friends hear you can keep a secret. That makes you useful to them.','You\'re in, but Dez now knows you ask questions.',null],
  CR2:['Word gets around: you carried $400,000 and didn\'t take a dollar. People with real money start asking for you.','Ten thousand richer, and the bag is ten thousand light. Someone may count it.','Dez likes that you checked in first. Careful pilots get more work.'],
  CR3:['You covered for Dez with Mari. He won\'t forget it.','Telling Mari some of it takes a little pressure off you.','You kept your mouth shut. Dez notices.'],
  CR4:['Taking his money makes you one of Castillo\'s people. The cash leaves a trail.','Asking for a cut tells Castillo you mean business. He likes that, and so do the police.','Castillo respects a polite no, and hires you anyway.'],
  CR6:['The ambulance brings police questions, and Castillo\'s people saw you ignore an order.','You did exactly what Castillo wanted. The network notices.','You kept the boy alive and the job mostly quiet. The clinic will remember your face.'],
  CR7:['Castillo likes pilots who clean up after themselves.','The copy is insurance, as long as nobody finds out you made it.',null],
  CR8:['Castillo pays more for a pilot he can\'t replace.','Castillo likes that you look after your crew.','Castillo owes you a favor now, and he keeps score.'],
  CR9:['Reyes calls off the search. You\'re her informant now.','Keeping quiet proves you to Castillo, and makes Reyes dig harder.','Castillo trusts you more than ever. Reyes will find out you lied.'],
  CR10:[null,null,'More planes and crews answer to you now.'],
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
