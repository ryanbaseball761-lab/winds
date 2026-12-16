/* =====================================================================
   feat-story2.js: the middle of the story
   - Reyes keeps closing in between chapter 9 and the end
   - Mari is there between chapter 6 and 13, and after
   - decisions in chapters 7, 8, 10 and 18, and endings that need the right past
   - the twists are set up: Tico before he's "the rat", Castillo and Medina, Hartwell
   ===================================================================== */
function sf(){ try{ return S.st ? flagsOf(S.st) : {}; }catch(_){ return {}; } }
/* a chapter's prologue that changes with what you've done: fn(flags, base) returns the shots */
/* dynamic text hooks chain: a second hook on the same chapter runs on the first one's output instead of replacing it */
const _DYN={pro:{}, brief:{}, out:{}};
function _dynRun(list, base){ let v=base; for(const fn of list){ try{ const r=fn(sf(), Array.isArray(v)?v.slice():v); if(r!=null) v=r; }catch(_){} } return Array.isArray(v)?v.slice():v; }
function proDyn(id, fn){ if(!_DYN.pro[id]){ const base=(PRO[id]||[]).slice(); const L=_DYN.pro[id]=[]; Object.defineProperty(PRO, id, {configurable:true, enumerable:true, get(){ return _dynRun(L, base); }}); } _DYN.pro[id].push(fn); }
/* a text that arrives a few seconds after a chapter's result, once */
const STORY_TEXT_FN={};
function storyText(afterId, msgFn, delay){ const key=afterId+'|'+(storyText.n=(storyText.n||0)+1); STORY_TEXT_FN[key]={fn:msgFn, ch:afterId}; AFTER_RESULT.push(function(st, job, f, res){ if(job.story!==afterId || (res&&res.crash)) return; const w=twW(); w.st2=w.st2||{}; const k=key; if(w.st2[k]) return;
  w.st2p=w.st2p||{}; w.st2p[k]=1; setTimeout(()=>storyTextDeliver(k), delay||7000); }); }
/* the text is written when it arrives, after you've made that chapter's call (it used to be decided a moment before you chose).
   A text still waiting when the game was closed arrives the next time it opens. */
function storyTextDeliver(k){ if(!S.st) return; const st=S.st; const w=twW(); w.st2=w.st2||{}; const pend=w.st2p&&w.st2p[k]; if(!pend || w.st2[k]){ if(w.st2p) delete w.st2p[k]; save(); return; }
  const def=STORY_TEXT_FN[k]; const waiting=typeof choicePending==='function' && choicePending(st); if(def && waiting && waiting.id===def.ch){ setTimeout(()=>storyTextDeliver(k), 5000); return; }
  delete w.st2p[k]; let m=null; try{ m = def ? def.fn(flagsOf(st), st) : (typeof pend==='object' ? pend : null); }catch(_){} if(!m){ save(); return; } w.st2[k]=1; try{ phonePush(Object.assign({_story:1},m)); }catch(_){} save(); }
setTimeout(function storyTextPending(){ try{ const w=S.st&&twW(); if(w&&w.st2p) Object.keys(w.st2p).forEach((k,i)=>setTimeout(()=>storyTextDeliver(k), 4000+i*3000)); }catch(_){} }, 1500);
function addChoice(id, choice){ const m=STORY.find(x=>x.id===id); if(m && !m.choice) m.choice=choice; }

