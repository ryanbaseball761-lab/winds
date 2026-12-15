/* =====================================================================
   feat-next.js (1.0 run-up)
   1. First flights: the "how this works" steps sit above the ticket, dispatch stays folded.
   2. More story in the air: extra beats on thin chapters, and radio/phone moments on ordinary jobs.
   ===================================================================== */

/* ---------- 1. first flights ---------- */
AFTER_RENDER.push(function firstFlightLayout(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||a.started||S.showResult) return;
  if(((st.log||[]).length)>=3) return; const m=document.querySelector('main'); if(!m) return;
  const q=s=>m.querySelector(':scope > '+s); const pass=q('section.pass'), how=q('section.fl-how'), disp=q('details.dispatch');
  if(how && pass && how.previousElementSibling!==pass.previousElementSibling){ pass.before(how); how.classList.add('fl-how-first'); }
  if(disp){ disp.open=false; const more=q('details.flight-more'); if(more) more.before(disp); }
  const go=pass&&pass.querySelector('[data-act="fly-start"], .btn.primary'); if(go && !go.dataset.ff){ go.dataset.ff=1; const hint=document.createElement('span'); hint.className='small muted ff-hint'; hint.textContent=`Press this once you're sitting at ${a.job.from} in MSFS.`; go.parentElement && go.parentElement.appendChild(hint); } });
document.head.insertAdjacentHTML('beforeend', `<style id="ffl">
main .fl-how-first{margin-bottom:14px}
main .ff-hint{display:block;flex-basis:100%;margin-top:6px}
</style>`);

/* ---------- 2a. extra story beats (appended only after the existing ones, so choice indexes never move) ---------- */
(function(){ const PH={climb:1,cruise:2,descent:3,final:4};
  const more={
    CW1:['descent','dez',`See the fence past the ramp? White truck. Taxi to him, not the terminal.|Dez has done this before.`],
    CR4:['descent','castillo_seat',`You didn't ask what's in the briefcases. Good. Most pilots ask.|He goes back to watching the sea, as if he's already decided something.`],
    CR6:['descent','self',`Nobody in the back says a word for the rest of the descent. You can hear every breath the boy takes.`],
    CR9:['descent','radio',`St. Croix approach. After landing, taxi to the customs ramp and remain with the aircraft.|Remain with the aircraft. They never say that.`],
    CRM:['descent','self',`The dark jet peels away to the south and switches its lights on, just for a second.|A message. We know your route.`],
    CR11:['descent','tico',`I didn't talk to them. I swear on my mother. You believe me, right?|He finally looks up at you.`],
    CR13:['descent','mari',`Land us soft, okay? Whatever happens after this, land us soft.`],
    CRB:['descent','radio',`Cancún approach. Be advised, a lot of vehicles near your cargo stand tonight.|Lots of vehicles. None of them have their lights on.`],
    CR17:['descent','castillo_seat',`Remember that Cessna with the cracked seat? Look at you now.|He almost sounds proud. That's the worst part.`]
  };
  Object.keys(more).forEach(id=>{ const L=(BEATS[id]=BEATS[id]||[]); const b=more[id]; let last=0; L.forEach(x=>{ const at=Array.isArray(x)?x[0]:(x&&typeof x==='object')?x.at:null; if(at&&PH[at]>last) last=PH[at]; }); if(PH[b[0]]>=last) L.push(b); });
})();

/* ---------- 2b. radio and phone moments on ordinary flights ---------- */
const AIR_MOMENTS = [
  // network runs
  {k:'tico1', net:true, need:['CR10'], not:['CR11'], who:'tico', text:`Boss, you see the moon tonight? Big one. Good night for flying. Bad night for hiding.`},
  {k:'tico2', net:true, need:['CR10'], not:['CR11'], who:'tico', text:`Cargo's strapped tight. I checked twice. Okay, three times.`},
  {k:'radar', net:true, heat:30, who:'self', text:`The radar warning chirps once, then goes quiet.|Someone painted you. Maybe nobody's looking.`},
  {k:'radar2', net:true, heat:55, who:'radio', text:`Unidentified aircraft, squawk one-two-zero-zero and say intentions.|You don't answer. Nobody calls again.`},
  {k:'cast1', net:true, need:['CR4'], not:['CR17'], who:'castillo', text:`Just checking you're on time. I like people who are on time.`},
  {k:'cast2', net:true, need:['CR7'], not:['CRB'], who:'castillo', text:`When you land, don't call me. I'll know.`},
  {k:'dez1', net:true, need:['CR2'], not:['CR11'], who:'dez', text:`Mari asked where you are. I said fuel stop. Don't make me a liar.`},
  {k:'med1', net:true, need:['CRM'], not:['CRT'], who:'radio', text:`Hola, Castillo's pilot. Nice route. Be a shame if something happened to it.|Static, then nothing. Medina's people.`},
  {k:'night', net:true, night:true, who:'self', text:`No moon, no lights, just the instruments and the hum of the airplane.|This is the part they pay you for.`},
  // legit flights
  {k:'mari1', net:false, not:['CR13'], home:true, who:'mari', text:`Smooth departure. I watched from the office. Don't let it go to your head.`},
  {k:'mari2', net:false, need:['CR3'], not:['CR13'], who:'mari', text:`Invoices are paid this month. First time in a year. Whatever you're doing, keep doing it.|You don't answer that one.`},
  {k:'pax1', net:false, pax:true, small:true, who:'self', text:`The passenger by the window is filming the coastline. You give the wing a gentle dip so he gets the shot.`},
  {k:'pax2', net:false, pax:true, who:'self', text:`Someone in the back starts clapping when the turbulence stops. A couple of others join in.`},
  {k:'pax3', net:false, pax:true, kid:true, who:'self', text:`A kid in row two has his face pressed to the window the whole way. You remember that feeling.`},
  {k:'reyes1', net:false, need:['CR9'], not:['CR17'], who:'reyes', text:`Nice flying today. Legal flying. I like that version of you.|Reyes. She has your number now.`},
  {k:'atc1', net:false, toHome:true, who:'radio', text:`Juliana approach, traffic is a seaplane, low, eleven o'clock. He doesn't talk to anybody, so keep your eyes open.`},
  {k:'calm', net:false, who:'self', text:`Blue water, white sand, nothing on the radio. Some days this is just a good job.`},
  // weather, any job
  {k:'storm', storm:true, who:'radio', text:`All stations, a line of cells building south of the islands. Expect moderate turbulence below eight thousand.|Tighten your belt.`},
  {k:'storm2', storm:true, who:'self', text:`Lightning flickers inside the clouds off your left wing. Nobody in the islands is flying for fun today.`}
];
function airMomentFor(st, a){ const j=a.job; if(j.kind==='story'||j.practice||j.local) return null; const c=crime(st), done=(st.story&&st.story.done)||{}; const night=a.toMin!=null?(a.toMin>=1170||a.toMin<330):!!j.night;
  const seen=(twW().airSeen=twW().airSeen||{}); const day=st.day||0; const storm=typeof stormOn==='function' && stormOn(day);
  const L=AIR_MOMENTS.filter(m=> (m.net==null || !!j.network===m.net) && (!m.need||m.need.every(x=>done[x])) && (!m.not||!m.not.some(x=>done[x])) && (!m.heat||(c.on&&c.heat>=m.heat)) && (!m.night||night) && (!m.storm||storm) && (!m.pax||(j.pax||0)>0) && (!m.home||j.from==='TNCM') && (!m.toHome||j.to==='TNCM') && (!m.kid||((j.pax||0)>=2 && !['rig','cricket','team','band','vip_ceo','kite','film','dive','divers','crewswap','horses','medevac_jet','doctor','surveyor','mainland'].includes(j.arch))) && (!m.small||!['airliner','widebody','regional'].includes((AC[j.ac]||{}).cls)) && (!m.net||c.on) && !(seen[m.k] && day-seen[m.k]<6));
  if(!L.length) return null; const pick=L[hashStr(j.id+'|air')%L.length]; return pick; }
