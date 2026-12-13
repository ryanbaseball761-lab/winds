/* ===================== PASSENGER MANIFEST: people with personalities ===================== */
const TRAITS = {
  nervous:{n:'Nervous flyer', i:'😬', d:'Hates bumps and steep turns. Smooth flying earns a big thank-you.'},
  photo:{n:'Photographer', i:'📷', d:'Wants gentle banks and a good view of the destination.'},
  sleeper:{n:'Sleeper', i:'😴', d:'Will be asleep before you level off. A firm landing wakes them.'},
  business:{n:'On a deadline', i:'💼', d:'Cares about one thing: getting there on time.'},
  kid:{n:'First flight (kid)', i:'🧒', d:'Thinks everything is amazing, including you.'},
  elder:{n:'Retired pilot', i:'👴', d:'Flew these islands in the 70s. Watches your every move, kindly.'},
  vip:{n:'VIP', i:'⭐', d:'Expects perfection and tips accordingly.'}
};
function makeManifest(job){
  if(!job.pax || job.pax>9 || job.airline || job.kind==='check' || job.kind==='story' || job.story) return null; /* story flights carry the cast, not random strangers */
  const R=rng(hashStr(job.id||job.title)); const pickR=a=>a[Math.floor(R()*a.length)];
  const pool = job.vip ? ['vip','business','photo','nervous'] : job.urgent ? ['business','nervous'] : job.arch==='honeymoon' ? ['photo','sleeper','nervous'] : job.local ? ['photo','kid','elder','nervous'] : ['nervous','photo','sleeper','business','kid','elder'];
  const out=[]; for(let i=0;i<job.pax;i++){ out.push({name:`${pickR(NAMES.first)} ${pickR(NAMES.last)}`, seat:`${Math.floor(i/2)+1}${i%2?'B':'A'}`, trait:pickR(pool)}); }
  return out;
}
function manifestHTML(job){ const M=job.manifest; if(!M) return '';
  return `<section class="panel stack manifest"><div class="row between"><h3>Passenger manifest</h3><span class="small muted">${M.length} aboard</span></div><div class="mf-list">${M.map(p=>`<div class="mf"><span class="mf-ic" title="${esc(TRAITS[p.trait].n)}">${TRAITS[p.trait].i}</span><div><b>${esc(p.name)}</b><span class="tiny muted">Seat ${p.seat} · ${esc(TRAITS[p.trait].n)}</span></div></div>`).join('')}</div><p class="tiny muted">${[...new Set(M.map(p=>p.trait))].map(t=>`${TRAITS[t].i} ${esc(TRAITS[t].d)}`).join(' ')}</p></section>`; }
/* give every passenger job a manifest when it becomes active */
/* passengers react by name */
/* after the flight: what each passenger thought */
function paxVerdict(p, job, f, res, t){
  const fpm=f.verified?f.simFpm:({butter:80,smooth:150,firm:280,hard:450}[f.landing]||200); const comfort=job.comfort!=null?job.comfort:90; const late=(f.block||0) > plan(job).est*1.15+3;
  let s=4, line='Nice flight, thanks.';
  if(p.trait==='nervous'){ s = comfort>=90 && fpm<200 ? 5 : comfort<70||fpm>300 ? 2 : 3; line = s===5?`"I actually enjoyed that. I didn't think that was possible."`:s<=2?`"Never again. Well... maybe with a different pilot."`:`"I survived. That's a win."`; }
  if(p.trait==='photo'){ s = t.bank ? 3 : 5; line = (job.dep!=null && typeof isNight==='function' && isNight(job.dep)) ? (s===5?`"Got the lights on the water. You're tagged."`:`"Every photo of the lights is a blur. Love the enthusiasm though."`) : s===5?`"Got the shot. You're tagged."`:`"Every photo is sideways. Love the enthusiasm though."`; }
  if(p.trait==='sleeper'){ s = fpm<200 ? 5 : 3; line = s===5?`"Slept the whole way. Perfect."`:`"Woke up on landing. Rude, but fine."`; }
  if(p.trait==='business'){ s = late ? 2 : 5; line = late?`"I missed the first ten minutes of my meeting."`:`"Early. I like you."`; }
  if(p.trait==='kid'){ s = 5; line = fpm>350?`"That bump was the BEST part!"`:`"Can we go again? Can we? Please?"`; }
  if(p.trait==='elder'){ s = res.grade==='A'?5:res.grade==='B'?4:3; line = s===5?`"Textbook. Your instructor did a good job."`:`"Not bad. Watch your speed on final, young one."`; }
  if(p.trait==='vip'){ s = res.grade==='A' && comfort>=90 ? 5 : res.grade<='B' ? 4 : 2; line = s===5?`"Flawless. I'll ask for you next time."`:s===4?`"Acceptable."`:`"My assistant will be in touch."`; }
  return {s, line};
}