/* ---------- Tico, before he's "the rat" ---------- */
proDyn('CR6', (f,P)=>{ const i=P.findIndex(s=>s[0]==='The ramp'); P.splice(i<0?P.length:i+1, 0, ['The ramp','tico','You\'re the Coral Wing pilot? I load for Mr. Castillo. One day I fly too. You watch.'], ['The ramp',null,'He can\'t be more than twenty. He checks the cargo straps twice and grins at you like you\'re a movie star.']); return P; });
addChoice('CR8', { q:`Castillo meets you on the ramp with an umbrella he doesn't use. "Nobody else would fly that. I owe you. Name it."`, opts:[
  {t:'A bigger cut', out:`"Of course." He says it like he expected nothing else. From now on your envelopes are thicker.`, cash:8000, power:3},
  {t:'Put Tico through flight school', out:`Castillo laughs, then sees you're serious. "The loader?" He shrugs. "Fine. My gift to the boy." Tico hugs you so hard your ribs hurt.`, flag:'ticoSchool', power:1},
  {t:'Nothing now. A favor, later', out:`Castillo looks at you for a long moment. "A favor," he repeats. "Smart. Most people take the money." He doesn't look pleased.`, flag:'castilloFavor', power:2}
]});
storyText('CR10', f=> f.ticoSchool ? {from:'tico', fromName:'Tico', text:`BOSS. I passed the written exam. 92%!!! The instructor says I have good hands. I told him I learned from the best 😎`} : null, 12000);
proDyn('CR11', (f,P)=>{ if(false && f.informant && !P.some(x=>Array.isArray(x)&&/talking to the DEA/.test(x[2]||''))) P.splice(1,0,['The villa',null,'You know exactly who has been talking to the DEA. You\'ve been doing it every Tuesday from a pay phone in Marigot.']);
  if(f.ticoSchool) P.push(['The ramp','tico','I passed my written test, boss. Ninety-two percent. You were right about me.']); return P; });

/* ---------- Reyes closes in ---------- */
storyText('CR9', f=> f.informant ? {from:'reyes', fromName:'Reyes', text:`Tuesdays, 9 PM, the pay phone outside the bakery in Marigot. Don't be late. Don't be clever.`} : f.warned ? {from:'reyes', fromName:'Reyes', text:`Castillo moved two airplanes the night after we talked. Funny timing. I'll remember that.`} : {from:'reyes', fromName:'Reyes', text:`Your lawyer was very good. I wonder who's paying for him.`}, 9000);
storyText('CR10', f=> ({from:'reyes', fromName:'Reyes', text: f.informant ? `Jamaica. A CJ4, tail ending Mike Charlie. Next time tell me before, not after.` : `Nice Citation. Did you know the CJ4 keeps a flight data recorder? I did.`}), 20000);
storyText('CRM', f=> f.informant ? {from:'reyes', fromName:'Reyes', text:`Castillo is looking for a leak. Keep your head down this week.`} : null, 9000);
/* chapter 16: the near-arrest on the ramp */
proDyn('CR15', (f,P)=>{ P.unshift(['Las Américas cargo ramp · 5:50 AM','reyes','Routine inspection. Eighteen tons of flowers. I love flowers.'], ['Cargo ramp',null,'She cuts open the first pallet. Roses. The second. Roses. She stands in front of the third one for a long time.'], ['Cargo ramp','reyes','Next time I open the third one.']); return P; });
/* the warning nobody else gives you: Castillo is talking to Medina (sets up chapter 17) */
storyText('CR15', f=> ({from:'reyes', fromName:'Reyes', text:`Castillo had lunch with Rafael Medina in Kingston on Tuesday. Two hours, private room. Did he mention it? I didn't think so.`}), 15000);
storyText('CRB', f=> ({from:'reyes', fromName:'Reyes', text: f.tipped ? `Three trucks at Cancún and an empty ramp. Somebody tipped you off. Castillo's friends aren't your friends. My number hasn't changed.` : f.informant ? `I heard about the trucks. I told you. Are you ready to end this now?` : `I heard you lost a whole load. Castillo's friends aren't your friends. My number hasn't changed.`}), 9000);
storyText('CRT', f=> ({from:'reyes', fromName:'Reyes', text:`Miami. I know about Miami. I'll be on the ramp either way. What happens when the door opens is up to you.`}), 9000);