SIM_TICK.push(function airMoments(){ const st=S.st, a=st&&st.active; if(!a||!a.started||a.airSaid||S.simState!=='live'||a.job.kind==='story') return;
  if(a.order && a.order.state==='active') return; if(document.querySelector('.beat, .cut')) return; if(Date.now()-BEAT.last<60000) return;
  const f=typeof fevPlan==='function'?fevPlan(a):null; if(f && f.type && !f.done) return;   // ATC and failures first
  if(hashStr(a.job.id+'|airp')%100>=55){ a.airSaid=1; return; }
  const rec=S.sim&&S.sim.recorder; if(!rec||!rec.takeoff||(Date.now()-rec.takeoff.t)<3*60000) return;
  const ph=beatPhase(a); if(!ph||!ph.cruise||ph.descent) return;
  const m=airMomentFor(st,a); a.airSaid=1; if(!m){ save(); return; } twW().airSeen[m.k]=st.day||0; BEAT.last=Date.now(); save();
  showBeat(a,{at:'cruise', who:m.who, text:m.text}, 97); });

/* ---------- 3. your path: every decision so far, the roads not taken, and what's still ahead ---------- */
function pathMapHTML(st){ const M=mainChapters().filter(m=>m.choice&&m.choice.opts); if(!M.length) return ''; const ch=crime(st).choice||{}, done=st.story.done||{};
  let nextShown=0; const rows=M.map((m,ix)=>{ const n=mainChapters().indexOf(m)+1; const i=ch[m.id];
    if(done[m.id] && i!=null){ return `<li class="pm-n done"><span class="pm-dot"></span><div><p class="pm-h"><b>${n}. ${esc(m.title)}</b></p><p class="pm-c">${esc(m.choice.opts[i].t)}</p><p class="pm-o">${m.choice.opts.map((o,k)=>k===i?'':`<span>${esc(o.t)}</span>`).filter(Boolean).join('')}</p></div></li>`; }
    if(done[m.id]) return `<li class="pm-n done"><span class="pm-dot"></span><div><p class="pm-h"><b>${n}. ${esc(m.title)}</b></p></div></li>`;
    if(nextShown++>=2) return '';
    return `<li class="pm-n ahead"><span class="pm-dot"></span><div><p class="pm-h">${n}. ${nextShown===1?esc(m.title):'???'}</p><p class="pm-o"><span>${m.choice.opts.length} ways this can go</span></p></div></li>`; }).filter(Boolean);
  const made=M.filter(m=>done[m.id]&&ch[m.id]!=null).length;
  return `<section class="panel pm"><div class="row between"><h3>Your path</h3><span class="small muted">${made} of ${M.length} big decisions made</span></div><p class="small muted">The choice you made is in bold. The faded ones are the roads you didn't take. Start a new career to try them.</p><ol class="pm-l">${rows.join('')}</ol></section>`; }
AFTER_RENDER.push(function pathMap(){ if(S.view!=='story'||(S.storyTab||'chapter')!=='case'||!S.st) return; const m=document.querySelector('main'); if(!m||m.querySelector('.pm')) return;
  const h=pathMapHTML(S.st); if(!h) return; const so=[...m.querySelectorAll('section.panel')].find(p=>/The story so far/.test(p.textContent)); if(so) so.insertAdjacentHTML('afterend',h); else m.insertAdjacentHTML('beforeend',h); });
document.head.insertAdjacentHTML('beforeend', `<style id="pm">
main .pm-l{list-style:none;margin:16px 0 0;padding:0 0 0 6px;position:relative}
main .pm-l:before{content:"";position:absolute;left:11px;top:8px;bottom:8px;width:2px;background:rgba(255,255,255,.08)}
main .pm-n{display:flex;gap:14px;padding:8px 0;position:relative}
main .pm-dot{flex:0 0 12px;height:12px;border-radius:50%!important;margin-top:5px;background:var(--amb);box-shadow:0 0 0 4px #1a1d21;position:relative;z-index:1}
main .pm-n.ahead .pm-dot{background:#1a1d21;border:2px solid #6d675d}
main .pm-h{margin:0;font-size:14px}main .pm-n.ahead .pm-h{color:#a59e92}
main .pm-c{margin:2px 0 0;font-weight:600;color:var(--ink)}
main .pm-o{margin:3px 0 0;display:flex;flex-wrap:wrap;gap:6px 14px}
main .pm-o span{font-size:12.5px;color:#9a9488;text-decoration:line-through;text-decoration-color:rgba(255,255,255,.18)}
main .pm-n.ahead .pm-o span{text-decoration:none;font-style:italic}
</style>`);

