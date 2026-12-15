/* =====================================================================
   feat-theme.js: every mission has its own look
   The flight page (and the story page, for the chapter ahead) takes on the mood of the job: warm harbor light for
   Act 1, gold for the money years, cold steel for the jets, sodium orange for the cargo nights, red for the end.
   Night runs go dark, medical flights go clean, VIP charters go gold, storm days go gray. A mission banner names it,
   and the music before the flight follows.
   ===================================================================== */
const MISSION_THEMES={
  act1:{n:'Act 1 · Clean Hands', line:'Small planes, small favors. It starts with a box.', a:'#e0a43a', g:'rgba(224,164,58,.10)'},
  act2:{n:'Act 2 · Fast Money', line:'A jet, a rating, and more cash than you\'ve ever seen.', a:'#d9b44a', g:'rgba(217,180,74,.10)'},
  act3:{n:'Act 3 · Bigger Wings', line:'Your own crew. A DEA agent who won\'t let go.', a:'#8fb4d8', g:'rgba(143,180,216,.10)'},
  act4:{n:'Act 4 · Heavy Metal', line:'Airliners, tons of cargo, and a partner who wants half.', a:'#e07a3a', g:'rgba(224,122,58,.11)'},
  act5:{n:'Act 5 · The Last Run', line:'Everything you built, in one airplane.', a:'#d0453a', g:'rgba(208,69,58,.12)'},
  night:{n:'Night run', line:'Lights off over the water. Don\'t be early, don\'t be late, don\'t be seen.', a:'#c94f4f', g:'rgba(70,90,160,.14)'},
  medical:{n:'Medical flight', line:'Someone on the ground is counting minutes. Fly it clean and fly it fast.', a:'#e65a5a', g:'rgba(230,90,90,.08)'},
  luxe:{n:'VIP charter', line:'Champagne in the back. Every bump is a review.', a:'#d8b46a', g:'rgba(216,180,106,.10)'},
  storm:{n:'Storm day', line:'Gray to the horizon. Storm money for anyone willing to fly.', a:'#9aa7b3', g:'rgba(154,167,179,.12)'},
  cargo:{n:'Freight', line:'Pallets, paperwork and a ramp agent who wants it yesterday.', a:'#d9a441', g:'rgba(217,164,65,.08)'},
  trade:{n:'Island charter', line:'Another island, another job. Fly it well.', a:'#3fb0a0', g:'rgba(63,176,160,.09)'},
  dayrun:{n:'Network run', line:'Dirty cargo in broad daylight. Look ordinary.', a:'#c94f4f', g:'rgba(201,79,79,.08)'},
  training:{n:'Type checkout', line:'An instructor in the right seat. Fly it to their standard.', a:'#6aa0d8', g:'rgba(106,160,216,.09)'} };
function missionTheme(job){ if(!job) return null; const st=S.st;
  if(job.kind==='story'||job.story){ const m=mainChapters().find(x=>x.id===job.story); const i=m?CRIME_ACTS.findIndex(a=>a.arc===m.arc):-1; return i>=0?'act'+(i+1):null; }
  if(job.network) return (job.night===false || (job.dep!=null && !isNight(job.dep%1440))) ? 'dayrun' : 'night';
  if(job.arch==='checkout' || job.checkride || job.lesson) return 'training';
  if(/medical|medevac|doctor|relief/.test(job.arch||'')) return 'medical';
  if((job.vip && (job.pax||0)>0) || /vip|celeb|honeymoon|wedding|proposal|band|film/.test(job.arch||'')) return 'luxe';   /* an empty repositioning leg has nobody to pour champagne for */
  if((job.wx&&job.wx.ifr) || (typeof stormOn==='function' && st && stormOn(st.day||0))) return 'storm';
  if(job.cat==='cargo' && /mail|freight|parts|cargo|catch|market|luggage|aog|bush|supply|supplies|generator|ferry/i.test((job.arch||'')+' '+(job.label||'')+' '+(job.title||''))) return 'cargo';
  return 'trade'; }