/* ---------- Mari ---------- */
storyText('CR7', f=> ({from:'mari', fromName:'Mari', text:`Police came by. They asked if we ever flew a lawyer named Arnaud. I said no. Did I lie?`}), 11000);
proDyn('CR8', (f,P)=>{ P.unshift(['Phone call','mari','Nobody is flying in this. The Coast Guard isn\'t flying in this. Tell me you\'re not flying in this.'], ['Phone call',null,'You tell her you\'re at home. Rain is hammering the hangar roof so hard she can probably hear it.']); return P; });
storyText('CR10', f=> f.paidMari ? {from:'mari', fromName:'Mari', text:`Someone paid off the bank. All of it. The bank won't say who. I'm not stupid, you know. Thank you. And please stop.`} : (f.toldMari ? {from:'mari', fromName:'Mari', text:`I asked you to stop. Now you're wearing a watch I couldn't afford. We should talk.`} : {from:'mari', fromName:'Mari', text:`Dez says you're doing charters "for a friend." Your friend pays very well. We should talk.`}), 30000);
proDyn('CR12', (f,P)=>{ P.unshift(['Grand Cayman · hotel bar · 7:55 AM',null,'On your way out, you see Castillo in the hotel bar with a man in a white guayabera. You only see his back. When you look again, they\'re both gone.']); const i=P.findIndex(s=>s[0]==='Phone call'); P.splice(i<0?1:i+1,0,['Phone call','mari','He\'s been my mechanic for twelve years. Whatever you two are into, you get him out.'],['Phone call',null,'She hangs up before you can answer.']); return P; });
storyText('CR13', f=> f.mari||f.mariBooks ? null : {from:'mari', fromName:'Mari', text: f.paidMari ? `It's all yours now, the hangar and whatever's left in the account. Don't call. I'll know if you're okay. I always do.` : `It's all yours now, the hangar and the debts. Don't call. I'll know if you're okay. I always do.`}, 14000);
storyText('CR15', f=> (!f.mari && !f.mariBooks && S.st && S.st.story.done.CR13) ? {from:'mari', fromName:'Mari', text:`Saw your airline on the news. Caribe Cargo. Nice paint. Congratulations, I guess.`} : null, 26000);

/* ---------- Castillo and Medina, and Hartwell ---------- */
proDyn('CR10', (f,P)=>{ P.unshift(['St. Croix · hotel terrace · that evening',null,'At the next table, Lionel Hartwell, the Englishman from the San Juan hangar, is reading the Financial Times. Castillo raises a glass to him. The man doesn\'t raise one back.'], ['The terrace','castillo','Lionel Hartwell. He owns half of Mustique and owes me the other half. You met him in San Juan, with the jet. He remembers you, believe me.']); return P; });

/* ---------- new decisions ---------- */
addChoice('CR7', { q:`Unloading at San Juan, you find Arnaud's laptop bag under the rear seat. He forgot it in the rush. Castillo's people will come looking for it.`, opts:[
  {t:'Give it to Castillo', out:`Castillo's driver takes it without a word. That night your envelope has an extra thousand in it, and a note: "Thank you for being tidy." Two days later, Arnaud is found floating in San Juan harbor. Castillo calls: "Loose ends. Not yours."`, cash:1000, power:3, flag:'gaveBag'},
  {t:'Copy the laptop, then hand it over', out:`It takes eleven minutes in a locked hangar bathroom. The bag goes to Castillo. The copy flies home with you and goes into a fuel drum nobody ever opens. Two days later, Arnaud is found floating in San Juan harbor.`, heat:3, flag:'arnaudCopy'},
  {t:'Throw it in the sea', out:`You drop it off the end of the fishing pier at 2 AM. Whatever Arnaud was afraid of, now nobody will ever know. Two days later, Arnaud is found floating in San Juan harbor, and you stop sleeping well.`, con:-1, flag:'bagSea'}
]});
addChoice('CR10', { q:`Castillo slides an envelope across the table, the biggest one yet. "Don't spend it all on airplanes."`, opts:[
  {t:'Pay off Coral Wing\'s bank loan, anonymously', out:`It takes one phone call and a bank in Nevis that doesn't ask questions. Somewhere, Mari is reading a letter that says her debt is gone.`, cash:-20000, flag:'paidMari'},
  {t:'Start a stash nobody knows about', out:`A safety deposit box in Curaçao, under a name that isn't yours. The first thing in it is this envelope. It won't be the last.`, flag:'stash'},
  {t:'Put it back into the business', out:`"Good," Castillo says, and he means it. "Money that sits still is money that gets found." You're in deeper now. It feels like the right size.`, power:5}
]});
addChoice('CR16', { q:`Eighty tons on the ramp at Montego Bay. Castillo's buyers are on their way. For about twenty minutes, nobody is counting.`, opts:[
  {t:'Deliver every kilo', out:`The buyers count it twice and come up exact both times. Word gets around: your loads are never light. That's worth more than any one load.`, power:6},
  {t:'Take ten tons off for yourself', out:`Ten tons go to a warehouse in Ocho Rios that only you know about. If Castillo notices, he doesn't say so. Yet.`, flag:'skim2', heat:4},
  {t:'Text Reyes where the load is going', out:`Two words and an address, from a phone you throw in the bay afterwards. Three days later, the buyers' warehouse is on the news.`, flag:'tipReyes', heat:-6, power:-4}
]});