/* ---------- 4. sound: real-sounding instruments, a proper phone buzz, radio squelch, and recorded voice lines ---------- */
/* plucked nylon guitar (Karplus-Strong) and a steel pan (FM bell), cached per note */
const TW_INST={cache:{}};
function instBuf(c,kind,f){ const key=kind+'|'+Math.round(f)+'|'+c.sampleRate; if(TW_INST.cache[key]) return TW_INST.cache[key]; const sr=c.sampleRate, dur=kind==='pan'?1.6:2.2, n=Math.floor(sr*dur), b=c.createBuffer(1,n,sr), d=b.getChannelData(0);
  if(kind==='pluck'){ const P=Math.max(2,Math.round(sr/f)); const ring=new Float32Array(P); for(let i=0;i<P;i++) ring[i]=(Math.random()*2-1)*0.9; let idx=0, prev=0; for(let i=0;i<n;i++){ const cur=ring[idx]; const nx=ring[(idx+1)%P]; const v=0.4985*(cur+nx); ring[idx]=v; d[i]=cur*0.6+prev*0.4; prev=cur; idx=(idx+1)%P; } }
  else { for(let i=0;i<n;i++){ const t=i/sr; const env=Math.exp(-t*3.2); const mod=Math.sin(2*Math.PI*f*2.0*t)*(1.6*Math.exp(-t*6)); d[i]=env*(Math.sin(2*Math.PI*f*t+mod)*0.7+Math.sin(2*Math.PI*f*3.01*t)*0.12*Math.exp(-t*7)); if(i<sr*0.004) d[i]*=i/(sr*0.004); } }
  const fo=Math.floor(sr*0.25); for(let i=0;i<fo;i++) d[n-1-i]*=i/fo;
  TW_INST.cache[key]=b; return b; }
Object.assign(MUSIC.TRACKS.act1||{}, {inst:'pan'}); Object.assign(MUSIC.TRACKS.hangar||{}, {inst:'pluck'}); Object.assign(MUSIC.TRACKS.title||{}, {inst:'pluck'}); Object.assign(MUSIC.TRACKS.act2||{}, {inst:'pluck'}); Object.assign(MUSIC.TRACKS.act5||{}, {inst:'pan'});
(function(){ const base=MUSIC.voice.bind(MUSIC); MUSIC.voice=function(c,o){ const T=MUSIC.TRACKS[MUSIC.cur]; if(T&&T.inst && o.type==='sine' && (o.att||0)<=0.005 && o.f>200){ try{ const s=c.createBufferSource(); s.buffer=instBuf(c,T.inst,o.f); const g=c.createGain(); g.gain.value=(o.g||0.035)*(T.inst==='pan'?2.6:3.2); const dg=c.createGain(); dg.gain.value=0.7; s.connect(g); g.connect(dg); dg.connect(this.bus); g.connect(this.rev); s.start(o.t); return; }catch(_){} } return base(c,o); }; })();

/* phone: a real vibration buzz (two pulses) instead of a sawtooth beep */
(function(){ const base=twSfx; twSfx=function(kind){ if(kind!=='buzz') return base(kind); if(typeof sfxOn==='function'&&!sfxOn()) return; const c=actx(); if(!c) return; const t=c.currentTime;
  for(let k=0;k<2;k++){ const at=t+k*0.42, o=c.createOscillator(), lfo=c.createOscillator(), lg=c.createGain(), g=c.createGain(), lp=c.createBiquadFilter(); o.type='square'; o.frequency.value=82; lfo.frequency.value=31; lg.gain.value=0.5; lp.type='lowpass'; lp.frequency.value=320;
    lfo.connect(lg); lg.connect(g.gain); o.connect(lp); lp.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(0.09,at+0.02); g.gain.setValueAtTime(0.09,at+0.26); g.gain.linearRampToValueAtTime(0,at+0.3); o.start(at); lfo.start(at); o.stop(at+0.32); lfo.stop(at+0.32); }
  const p=(typeof TW_TONE!=='undefined'&&TW_TONE[S._buzzFrom])||1; try{ const s=c.createBufferSource(); s.buffer=instBuf(c,'pan',660*p); const g=c.createGain(); g.gain.value=0.05; s.connect(g).connect(c.destination); s.start(t+0.9); }catch(_){} }; })();

/* radio: squelch tail when a transmission ends */
function squelch(){ if(typeof sfxOn==='function'&&!sfxOn()) return; const c=actx(); if(!c) return; const t=c.currentTime; const n=Math.floor(c.sampleRate*0.14), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(i<n*0.15?1:Math.pow(1-(i-n*0.15)/(n*0.85),2));
  const s=c.createBufferSource(); s.buffer=b; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=2400; bp.Q.value=1.4; const g=c.createGain(); g.gain.value=0.16*(typeof voiceVol==='function'?voiceVol():1); s.connect(bp).connect(g).connect(c.destination); s.start(t);
  const o=c.createOscillator(), og=c.createGain(); o.type='square'; o.frequency.value=1150; og.gain.setValueAtTime(0.02,t); og.gain.exponentialRampToValueAtTime(0.0001,t+0.05); o.connect(og).connect(c.destination); o.start(t); o.stop(t+0.06); }
(function(){ const base=showBeat; showBeat=function(a,b,idx){ const r=base(a,b,idx); if(b&&b.who==='radio'){ const words=String(b.text).split('|')[0].split(/\s+/).length; setTimeout(squelch, Math.min(9000, 900+words*330)); } return r; }; })();

/* recorded voice lines: when an actor's recording exists, it plays instead of the computer voice.
   Files: art/voice/<key>.mp3, listed in art/index.json as "voice":[keys]. key = voiceKey(text) (docs/voice/lines.csv has every key). */