function nextStoryJob(){ const st=S.st; if(!st) return null; const m=mainChapters().find(x=>!st.story.done[x.id]); return m?{kind:'story', story:m.id}:null; }
AFTER_RENDER.push(function missionLook(){ const st=S.st; const root=document.documentElement; let k=null;
  if(st && S.view==='flight' && S.showResult && st.last && st.last.job) k=missionTheme(st.last.job);
  else if(st && S.view==='flight' && st.active) k=missionTheme(st.active.job);
  else if(st && S.view==='story' && (!S.storyTab||S.storyTab==='chapter')) k=missionTheme((st.active&&st.active.job&&st.active.job.story)?st.active.job:nextStoryJob());
  if(k) root.dataset.mission=k; else delete root.dataset.mission;
  /* the banner */
  if(S.view==='flight' && k && st.active && st.active.job.kind!=='story' && !S.showResult && !S.debrief){   /* story chapters have their own header */ const m=document.querySelector('main'); let T=MISSION_THEMES[k]; const j=st.active.job; if(j.kind==='story'){ const MC=mainChapters(), ch=MC.find(x=>x.id===j.story); if(ch) T={n:`Chapter ${MC.indexOf(ch)+1} · ${ch.title}`, line:ch.hook||T.line}; } if(m && T && !m.querySelector('.mission-band')){ const sub=j.kind==='story'?(MISSION_THEMES[k]||{}).n||'':(j.title||j.label||'');
      m.insertAdjacentHTML('afterbegin', `<div class="mission-band" role="note"><span class="mb-dot"></span><b>${esc(T.n)}</b><span class="mb-line">${esc(T.line)}</span>${sub?`<span class="mb-job">${esc(sub)}</span>`:''}</div>`); } } });
/* the music before the flight follows the mission: the act's theme for a chapter, tension for a night run */
AFTER_RENDER.push(function missionMusic(){ try{ const st=S.st; if(typeof MUSIC==='undefined'||!st) return; const a=st.active; const want = (S.view==='flight' && a && !a.started && typeof menuMusicOK==='function' && menuMusicOK()) ? (a.job.kind==='story' ? actTheme() : a.job.network ? 'tension' : null) : null;
  if(want && MUSIC.TRACKS[want]){ if(MUSIC.cur!==want){ MUSIC.stop&&MUSIC.stop(); MUSIC.play(want); S._mTheme=want; } return; }
  if(S._mTheme && MUSIC.cur===S._mTheme && !document.querySelector('.cut')){ S._mTheme=null; MUSIC.stop&&MUSIC.stop(); } else if(S._mTheme && MUSIC.cur!==S._mTheme) S._mTheme=null; }catch(_){} });
document.head.insertAdjacentHTML('beforeend', `<style id="mission">
${Object.entries(MISSION_THEMES).map(([k,T])=>`html[data-mission="${k}"] main{--mission:${T.a};--mission-glow:${T.g}}`).join('\n')}
html[data-mission] main{position:relative}
html[data-mission] main::before{content:"";position:absolute;left:0;right:0;top:-60px;height:360px;pointer-events:none;background:radial-gradient(80% 100% at 50% 0%, var(--mission-glow), transparent 70%);z-index:-1}
html[data-mission] main section.pass{border-top-color:var(--mission)!important}
html[data-mission] main .story-hero h1, html[data-mission] main .ch-title{color:var(--mission)}
main .mission-band{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;padding:9px 14px;border-left:3px solid var(--mission,#e0a43a);background:linear-gradient(90deg,var(--mission-glow,rgba(255,255,255,.04)),transparent 80%);font-size:14px}
main .mission-band b{color:var(--mission,#e0a43a);text-transform:uppercase;letter-spacing:.08em;font-size:12px}
main .mission-band .mb-line{color:#c9c2b4}
main .mission-band .mb-job{margin-left:auto;color:#8f897c;font-size:12px}
main .mission-band .mb-dot{width:7px;height:7px;border-radius:50%;background:var(--mission,#e0a43a);box-shadow:0 0 10px var(--mission,#e0a43a)}
html[data-mission="night"] body{background-color:#0c0f16}
html[data-mission="storm"] main .mission-band .mb-dot{animation:mbflash 4s infinite}
@keyframes mbflash{0%,92%,100%{opacity:1}94%{opacity:.2}96%{opacity:1}97%{opacity:.3}}
@media (prefers-reduced-motion: reduce){ html[data-mission="storm"] main .mission-band .mb-dot{animation:none} }
@media (max-width:600px){ main .mission-band .mb-job{margin-left:0;flex-basis:100%} }
</style>`);