/* ---------- endings you earn ---------- */
(function(){ if(typeof ENDING_REQ==='undefined') return; const w=ENDING_REQ.witness;
  ENDING_REQ.witness=c=>(c.flags.arnaudCopy||c.flags.tipReyes) ? null : w(c);
  ENDING_REQ.ghost=c=>(c.flags.stash||c.flags.skim||c.flags.skim2||c.flags.medinaDeal) ? null : `You never put anything aside`;
  const h=ENDING_REQ.home; ENDING_REQ.home=c=>(c.flags.paidMari||c.flags.mariBooks) ? null : h(c); })();
/* and the years-later lines for the new choices */
(function(){ const base=epilogue; epilogue=function(st){ const L=base(st); const f=flagsOf(st);
  if(f.arnaudCopy) L.push(crime(st).ending==='witness' ? `You gave Reyes the copy of Arnaud's files too. She never told you who else was on it.` : `Arnaud's files are still in a fuel drum in hangar three. Some nights you think about who else is on it.`);
  if(f.paidMari){ const e=crime(st).ending; L.push(!(f.mari||f.mariBooks) ? `Mari's postcards never mention the bank letter. You never ask.` : (e==='ghost'||e==='witness') ? `Nobody ever told Mari who paid off the bank. One day she stopped wondering.` : (e==='walk'||e==='home') ? `Mari never mentions the bank letter, and you never ask.` : `Coral Wing Air still flies the 7 a.m. mail run. Mari never mentions the bank letter, and you never ask.`); }
  if(f.stash) L.push(`There's a safety deposit box in Curaçao that nobody else knows about. You've stopped counting what's in it.`);
  if(f.ticoSchool && f.ticoRan){ const i=L.findIndex(x=>/^Tico flies crop dusters in Belize now\./.test(x)); const t=`Tico got his license in Belize and flies crop dusters there now. His first logbook entry says: "For the boss."`; if(i>=0) L[i]=t; else L.push(t); }
  return L; }; })();

/* "Previously" lines and a reaction from someone who matters, for every new decision */
(function(){ if(typeof CHOICE_RECAP==='undefined') return; Object.assign(CHOICE_RECAP, {
  CW1:['You kept Dez\'s two hundred and said nothing.','You took Dez\'s money and asked about the box. He said rum. Mostly.','You handed Dez his money back and told him to use the manifest.'],
  CR3:['You told Mari it was a random check. She didn\'t believe you.','You told Mari part of the truth. She asked you to stop.','You walked past Mari without a word.'],
  CR7:['You gave Arnaud\'s bag to Castillo.','You copied Arnaud\'s drive before you gave his bag to Castillo.','You threw Arnaud\'s bag into the sea.'],
  CR8:['Castillo paid you more for the storm.','You asked Castillo to send Tico to flight school.','Castillo owes you a favor for the storm.'],
  CR10:['You paid off Coral Wing\'s bank loan without telling Mari.','You started a stash in Curaçao.','You put your money back into Castillo\'s network.'],
  CR16:['You delivered all eighty tons.','You kept ten tons for yourself.','You tipped off Reyes about the buyers.']
}); })();
(function(){ if(typeof REACT==='undefined') return; Object.assign(REACT, {
  CR7:[['castillo','Tidy people live longer. Remember that.'],['dez','You look like you haven\'t slept, rookie. Whatever it is, don\'t tell me.'],['dez','Castillo\'s people are tearing San Juan apart looking for a laptop. Glad it isn\'t us, rookie.']],
  CR8:[['castillo','Money. Good. I understand money.'],['tico','Flight school?! Boss. BOSS. I won\'t let you down.'],['castillo','A favor. I\'ll remember you asked for that.']],
  CR10:[['dez','Mari cried in the office today. Happy crying. I think.'],['castillo','Curaçao is lovely this time of year. I hear.'],['castillo','Now you\'re family.']],
  CR16:[['dez','Exact to the kilo. Word travels, rookie. Now everybody wants your planes.'],null,['reyes','Thank you. Delete this number.']]
}); })();