function voiceKey(t){ return 'v'+(hashStr(String(t).replace(/[“”"‘’']/g,'').replace(/\s+/g,' ').trim().toLowerCase())>>>0).toString(36); }
const VOICE_FILES={have:new Set(), base:null, cur:null};
(function(){ const load=(i)=>{ if(!ART||i>=ART.bases.length) return; const base=ART.bases[i]; fetch(base+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(ix=>{ if(ix.voice&&ix.voice.length){ VOICE_FILES.base=base+'voice/'; ix.voice.forEach(k=>VOICE_FILES.have.add(k)); } }).catch(()=>load(i+1)); }; setTimeout(()=>load(0),2000);
  const SS=window.speechSynthesis; if(!SS) return; const sp=SS.speak.bind(SS); SS.speak=function(u){ try{ const k=voiceKey(u.text); if(VOICE_FILES.have.has(k)){ if(VOICE_FILES.cur) VOICE_FILES.cur.pause(); const au=new Audio(VOICE_FILES.base+k+'.mp3'); au.volume=Math.max(0,Math.min(1,(typeof voiceVol==='function'?voiceVol():1))); VOICE_FILES.cur=au; au.play().catch(()=>sp(u)); return; } }catch(_){} return sp(u); };
  const cancel=SS.cancel.bind(SS); SS.cancel=function(){ try{ if(VOICE_FILES.cur) VOICE_FILES.cur.pause(); }catch(_){} return cancel(); }; })();

/* ---------- 5. failure is a scene, with a way back ---------- */
/* (a) the raid: the first time Heat reaches 90, Reyes's people come to the hangar. Three ways out, each brings Heat back under 80. */
const RAID_OPTS=[
  {id:'lawyer', t:'Call Castillo\'s lawyer', d:'He arrives in eleven minutes, in a better suit than anyone in the room. It costs you.', cash:-12000, heat:-26, power:2, after:`The lawyer talks for forty minutes and says nothing. The agents leave with a box of old logbooks. Castillo sends you the bill.`},
  {id:'clean', t:'Lie low and fly clean', d:'No network runs for a while. Legit work only, and smile for the cameras.', heat:-20, power:-6, cool:7, after:`You fly mail, tourists and fish for a week. Every flight is on time and every manifest is perfect. The cars outside the hangar thin out.`},
  {id:'give', get t(){ return S.st&&S.st.story.done.CR9?'Give Reyes something small':'Give the agent something small'; }, d:'A name she half knows already. It buys you room, and someone will notice.', heat:-30, con:-2, power:-3, flag:'gaveName', after:`You give her a dock worker in Philipsburg. She writes it down slowly, like she's deciding whether to believe you. She leaves. The next day the dock worker doesn't come to work.`}
];
DAY_HOOKS.push(function raidCheck(st){ const c=crime(st); if(!c.on||c.heat<90||(c.ending&&c.ending!=='kingpin')) return; const w=twW(); if(w.raidDay&&(st.day-w.raidDay)<20) return; w.raidDay=st.day; w.raidPending=1; save();
  setTimeout(()=>{ try{ cutscene({col:'#c0392b', art:(SCENES.hangar?SCENES.hangar():''), shots:[{card:true,kicker:'Heat '+c.heat,title:'The raid',sub:'<p>6:10 in the morning.</p>',auto:2200},
    ['Hangar three · 6:10 AM',null,'Six cars, no sirens. They come in through both doors at once.'],
    [st.story.done.CR9?['Hangar three','reyes','Morning. We have a warrant for the hangar and the aircraft. You can make coffee, or you can make this hard.']:['Hangar three',null,'A tired-looking agent in a windbreaker holds up a warrant. "For the hangar and the aircraft. You can make coffee, or you can make this hard."']][0],
    ['Hangar three',null,'They go through everything: the drums, the logbooks, the seat cushions. You have about an hour to decide what kind of pilot you are.']],
    onEnd:()=>raidChoice() }); }catch(_){ raidChoice(); } }, 1200); });
function raidOpts(){ const st=S.st; const f=crime(st).flags||{}; const hostile=st.story.done.CRB || f.war || castGone(st,'castillo'); return RAID_OPTS.map(o=> o.id==='lawyer' && hostile ? Object.assign({},o,{t:'Call a lawyer from San Juan', d:'She bills by the minute and is worth every one of them.', power:0, after:`The lawyer talks for forty minutes and says nothing. The agents leave with a box of old logbooks. Her bill arrives before you're home.`}) : o); }
function raidChoice(){ twSheet('The raid', `<p>${S.st&&S.st.story.done.CR9?'Reyes is':'The lead agent is'} waiting for you by the coffee machine. Heat has to come down or the story stops here.</p><div class="stack" style="gap:10px;margin-top:12px">${raidOpts().map(o=>`<button class="btn ${o.id==='clean'?'primary':''}" style="text-align:left;justify-content:flex-start;padding:12px 14px" data-act="raid-pick" data-v="${o.id}"><b>${esc(o.t)}</b><br><span class="small muted">${esc(o.d)}${o.cash?` ${money(-o.cash)}.`:''}</span></button>`).join('')}</div>`); }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="raid-pick"]'); if(!b||!S.st) return; const o=raidOpts().find(x=>x.id===b.dataset.v); if(!o) return; const st=S.st, c=crime(st);
  if(o.cash){ if(st.cash < -o.cash){ toast('Not enough cash for the lawyer.'); return; } txn(st,o.cash,'Legal',o.t==='Call a lawyer from San Juan'?'Lawyer, San Juan':'Castillo\'s lawyer'); }
  delete twW().raidPending; crBump(c,'heat',o.heat); if(o.power) crBump(c,'power',o.power); if(o.con) crBump(c,'con',o.con); if(o.flag) c.flags[o.flag]=1; if(o.cool) twW().cleanUntil=(st.day||0)+o.cool;
  try{ addJournal(st,'The raid', o.after); }catch(_){} save(); twSheetClose(); twSheet('After the raid', `<p>${esc(o.after)}</p><p class="small muted">Heat is now ${c.heat}.</p><div class="row" style="margin-top:12px"><button class="btn primary" data-act="sheet-close" onclick="twSheetClose()">Back to work</button></div>`); S.keepScroll=true; render(); });
/* the raid can't be waved away: closing the sheet without choosing brings it back */
AFTER_RENDER.push(function raidAgain(){ const st=S.st; if(!st||!twW().raidPending||st.active||S._raidT) return; if(document.querySelector('.tw-sheet-bg,.cut')) return; S._raidT=setTimeout(()=>{ S._raidT=null; if(twW().raidPending && !document.querySelector('.tw-sheet-bg,.cut')) raidChoice(); }, 1500); });
/* lying low: network runs stay off the board while it lasts */
GEN_JOB_STEPS.push(function lieLow(st,L){ if(!L) return L; const u=twW().cleanUntil; if(!u||(st.day||0)>=u) return L; return L.filter(j=>!j.network); });

/* (b) after a crash on an ordinary job: someone calls, and the next legit job pays a little extra */
AFTER_RESULT.push(function crashAftermath(st, job, f, res){ if(!res||!res.crash||job.kind==='story'||job.practice) return; const w=twW(); const again=w.comeback!=null && (st.day||0)<=w.comeback; w.comeback=(st.day||0)+3;
  const done=(st.story&&st.story.done)||{}; const fl=flagsOf(st); const who=(!done.CR13||fl.mari||fl.mariBooks)?'mari':(!done.CR12||fl.dezFree)?'dez':null; if(!who) return;
  setTimeout(()=>{ try{ phonePush({from:who, fromName:who==='mari'?'Mari':'Dez', text: again?(who==='mari'?`Again? Okay. Are you hurt? Come by the office before you fly anything else. We'll talk.`:`two in a row rookie. you walking ok? come see me before you touch another airplane`): who==='mari'?`I heard. Are you hurt? Don't answer that, just come by tomorrow. Airplanes get fixed. Pilots are harder. I'll put a couple of flights your way that pay a little extra, when you're ready.`:`Heard you bent an airplane. You walked away, so it's a good landing. Come see me, I'll find you some work that pays.`}); }catch(_){} }, 2500); });
GEN_JOB_STEPS.push(function comebackPay(st,L){ if(!L) return L; const u=twW().comeback; if(!u||(st.day||0)>u) return L; let n=0; for(const j of L){ if(!j.network&&!j.local&&!j.airline&&j.kind==='gen'&&n<2&&!j.comeback){ j.comeback=1; j.pay=Math.round(j.pay*1.25/10)*10; j.title=`Second chance: ${j.title}`; n++; } } return L; });

/* (c) going broke: Mari's rescue loan gets a scene instead of a line in the journal */
DAY_HOOKS.push(function brokeScene(st){ const F=fin(st); const w=twW(); if(!F.rescue||w.brokeScene) return; w.brokeScene=1; save();
  const mg=typeof castGone==='function' && castGone(st,'mari'); if(mg){ setTimeout(()=>{ try{ cutscene({col:'#c8962a', art:(SCENES.office?SCENES.office():''), shots:[['Coral Wing Air · the office',null,'Your card gets declined for coffee. Then for fuel. The new office manager watches the whole thing from behind the counter.'],['The office',null,'"The company covered it," she says, without looking up. "It comes out of every flight until it\'s paid back."']], onEnd:()=>{} }); }catch(_){} }, 1500); return; }
  setTimeout(()=>{ try{ cutscene({col:'#c8962a', art:(SCENES.office?SCENES.office():''), shots:[
    ['Coral Wing Air · Mari\'s office',null,'Your card gets declined for coffee. Then for fuel. Mari watches the whole thing from the doorway.'],
    ['Mari\'s office','mari','Sit. I covered it. Don\'t thank me, you\'re paying it back out of every flight until it\'s gone.'],
    ['Mari\'s office',null,'She slides a list of tomorrow\'s flights across the desk. All of them legal. All of them yours.']], onEnd:()=>{} }); }catch(_){} }, 1500); });

/* ---------- 6. opt-in anonymous play stats (off until the player says yes) ---------- */
const TWS={ get(){ try{ return JSON.parse(localStorage.getItem('tw.stats')||'null')||{}; }catch(_){ return {}; } }, set(o){ try{ localStorage.setItem('tw.stats', JSON.stringify(o)); }catch(_){} } };
function statsOn(){ return TWS.get().on===true; }
function statsSid(){ const o=TWS.get(); if(!o.sid){ o.sid=Array.from(crypto.getRandomValues(new Uint8Array(9))).map(b=>(b%36).toString(36)).join('')+Date.now().toString(36).slice(-4); TWS.set(o); } return o.sid; }
function track(name, props){ if(!statsOn()) return; const o=TWS.get(); o.q=o.q||[]; o.q.push([name, props||{}, Date.now()]); if(o.q.length>300) o.q=o.q.slice(-300); TWS.set(o); }
async function statsFlush(){ if(!statsOn()) return; const base=typeof mktBase==='function'?mktBase():''; if(!base) return; const o=TWS.get(); if(!o.q||!o.q.length) return; const ev=o.q.slice(0,200);
  try{ const r=await fetch(base+'/v1/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:statsSid(), v:TW_VERSION, ev})}); if(r.ok){ const n=TWS.get(); n.q=(n.q||[]).slice(ev.length); TWS.set(n); } }catch(_){} }
setInterval(statsFlush, 90000); document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') statsFlush(); });
setTimeout(()=>{ if(!statsOn()) return; const o=TWS.get(), d=new Date().toISOString().slice(0,10); if(o.day!==d){ o.day=d; TWS.set(o); track('open',{}); } }, 3000);
AFTER_RESULT.push(function statsResult(st, job, f, res){ if(job.practice) return; track('flight',{ac:job.ac, kind:job.kind==='story'?'story':job.network?'net':'legit', grade:res&&res.grade, crash:!!(res&&res.crash)});
  if(job.kind==='story') track('chapter',{id:job.story, grade:res&&res.grade, crash:!!(res&&res.crash)});
  const o=TWS.get(); if(o.on==null && !o.asked && ((st.log||[]).length)>=2){ o.asked=1; TWS.set(o); setTimeout(statsAsk, 4000); } });
(function(){ if(typeof offerSheet==='function'){ const b=offerSheet; offerSheet=function(){ track('offer',{}); return b.apply(this,arguments); }; }
  if(typeof activateLicence==='function'){ const b=activateLicence; activateLicence=async function(){ const r=await b.apply(this,arguments); if(r&&r.ok) track('unlock',{}); return r; }; } })();
function statsAsk(){ if(document.querySelector('.cut,.tw-sheet-bg,.title-screen') || S.showResult){ clearTimeout(S._saT); S._saT=setTimeout(statsAsk, 5000); return; } twSheet('Help make Calm Hands better?', `<p>Share anonymous play stats: which chapter you reach, crashes, which planes you fly. It tells us where the game is too hard or too slow.</p><p class="small muted">No name, no save file, no flight paths. You can turn it off any time in Settings.</p><div class="row" style="gap:8px;margin-top:14px"><button class="btn primary" data-act="stats-set" data-v="1">Yes, share stats</button><button class="btn" data-act="stats-set" data-v="0">No thanks</button></div>`); }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="stats-set"]'); if(!b) return; const o=TWS.get(); o.on=b.dataset.v==='1'; o.asked=1; if(!o.on) o.q=[]; TWS.set(o); if(o.on) track('open',{}); if(b.closest('.tw-sheet')) twSheetClose(); toast(o.on?'Thanks. Stats sharing is on.':'Stats sharing is off.'); if(S.view==='hangar'){ S.keepScroll=true; render(); } });
AFTER_RENDER.push(function statsSetting(){ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const m=document.querySelector('main'); if(!m||m.querySelector('.stats-row')) return; const p=m.querySelector('section.panel'); if(!p) return;
  const on=statsOn(); p.insertAdjacentHTML('beforeend', `<div class="row between stats-row" style="margin-top:16px;gap:12px;flex-wrap:wrap"><div><b>Anonymous play stats</b><p class="small muted" style="margin:2px 0 0">Which chapter you reach, crashes and planes flown. No name or save.</p></div><button class="btn sm ${on?'':'primary'}" data-act="stats-set" data-v="${on?0:1}">${on?'Turn off':'Turn on'}</button></div>`); });

/* ---------- 7. Español (beta): menus, buttons, settings and headings. The story itself is still in English. ---------- */
const I18N_ES = {
  // header and navigation
  'Story':'Historia','Jobs':'Trabajos','Flight':'Vuelo','Money':'Dinero','Pilot':'Piloto','Learn':'Aprender','Hangar':'Hangar','Loc':'Lugar','Cash':'Efectivo','Heat':'Calor','Dirty':'Sucio','Sim':'Sim','Not connected':'Sin conexión','MSFS not connected':'MSFS sin conexión',
  'Map':'Mapa','Market':'Mercado','Side jobs':'Trabajos extra','Chapter':'Capítulo','Case file':'Expediente','People':'Personajes','Main story':'Historia principal','Overview':'Resumen','Your planes':'Tus aviones','Property':'Propiedades','Network':'La red','Licenses':'Licencias','Profile':'Perfil','Logbook':'Bitácora','Airline':'Aerolínea','Lessons':'Lecciones','Aircraft':'Aviones','Butter Cup':'Copa Mantequilla','Your fleet':'Tu flota','Settings':'Ajustes','MSFS connection':'Conexión con MSFS','Saves & help':'Partidas y ayuda',
  // title and setup
  'Continue':'Continuar','New game':'Nueva partida','Careers':'Carreras','Credits':'Créditos','Who made this':'Quién lo hizo','Keep up to four careers':'Guarda hasta cuatro carreras','Sound, units, cutscenes':'Sonido, unidades, escenas',"Who's flying?":'¿Quién vuela?','Your name':'Tu nombre','(optional)':'(opcional)','Difficulty':'Dificultad','Start the story':'Empezar la historia','Import career file':'Importar carrera','Already flying Calm Hands somewhere else?':'¿Ya juegas Calm Hands en otro equipo?','You can change it any time in Settings.':'Puedes cambiarlo cuando quieras en Ajustes.','Casual':'Relajado','Standard':'Estándar','Expert':'Experto',
  // board
  'Sleep until tomorrow':'Dormir hasta mañana','Checkride':'Examen de vuelo','Book checkride':'Reservar examen','Weather':'Tiempo','All':'Todos','Network runs':'Vuelos de la red','Legit':'Legales','Charters':'Chárter','VIP & specials':'VIP y especiales','Best pay':'Mejor paga','Shortest':'Más corto','Soonest':'Más pronto','Compact view':'Vista compacta','Departs':'Sale','To':'Destino','Job':'Trabajo','Time':'Duración','Pay':'Paga','Accept':'Aceptar','Take the run':'Aceptar el vuelo','Night drop':'Entrega nocturna','Network run':'Vuelo de la red','Travel as a passenger':'Viajar como pasajero','Destination':'Destino','Book the seat':'Reservar asiento','Practice and testing':'Práctica y pruebas','Start a test session':'Empezar una prueba','All jobs':'Todos los trabajos','Bonus':'Extra','This week':'Esta semana',
  // story
  'Endings in reach':'Finales a tu alcance','In reach':'A tu alcance','Chapters':'Capítulos','Flights':'Vuelos','Hours':'Horas','Earned':'Ganado','Best landing':'Mejor aterrizaje','Money cleaned':'Dinero lavado','The story so far':'La historia hasta ahora','▶ Replay':'▶ Repetir','The five acts':'Los cinco actos','What they have on you':'Lo que tienen contra ti','Home':'Casa',"Castillo's mood":'El humor de Castillo','The people':'Los personajes','Your path':'Tu camino','No flight booked':'Ningún vuelo reservado','▶ Play':'▶ Jugar','See last result':'Ver último resultado',
  // flight
  'Start flight':'Empezar vuelo','Open cockpit checklist':'Abrir lista de cabina','Plan in SimBrief ↗':'Planear en SimBrief ↗','View on SkyVector ↗':'Ver en SkyVector ↗','Dispatch':'Despacho','Pilot in command':'Piloto al mando','Seat':'Asiento','Left':'Izquierdo','Date':'Fecha','Departs ':'Sale','Block':'Bloque','Distance':'Distancia','Set up MSFS':'Preparar MSFS','Replay prologue':'Repetir prólogo','New type':'Avión nuevo','New airport':'Aeropuerto nuevo',
  // money
  'Your operation':'Tu operación','Daily costs':'Costes diarios','Dirty cash':'Dinero sucio','Launder it':'Lavarlo','Savings':'Ahorros','Debt':'Deuda','Net worth':'Patrimonio','Income':'Ingresos','Operating expenses':'Gastos operativos','Income statement':'Cuenta de resultados','All time':'Siempre','None yet':'Nada todavía','Total income':'Ingresos totales','Total expenses':'Gastos totales','Operating profit':'Beneficio operativo','Transactions':'Movimientos','Most recent first':'Más recientes primero','Day':'Día','Category':'Categoría','Details':'Detalles','Amount':'Importe','Deposit':'Ingresar','Withdraw':'Retirar','Borrow':'Pedir prestado','Repay credit':'Devolver crédito','Investments':'Inversiones','Buy':'Comprar','Fleet':'Flota','Crew':'Tripulación','Safehouses':'Pisos francos','Businesses':'Negocios','Where you live':'Dónde vives','Hull insurance':'Seguro de casco','Buy the policy':'Contratar el seguro','Credit line':'Línea de crédito','Credit score':'Puntuación de crédito','Rank rewards':'Recompensas de rango','Fuel today at':'Combustible hoy en',
  // pilot
  'Ratings & qualifications':'Habilitaciones','Pilot license':'Licencia de piloto','Earned ':'Conseguida','Achievements':'Logros','Next achievements':'Próximos logros','Career stats':'Estadísticas','Favorite plane':'Avión favorito','Most visited':'Más visitado','Longest flight':'Vuelo más largo','Lifetime pay':'Paga total','Softest landing':'Aterrizaje más suave','Hours by aircraft':'Horas por avión','Islands you\'ve landed on':'Islas donde has aterrizado','Save profile card':'Guardar tarjeta','All flights':'Todos los vuelos','Every aircraft':'Todos los aviones','Route':'Ruta','Landing':'Aterrizaje','Grade':'Nota','Net pay':'Paga neta','Notes':'Notas','Butter':'Mantequilla','Smooth':'Suave','Firm':'Firme','Hard':'Duro',
  // learn
  "Mari's flight school":'La escuela de vuelo de Mari','lessons complete':'lecciones hechas','Start':'Empezar','Aircraft guides':'Guías de aviones','Takeoff':'Despegue','Climb':'Ascenso','Cruise':'Crucero','Descent':'Descenso','What goes wrong':'Qué puede salir mal','How soft can you land?':'¿Cómo de suave aterrizas?','Start attempt':'Intentarlo','This week\'s board':'Clasificación de la semana','Race your friends':'Compite con tus amigos',
  // settings
  'Volume':'Volumen','Voices':'Voces','Music':'Música','Effects':'Efectos','Units':'Unidades','Imperial (lb, gal)':'Imperial (lb, gal)','Metric (kg, L)':'Métrico (kg, L)','Cutscenes':'Escenas','Cutscene text size':'Tamaño del texto de las escenas','Small':'Pequeño','Normal':'Normal','Large':'Grande','Larger':'Más grande','Text size':'Tamaño del texto','Keyboard':'Teclado','Show them':'Verlos','Replay the opening scene':'Repetir la escena inicial','Show the welcome walkthrough':'Ver la bienvenida','Reduce motion and animations':'Reducir movimiento y animaciones','High contrast text and outlines':'Texto de alto contraste','Quiet mode: no urgent-job pop-ups':'Modo tranquilo: sin avisos urgentes','Atmosphere and screens':'Ambiente y pantallas','Easier to read':'Lectura fácil','Flight setup':'Preparación del vuelo','Streaming':'Streaming','Anonymous play stats':'Estadísticas anónimas','Turn on':'Activar','Turn off':'Desactivar','Language':'Idioma','Saved with your career':'Se guarda con tu carrera',
  // sheets and common
  'Close':'Cerrar','Got it':'Entendido','Back to work':'Volver al trabajo','Cancel':'Cancelar','Save':'Guardar','Share':'Compartir','Yes, share stats':'Sí, compartir','No thanks':'No, gracias','Help make Calm Hands better?':'¿Nos ayudas a mejorar Calm Hands?','Click or press Space':'Haz clic o pulsa Espacio','Skip scene':'Saltar escena','Auto off':'Auto no','Auto on':'Auto sí'
};
const I18N_ES_RX=[[/^▶ Play chapter (\d+)$/,'▶ Jugar capítulo $1'],[/^Play chapter (\d+)$/,'Jugar capítulo $1'],[/^Jobs at (\w+)$/,'Trabajos en $1'],[/^Day (\d+)$/,'Día $1'],[/^Main story · Chapter (\d+) of (\d+)$/,'Historia principal · Capítulo $1 de $2'],[/^Chapter (\d+) of (\d+)$/,'Capítulo $1 de $2'],[/^Chapter (\d+)$/,'Capítulo $1'],[/^Act (\d+) of (\d+)$/,'Acto $1 de $2'],[/^([–−-]?\$[\d,]+) rent and upkeep$/,'$1 de alquiler y mantenimiento'],[/^(\d+) of (\d+) earned$/,'$1 de $2 conseguidos'],[/^(\d+) min$/,'$1 min'],[/^Lesson (\d+) · (.+)$/,'Lección $1 · $2']];
function langES(){ try{ return localStorage.getItem('tw.lang')==='es'; }catch(_){ return false; } }
function i18nApply(root){ if(!langES()||!root) return; const D=I18N_ES; const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const L=[]; while(n=w.nextNode()) L.push(n);
  for(const t of L){ const v=t.nodeValue; const k=v.trim(); if(!k||k.length>60) continue; let tr=D[k]; if(tr==null){ for(const [rx,to] of I18N_ES_RX){ if(rx.test(k)){ tr=k.replace(rx,to); break; } } } if(tr==null) continue; const el=t.parentElement; if(el&&el.closest('.cut .cs-t, .beat .bt-t, .story-card blockquote, textarea, script, style')) continue; t.nodeValue=v.replace(k,tr); }
  root.querySelectorAll&&root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>{ for(const a of ['placeholder','aria-label','title']){ const v=e.getAttribute(a); if(v&&D[v.trim()]) e.setAttribute(a,D[v.trim()]); } }); }
AFTER_RENDER.push(function i18n(){ if(!langES()) return; document.documentElement.lang='es'; i18nApply(document.querySelector('.topbar')); i18nApply(document.querySelector('main')); });
(function(){ let q=0; try{ new MutationObserver(ms=>{ if(!langES()||q) return; q=requestAnimationFrame(()=>{ q=0; document.querySelectorAll('.tw-sheet, .title-screen, #setup-form, .wiz, .cut .cs-ctl, .cut-ctl').forEach(i18nApply); }); }).observe(document.body,{childList:true,subtree:true}); }catch(_){} })();
AFTER_RENDER.push(function langSetting(){ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const m=document.querySelector('main'); if(!m||m.querySelector('.lang-row')) return; const p=m.querySelector('section.panel'); if(!p) return; const es=langES();
  p.insertAdjacentHTML('beforeend', `<div class="row between lang-row" style="margin-top:16px;gap:12px;flex-wrap:wrap"><div><b>${es?'Idioma':'Language'}</b><p class="small muted" style="margin:2px 0 0">${es?'Español (beta): menús y botones. La historia sigue en inglés por ahora.':'Español is in beta: menus and buttons only, the story stays in English for now.'}</p></div><div class="row" style="gap:6px"><button class="btn sm ${es?'':'primary'}" data-act="lang" data-v="en">English</button><button class="btn sm ${es?'primary':''}" data-act="lang" data-v="es">Español (beta)</button></div></div>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="lang"]'); if(!b) return; try{ localStorage.setItem('tw.lang', b.dataset.v); }catch(_){} if(b.dataset.v==='en'){ location.reload(); return; } S.keepScroll=true; render(); });

/* ---------- 8. the free story: sharper first chapters and a cliffhanger at the end of chapter 5 ---------- */
/* chapter 1 ends with a decision, so the first thing the player does with the story is choose */
(function(){ const m=STORY.find(x=>x.id==='CW1'); if(m && !m.choice) m.choice={ q:`Later, on the ramp at Wallblake, Dez peels two hundred-dollar bills off a roll and folds them into your shirt pocket. "For your trouble. And maybe don't mention the box to Mari."`, opts:[
  {t:'Keep the money, keep quiet', out:`"Good man." He pats the pocket twice. Walking back to the plane, the two bills feel heavier than they should.`, cash:200, power:2, heat:1},
  {t:'Take it, but ask what was in the box', out:`Dez grins. "Rum. Mostly." He doesn't say what the rest was, and you notice you don't ask twice.`, cash:200, power:1, heat:1, flag:'askedBox'},
  {t:'Hand it back: "Put it on the manifest next time"', out:`Dez shrugs, but he doesn't put the money away. "Won't be a next time," he says. You both know there will be.`, flag:'cleanStart'}
]}; if(m && m.choice) m.choice.opts.forEach(o=>{ if(!/Bigger favor/.test(o.out)) o.out+=` That night your phone buzzes. Dez: "Same friend tomorrow. Bigger favor. Bigger tip."`; }); })();
/* chapter 3 ends with Mari: the first lie, or the first truth. Chapter 13 remembers which. */
(function(){ const m=STORY.find(x=>x.id==='CR3'); if(m && !m.choice) m.choice={ q:`Mari is waiting at the bottom of the office stairs with a customs form in her hand. "They called me first, you know. Is there something you need to tell me?"`, opts:[
  {t:'"Random check. They do it to everyone."', out:`"Okay," she says, and folds the form in half, then in half again. She doesn't believe you, and she doesn't push. That's worse.`, flag:'lieMari', power:2},
  {t:'Tell her part of it: Dez asked you to carry things', out:`Mari closes her eyes. "Then stop," she says quietly. "Before it stops being a favor." She goes back upstairs without the form.`, flag:'toldMari', heat:-2},
  {t:'Say nothing and walk past her', out:`You walk past her to the locker room. Behind you, she doesn't move for a long time. Neither of you mentions it again.`, flag:'silentMari', power:1}
]}; const r=STORY.find(x=>x.id==='CR13'); if(r && r.choice && !r.choice._echo){ const base=r.choice.q; r.choice._echo=1; Object.defineProperty(r.choice,'q',{configurable:true, get(){ const f=(S.st&&typeof flagsOf==='function')?flagsOf(S.st):{}; const pre=f.lieMari?`"You looked me in the eye at the bottom of those stairs and said it was a random check." `:f.toldMari?`"I told you to stop. You told me the truth once, and I believed it would be enough." `:f.silentMari?`"You walked past me that day. You've been walking past me ever since." `:''; return pre+base; }}); } })();
/* chapter 5 cliffhanger: inserted into the chapter-end scene, before the "Chapter complete" card */
(function(){ const o=cutscene; cutscene=function(opts){ try{ const sh=opts&&opts.shots; const m=STORY.find(x=>x.id==='CR5'); if(sh && m && S.st && !(S.st.ui&&S.st.ui.cliffSeen) && typeof CLIFF_SHOTS!=='undefined'){ const i=sh.findIndex(s=>s&&s.card&&s.kicker==='Chapter complete'&&s.title===m.title); if(i>=0){ sh.splice(i,0,...CLIFF_SHOTS.map(x=>x.slice())); S.st.ui.cliffSeen=1; save(); } } }catch(_){} return o.apply(this,arguments); }; })();
/* chapter 5 plants the clue: somebody else was in that hangar */
(function(){ const P=PRO.CR5; if(P && !P._clue){ const i=P.findIndex(x=>x[0]==='Cockpit'); P.splice(i<0?P.length:i,0,['The hangar',null,'A cleaner is mopping near the back door. She doesn\'t look up once, not even when the bags come out.']); P._clue=1; } })();
/* chapter 6 picks the thread up; chapter 9 pays it off */
(function(){ if(PRO.CR6 && !PRO.CR6._cliff){ PRO.CR6.unshift(['Coral Wing Air · 1:10 PM',null,'By the time you get to the office, the woman is gone. Mari says she drank two coffees and asked how long you\'ve worked here. "She smelled like floor cleaner," Mari adds. "Strange woman."'],['Your desk',null,'On your chair there\'s a plain white card. No name, no number. Four words in neat handwriting: See you soon, pilot.']); PRO.CR6._cliff=1; }
  const m=STORY.find(x=>x.id==='CR9'); if(m&&m.choice&&!/kept my card/.test(m.choice.q)) m.choice.q=`"You kept my card," Reyes says. "Most people throw it away. I liked the photo too. You have good posture for a smuggler." `+m.choice.q; })();
/* a chapter you haven't unlocked has no deadline: Castillo's clock starts when you can actually fly it */
(function(){ const base=chDue; chDue=function(st,m){ if(m && typeof storyLocked==='function' && storyLocked(m.id)){ const c=crime(st); if(c.due && c.due[m.id]!=null){ delete c.due[m.id]; save(); } return null; } return base(st,m); }; })();