/* =====================================================================
   The free part, built to sell the rest
   ===================================================================== */
/* Mari: one warm scene, so you know what you're risking */
proDyn('CR4', (f,P)=>{ P.unshift(['Coral Wing Air · 7:10 AM','mari','Sit. I made you eggs. Don\'t tell anyone, I have a reputation.'], ['Mari\'s office',null,'On the wall behind her desk there\'s a photo: Mari at nineteen, grinning on the wing of the same old Cessna that\'s still in the hangar. "My father\'s airplane," she says. "I\'m not losing it to a bank."']); return P; });
/* Castillo: polite, and you find out what polite costs */
proDyn('CR5', (f,P)=>{ const i=P.findIndex(s=>s[1]==='castillo'); P.splice(i<0?P.length:i+1, 0, ['Phone call','castillo','Before you, I had a pilot called Ruben. Good hands, like yours. He counted the bags once. Just once.'], ['Phone call',null,'He lets the silence sit there. Then he asks whether you\'ve had breakfast.']); return P; });
/* the cliffhanger closes on the cold open: you've already seen where this ends */
(function(){ return; if(typeof CLIFF_SHOTS==='undefined' || CLIFF_SHOTS._ff) return; CLIFF_SHOTS.push(
  {card:true, kicker:'Two years later', title:'Miami', sub:'<p>2:14 AM. Rain on the windshield of a Boeing 747.</p>', auto:2200},
  ['Miami cargo ramp · 2:14 AM',null,'Blue lights circling the ramp. A woman in a rain jacket stands by the nose gear with a badge in her hand.'],
  ['Miami cargo ramp','reyes','Two years, pilot. I told you I\'d see you soon.']); CLIFF_SHOTS._ff=1; })();

/* the offer speaks to the player's own story: what they did, and what it's going to cost them */
function yourStoryLines(st){ const f=flagsOf(st), ch=crime(st).choice||{}; const L=[];
  if(ch.CW1===0) L.push(['You kept Dez\'s two hundred dollars.','Dez never forgets a favor. Or a debt.']);
  else if(f.cleanStart) L.push(['You handed Dez his money back.','He\'ll need you to be that honest one day. It won\'t be easy.']);
  else if(f.askedBox) L.push(['You asked what was in the box.','Rum, mostly. You\'ll find out about the rest.']);
  if(f.skim) L.push(['You kept a bundle from the Nevis bag.','Somebody counted. Castillo always counts.']);
  else if(f.askedDez) L.push(['You called Dez before you handed over the bag.','Careful people last longer with Castillo. Not forever.']);
  if(f.lieMari) L.push(['You lied to Mari at the bottom of the stairs.','She\'ll find the money. And she\'ll remember the stairs.']);
  else if(f.toldMari) L.push(['You told Mari part of the truth.','She asked you to stop. You didn\'t.']);
  else if(f.silentMari) L.push(['You walked past Mari without a word.','She\'s still waiting for you to say something.']);
  if(f.politeNo) L.push(['You turned down Castillo\'s envelope.','He liked that. That\'s worse than if he hadn\'t.']);
  else if(ch.CR4!=null) L.push(['You took Castillo\'s money.','He doesn\'t forget who says yes.']);
  L.push(['Somebody photographed you in San Juan.','She\'s sitting in your chair right now.']);
  return L.slice(0,4); }
(function(){ const base=offerSheet; offerSheet=function(){ const r=base.apply(this,arguments); setTimeout(()=>{ const lede=document.querySelector('.tw-sheet .offer-lede'); if(!lede||!S.st||lede.parentElement.querySelector('.offer-you')) return; const L=yourStoryLines(S.st); if(!L.length) return;
  lede.insertAdjacentHTML('afterend', `<div class="offer-you"><p class="label">Your story so far</p><ul>${L.map(([a,b])=>`<li><b>${esc(a)}</b> <span>${esc(b)}</span></li>`).join('')}</ul></div>`); }, 30); return r; }; })();
document.head.insertAdjacentHTML('beforeend', `<style id="offer-you">
.tw-sheet .offer-you{margin:14px 0 6px;padding:14px 16px;background:rgba(255,255,255,.04);border-radius:6px}
.tw-sheet .offer-you .label{margin:0 0 6px}
.tw-sheet .offer-you ul{list-style:none;margin:0;padding:0}
.tw-sheet .offer-you li{padding:5px 0}
.tw-sheet .offer-you li b{display:block;font-weight:600}
.tw-sheet .offer-you li span{color:var(--amb);font-family:var(--f-hand,'TW Hand');font-size:1.12em}
</style>`);

/* ---------- the money matches the story: Castillo's cut, paid in dirty cash ----------
   The script says chapter 5 pays "more than you made all last year"; the flight fee alone was $3,100.
   Each crime chapter now adds a cash cut on top, as dirty money you have to launder (25% with Dez, less later). */
const STORY_CUTS={CR5:20000, CR6:8000, CR7:8000, CR8:15000, CR10:30000, CR11:12000, CR14:40000, CR15:50000, CR16:100000, CRT:60000};
AFTER_RESULT.push(function storyCut(st, job, f, res){ if(job.kind!=='story' || res.crash) return; const amt=STORY_CUTS[job.story]; if(!amt) return; const c=crime(st); c.cuts=c.cuts||{}; if(c.cuts[job.story]) return;
  c.cuts[job.story]=amt; c.dirty=(c.dirty||0)+amt; const o=st.last&&st.last.out; if(o&&o.notes) o.notes.unshift(`Castillo's cut: ${money(amt)} in cash. It's dirty: launder it on the Money page before you spend it.`); save(); });

/* a chapter only counts where the story happens: land somewhere else and it stays open (no cut), with a free ride back */
AFTER_RESULT.unshift(function storyWrongField(st, job, f, res){ if(job.kind!=='story' || res.crash || !f) return; const at=f.landedAt||job.to; if(at===job.to || job.local) return;
  const id=job.story; if(st.story&&st.story.done) delete st.story.done[id]; job._wrongField=at;
  const o=st.last&&st.last.out; if(o&&o.notes) o.notes.unshift(`You landed at ${at}, not ${job.to}. The story happens at ${job.to}: this chapter isn't finished. Fly it again from the Story page; the ride back to ${job.from} is free.`); save(); });
/* and no cut for a chapter that didn't count */
(function(){ const i=AFTER_RESULT.findIndex(f=>f.name==='storyCut'); if(i<0) return; const base=AFTER_RESULT[i]; AFTER_RESULT[i]=function storyCut(st,job,f,res){ if(job._wrongField) return; return base(st,job,f,res); }; })();

/* New Game+ replays the story's texts and scenes too, not just the chapters */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="ng-start"]'); if(!b||!S.st||!b.dataset.ok) return; const st=S.st, ng0=crime(st).ng||0; setTimeout(()=>{ if(S.st!==st || (crime(st).ng||0)===ng0) return; const w=twW();
  ['st2','st2p','raidDay','raidPending','mariExtra','gz','brokeScene','iv','ivDue','ivOpened','comeback','cleanUntil'].forEach(k=>delete w[k]); if(w.r5){ delete w.r5.halIntro; w.r5.gseen={}; }
  if(w.phone&&w.phone.seen) for(const k of Object.keys(w.phone.seen)) if(/C[RW][0-9MBT]|VJ|HW|story/i.test(k)) delete w.phone.seen[k];
  st.ui=st.ui||{}; delete st.ui.cliffSeen; save(); }, 0); }, true);

/* story results speak the story's language: Castillo pays and docks, not "the client" */
AFTER_RESULT.push(function storyNoteWords(st, job){ if(job.kind!=='story' || !CRIME.some(m=>m.id===job.story)) return; const o=st.last&&st.last.out; if(!o||!o.notes) return; const crimeOn=crime(st).on; const who=(['CRT','CR17'].includes(job.story) || (job.story!=='CR16' && (crime(st).flags||{}).war)) ? 'The buyers' : 'Castillo';
  o.notes=o.notes.map(n=>n.replace(/^The client docked your pay for a rough flight: you get (\d+)% of the fare\./, crimeOn?who+' docked your fee for a rough flight: you get $1% of it.':'Your fee was cut for a rough flight: you get $1% of it.')
    .replace(/^Client tip for an excellent flight:/, crimeOn?(who==='Castillo'?'Castillo liked how you flew it:':'The buyers liked how you flew it:'):'A bonus for an excellent flight:')
    .replace(/^(?:The passengers|Your passenger) loved the ride: (\$[\d,]+) comfort bonus\./, 'A smooth ride, and somebody noticed: $1 extra.')); });

/* ---------- continuity (1.0) ---------- */
/* chapter 18: why you're flying a load for the man who just sold you out */
proDyn('CR16', (f,P)=>{ const line = f.war
    ? ['Phone call','castillo','You stole my pilots. Fine. But my buyers in Jamaica want eighty tons, and only you can fly the big airplane. Business is business.']
    : (f.tipped ? ['Phone call','castillo','Cancún was a misunderstanding. The Medinas went home with nothing, and so did I. Make it up to me: eighty tons, the biggest run we ever did.'] : ['Phone call','castillo','No hard feelings about Cancún, eh? The Medinas got lucky. Make it up to me: eighty tons, the biggest run we ever did.']);
  const after = f.war ? ['The ramp',null,'He needs you. For the first time, you both know it.'] : ['The ramp',null,'You smile into the phone and say yes. You\'re still writing everything down.'];
  P.splice(1, 0, line, after); return P; });
/* briefings and landing lines that follow what you actually chose */
function briefDyn(id, fn){ const m=STORY.find(x=>x.id===id); if(!m||!m.brief) return; if(!_DYN.brief[id]){ const base=m.brief.slice(); const L=_DYN.brief[id]=[]; Object.defineProperty(m,'brief',{configurable:true, enumerable:true, get(){ return _dynRun(L, base); }, set(v){} }); } _DYN.brief[id].push(fn); }
function outDyn(id, key, fn){ const m=STORY.find(x=>x.id===id); if(!m||!m.out||m.out[key]==null) return; const k=id+'|'+key; if(!_DYN.out[k]){ const base=m.out[key]; const L=_DYN.out[k]=[]; Object.defineProperty(m.out, key, {configurable:true, enumerable:true, get(){ return _dynRun(L, base); }, set(v){} }); } _DYN.out[k].push(fn); }
/* The Medinas: Tico only talks about flight school if you sent him */
briefDyn('CRM', (f,B)=>{ if(!f.ticoSchool) B=B.map(x=>x.replace('chattering about flight school','chattering about the new jet')); return B; });
/* Heavy: Mari is only in the right seat if she's your partner */
outDyn('CR16','good', (f,t)=> f.mari ? t : t.replace('Mari, in the right seat, just shakes her head and laughs.','Your first officer just shakes his head and laughs.'));
/* The Last Run: if Reyes has the ledgers, you don't */
briefDyn('CR17', (f,B)=> B.map(x=>{ const pilots=f.war||f.castilloPilots; if(f.ledgers) return x.replace('And you hold the airline, the ledgers, the routes and the pilots', pilots?'The ledgers are with her now. You hold the airline, the routes and the pilots':'The ledgers are with her now. You hold the airline and the routes'); return pilots ? x : x.replace('the airline, the ledgers, the routes and the pilots','the airline, the ledgers and the routes'); }));

/* who is still around to text you: Dez is in prison if you let him take the fall, Mari has left the island if you let her go.
   Only messages the story wrote for that moment come from them after that. */
function castGone(st, who){ if(!st) return false; const d=(st.story&&st.story.done)||{}, f=flagsOf(st);
  if(who==='dez') return !!(d.CR12 && f.dezJail); if(who==='mari') return !!(d.CR13 && !f.mari && !f.mariBooks); if(who==='tico') return !!(d.CR11 && !f.ticoRan && !f.ticoHidden); return false; }
(function(){ const base=phonePush; phonePush=function(m){ try{ if(m && !m._story && !m.pid && (castGone(S.st, m.from) || (m.from==='dez' && S.st.story && S.st.story.done.CR11 && !S.st.story.done.CR12))){ if(!m.generic) return; const d=(S.st.story&&S.st.story.done)||{}; const e=crime(S.st).ending; m=Object.assign({}, m, {from:'contact', fromName: (d.CR15 && (!e || e==='kingpin')) ? 'Caribe Cargo ops' : 'Coral Wing ops'}); return base.call(this, m); } }catch(_){} return base.apply(this, arguments); }; })();
/* the coach on the radio has to be someone who's actually around: not Dez the day he's arrested or once he's in prison,
   not Mari once she's left. In a story chapter they're on the radio unless they're really aboard. */
const STORY_ABOARD={CW1:['dez'], CR13:['mari']};
(function(){ const base=coachFor; coachFor=function(job){ const st=S.st; const k=base(job); if(!st||!job) return k;
  const away=c=> castGone(st,c) || (c==='dez' && (job.story==='CR12' || (st.story.done.CR11 && !st.story.done.CR12)));
  if(!away(k)) return k; const alt=(job.chars||[]).find(c=>COACH_PILOTS.includes(c)&&CAST[c]&&!away(c)); if(alt) return alt;
  if(!away('mari')) return 'mari'; if(!away('dez')) return 'dez'; return (st.story.done.VJ1 || !CAST.wilkins) ? 'abe' : 'wilkins'; }; })();   /* Abe only once you've met him on the Starling */
function coachAboard(job){ if(!job||job.kind!=='story') return true; const f=sf(); const on=(STORY_ABOARD[job.story]||[]).slice(); if(job.story==='CR16'&&f.mari) on.push('mari'); return on.includes(coachFor(job)); }
AFTER_RENDER.push(function coachWhere(){ const a=S.st&&S.st.active; if(!a||coachAboard(a.job)) return; document.querySelectorAll('main p.tiny.muted').forEach(p=>{ if(/ is riding along today\.$/.test(p.textContent)) p.textContent=p.textContent.replace(/ is riding along today\.$/,' is on the radio today.'); }); });
/* a chapter's decision is never skipped: if the game closed while it was on screen, it waits for you */
function choicePending(st){ try{ const L=st&&st.last, j=L&&L.job; if(!j||j.kind!=='story'||(L.res&&L.res.crash)) return null; const m=CRIME.find(x=>x.id===j.story); if(!m||!m.choice) return null; return crime(st).choice[m.id]==null ? m : null; }catch(_){ return null; } }
setTimeout(function choiceRecover(){ const st=S.st; if(!st||!choicePending(st)||S.showResult) return; if(document.querySelector('.title-screen')){ setTimeout(choiceRecover, 1500); return; } S.view='flight'; S.showResult=true; S.keepScroll=false; render(); window.scrollTo(0,0); }, 1200);
AFTER_RENDER.push(function choiceWaiting(){ const st=S.st; if(!st||S.showResult||!['story','board'].includes(S.view)) return; const m=choicePending(st); if(!m) return; const main=document.querySelector('main'); if(!main||main.querySelector('.choice-waiting')) return; const L=st.last; const ak=L&&L.job?L.job.id+':'+(L.job.accepted||'')+':'+(L.res&&L.res.score):''; const seen=!!((crime(st).afterSeen||{})[ak]); const h=seen?crimeChoiceHTML(st):`<section class="panel"><p>The chapter isn't over yet.</p><button class="btn primary" data-act="see-result">Continue the story ▶</button></section>`; if(!h) return;
  main.insertAdjacentHTML('afterbegin', `<div class="choice-waiting"><p class="label" style="color:var(--amb)">Unfinished business · ${esc(m.title)}</p>${h}</div>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="accept"],[data-act="accept-story"],[data-act="story-go"],[data-act="own-go"],[data-act="fly-practice"]'); if(!b||!S.st) return; const m=choicePending(S.st); if(!m) return;
  e.preventDefault(); e.stopImmediatePropagation(); toast(`Finish “${m.title}” first: there's a decision waiting.`); const skip=typeof uiP==='function'&&uiP().skipCuts; if(skip){ S.view='flight'; S.showResult=true; } else { S.view='story'; S.showResult=false; } render(); window.scrollTo(0,0); }, true);

document.addEventListener('click', e=>{ if(!e.target.closest('[data-act="see-result"]')||!S.st) return; S.view='flight'; S.showResult=true; S.keepScroll=false; render(); window.scrollTo(0,0); });
