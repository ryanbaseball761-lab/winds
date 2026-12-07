/* =====================================================================
   0.97: story seams and a calmer, easier, warmer UI
   ===================================================================== */
/* story: if you took Reyes's deal, you know exactly who the leak is */
(function(){ const o=ECHO_LINES.CR11; ECHO_LINES.CR11=f=> f.informant ? `Castillo is sure it's Tico. You know better: the DEA phone is in your flight bag, charged, and Reyes called it on Tuesday. Tico is about to pay for something you did.` : (o?o(f):null); })();

/* jobs board: one memo holds the deadline, the checkride and the weather, and it sits above the list */
AFTER_RENDER.push(function boardMemo(){ if(S.view!=='board') return; const m=document.querySelector('main'); if(!m || m.dataset.memo) return; m.dataset.memo=1;
  [...m.querySelectorAll('section, .panel, div')].forEach(el=>{ if(el.closest('.w-week')||el.querySelector('section,.panel')) return; const t=el.textContent||''; if(/^\s*Dirty cash \$[\d,]+/.test(t) && el.querySelector('button') && el.children.length<6) el.remove(); });
  const memo=m.querySelector('.w-week'); const ul=memo&&memo.querySelector('ul');
  const ck=[...m.querySelectorAll('section, .panel, div')].find(el=>/^\s*Checkride ready:/.test(el.textContent||'') && el.querySelector('button') && !el.querySelector('section,.panel') && !el.closest('.w-week'));
  if(ck && ul){ const btn=ck.querySelector('button'); const txt=(ck.textContent||'').replace(/^\s*Checkride ready:\s*/,'').replace(btn.textContent,'').trim(); const li=document.createElement('li'); li.innerHTML=`<b>Checkride</b><span>${esc(txt)} </span>`; li.querySelector('span').appendChild(btn); btn.classList.add('sm'); ul.insertBefore(li, ul.firstChild); ck.remove(); }
  if(memo){ const head=[...m.querySelectorAll('h2')].find(h=>/^Jobs at /.test(h.textContent)); const blk=head&&head.closest('.b2-head, .section-title, div'); if(blk && blk.parentElement){ blk.parentElement.insertBefore(memo, blk); } } });
AFTER_RENDER.push(function oneTab(){ document.querySelectorAll('.subtabs').forEach(s=>{ const n=s.querySelectorAll('button,a').length; s.style.display = n<=1 ? 'none' : ''; }); });
document.head.insertAdjacentHTML('beforeend', `<style id="ux1">
html body main .w-week button,html body main .w-week .btn{background:var(--paper-ink)!important;color:var(--paper)!important;border-color:var(--paper-ink)!important;font-size:13px!important;padding:4px 10px!important;margin-left:8px}
</style>`);

/* profile: four numbers that matter instead of ten, and the islands map drawn like the main chart */
AFTER_RENDER.push(function calmProfile(){ if(S.view!=='profile') return; const m=document.querySelector('main'); if(!m||m.dataset.calmp) return; m.dataset.calmp=1;
  const keep=/^(Hours|Flights|Airports|Best landing)$/i; m.querySelectorAll('.pf-tiles .pf-tile').forEach(t=>{ const k=(t.querySelector('small,span,p')||t).textContent.trim(); if(!keep.test(k)) t.style.display='none'; });
  const svg=m.querySelector('svg.pf-map'); if(svg){ svg.style.background='#c9dde2'; svg.querySelectorAll('circle').forEach(c=>{ const f=c.getAttribute('fill')||''; if(!/#e|#f|amb|coral/i.test(f)){ c.setAttribute('fill','#8f7a52'); c.setAttribute('opacity','.55'); } }); } });
document.head.insertAdjacentHTML('beforeend', `<style id="ux2">.pf-tiles{grid-template-columns:repeat(4,1fr)!important}@media(max-width:700px){.pf-tiles{grid-template-columns:repeat(2,1fr)!important}}svg.pf-map{border-radius:2px}</style>`);

/* flight page, in the air: one column that reads top to bottom on a second screen.
   title and timer, the numbers, what to do now, map and checklist, then scoring. Duplicates go. */
AFTER_RENDER.push(function flightOrder(){ const st=S.st, a=st&&st.active; if(S.view!=='flight'||!a||!a.started||S.showResult) return; const m=document.querySelector('main'); if(!m) return;
  const q=s=>m.querySelector(':scope > '+s); const head=q('section.if-head'), hud=q('section.fhud'), live=q('section.if-live'), grid=q('div.if-grid'), score=q('section.live-score'), tg=q('div.tg-btn'), rs=q('div.rs-host');
  if(tg) tg.remove(); if(live){ const t=live.querySelector('.if-tiles'); if(t) t.style.display='none'; }
  if(rs && /No weather data/.test(rs.textContent)) rs.style.display='none'; else if(rs){ const r=rs.querySelector('.rs'); if(r) r.style.display='none'; }
  const bar=q('div.fm-bar'); const order=[head,hud,live,grid,score].filter(Boolean); let ref=bar||null;
  order.forEach(el=>{ if(ref) ref.after(el); else m.prepend(el); ref=el; }); });

/* settings: the first panel stays open, every other group folds behind its heading */
AFTER_RENDER.push(function foldSettings(){ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const m=document.querySelector('main'); if(!m) return; S.setOpen=S.setOpen||{};
  const P=[...m.querySelectorAll('section.panel')].filter(p=>!p.closest('details.set-fold')); P.slice(1).forEach(p=>{ if(p.classList.contains('r6-shelf')){ p.remove(); return; } const h=p.querySelector('h2,h3,.label'); const name=(h&&h.textContent.trim())||'More settings'; const d=document.createElement('details'); d.className='panel set-fold'; d.dataset.k=name; if(S.setOpen[name]) d.open=true;
    d.innerHTML=`<summary><b>${esc(name)}</b></summary>`; if(h&&!h.classList.contains('label')) h.remove(); else if(h) h.remove(); while(p.firstChild) d.appendChild(p.firstChild); p.replaceWith(d); d.addEventListener('toggle',()=>{ S.setOpen[name]=d.open; }); }); });
document.head.insertAdjacentHTML('beforeend', `<style id="ux3">
details.set-fold{padding:0!important}details.set-fold>summary{cursor:pointer;padding:14px 18px;list-style:none;display:flex;justify-content:space-between;align-items:center}details.set-fold>summary::after{content:"+";font-family:var(--f-display);font-size:20px;color:var(--muted)}details.set-fold[open]>summary::after{content:"–"}
details.set-fold>summary b{font-family:var(--f-display);font-size:18px;letter-spacing:.02em}details.set-fold>*:not(summary){margin-left:18px;margin-right:18px}details.set-fold[open]{padding-bottom:14px!important}
main select[data-act="r7-liv"]{width:auto!important;min-width:220px}
</style>`);
AFTER_RENDER.push(function kbLine(){ if(S.view!=='hangar'||S.hangarTab!=='settings') return; const el=[...document.querySelectorAll('main *')].find(e=>e.children.length&&/^Keyboard/.test((e.textContent||'').trim())&&/all shortcuts/.test(e.textContent)&&e.textContent.length<400); if(!el||el.dataset.kb) return; el.dataset.kb=1; el.innerHTML=`<p class="label" style="margin:0 0 4px">Keyboard</p><p class="small" style="margin:0">Press <kbd>?</kbd> anywhere for every shortcut. <button class="btn sm ghost" data-act="help">Show them</button></p>`; });
document.head.insertAdjacentHTML('beforeend', `<style id="ux4">
@media (max-width:560px){
  .cb-tabs{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;justify-content:flex-start!important}
  .cb-tabs::-webkit-scrollbar{display:none}
  .cb-tabs button,.cb-tabs a{letter-spacing:.03em!important;padding-left:8px!important;padding-right:8px!important;flex:0 0 auto}
  main .tiles{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}
  main .tiles > *{min-width:0}
  .calm-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.calm-tabs button{flex:0 0 auto}
  .fhud-cells{grid-template-columns:repeat(3,1fr)!important}
  .mk-grid{grid-template-columns:1fr!important}
}
</style>`);

/* ---------- skipping means skipping: a scene that starts right after you pressed Skip is skipped too (choices still show) ---------- */
document.addEventListener('click', e=>{ if(e.target.closest('.cut-skip')) S._skipUntil=Date.now()+6000; }, true);
(function(){ const o=cutscene; cutscene=function(opts){ try{ const sh=(opts&&opts.shots)||[]; const hasChoice=sh.some(s=>s&&!Array.isArray(s)&&(s.choice||s.opts||typeof s.pick==='function'));
    if(S._skipUntil && Date.now()<S._skipUntil && !hasChoice){ S._skipUntil=0; setTimeout(()=>{ try{ opts.onEnd&&opts.onEnd(); }catch(_){} toast('Scene skipped. You can replay it from the Story page.'); },50); return; } }catch(_){} return o.apply(this,arguments); }; })();

/* ---------- the story, front and centre ---------- */
function chapterVoice(id){ const P=(typeof PRO!=='undefined'&&PRO[id])||[]; const s=P.find(x=>Array.isArray(x)&&x[1]&&CAST[x[1]]&&typeof x[2]==='string'); if(s) return {who:s[1], line:s[2]}; const n=P.find(x=>Array.isArray(x)&&typeof x[2]==='string'); return n?{who:null,line:n[2]}:null; }
function voiceHTML(v, cls){ if(!v) return ''; const nm=v.who?(CAST[v.who].n||'').replace(/^Captain |^Agent /,''):''; return `<figure class="sv ${cls||''}">${v.who?`<div class="sv-av">${avatar(v.who)}</div>`:''}<blockquote><p>${v.who?'“'+esc(v.line)+'”':esc(v.line)}</p>${v.who?`<cite>${esc(nm)}</cite>`:''}</blockquote></figure>`; }
AFTER_RENDER.push(function storyStage(){ const st=S.st; if(!st) return; const next=mainChapters().find(m=>!st.story.done[m.id]); if(!next) return; const v=chapterVoice(next.id);
  if(S.view==='story'){ const card=document.querySelector('main .story-card'); if(card && !card.querySelector('.sv')){ card.classList.add('stage'); const hook=card.querySelector('.sc-hook'); if(hook) hook.insertAdjacentHTML('afterend', voiceHTML(v,'big')); } }
  if(S.view==='board'){ const s=document.querySelector('main .b2-story'); if(s && !s.querySelector('.sv') && v && v.who){ s.classList.add('with-voice'); s.insertAdjacentHTML('afterbegin', voiceHTML(v,'small')); } } });

/* in-flight story lines read like subtitles, with the speaker's face */
const _beatObs=new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(n=>{ if(!(n instanceof HTMLElement)||!n.classList.contains('beat')||n.querySelector('.bt-av')) return; const who=[...n.classList].map(c=>c.replace(/^beat-/,'')).find(k=>CAST[k]); const inn=n.querySelector('.bt-in'); if(who&&inn) inn.insertAdjacentHTML('afterbegin', `<div class="bt-av">${avatar(who)}</div>`); })); });
try{ _beatObs.observe(document.body,{childList:true}); }catch(_){ document.addEventListener('DOMContentLoaded',()=>_beatObs.observe(document.body,{childList:true})); }

document.head.insertAdjacentHTML('beforeend', `<style id="ux5">
/* the chapter card becomes a stage: taller, art behind everything, the title and a character's line up front */
main .story-card.stage{min-height:560px;padding:34px 40px!important;display:flex;flex-direction:column;justify-content:flex-end}
main .story-card.stage .sc-art{opacity:1!important}
main .story-card.stage::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(12,14,18,.92) 0%,rgba(12,14,18,.7) 45%,rgba(12,14,18,.15) 100%),linear-gradient(0deg,rgba(12,14,18,.85),transparent 55%);pointer-events:none;z-index:0}
main .story-card.stage > *{position:relative;z-index:1}main .story-card.stage .sc-art{z-index:0!important}
main .story-card.stage h2{font-size:clamp(46px,6vw,78px)!important;line-height:.95!important;margin:2px 0 10px!important;text-transform:uppercase}
main .story-card.stage .sc-hook{font-size:19px;max-width:46ch}
main .story-card.stage .sc-meta{opacity:.75;transform:scale(.92);transform-origin:left}
main .story-card.stage .sc-go .btn,main .story-card.stage .sc-go button{font-size:18px!important;padding:12px 22px!important}
.sv{display:flex;gap:16px;align-items:center;margin:16px 0 20px;max-width:640px}
.sv-av{flex:0 0 auto;width:84px;height:84px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px var(--amb),0 8px 24px rgba(0,0,0,.5)}.sv-av img,.sv-av svg,.sv-av > *{width:100%!important;height:100%!important;object-fit:cover}
.sv blockquote{margin:0}.sv blockquote p{margin:0;font-size:21px;line-height:1.4;font-style:italic;color:#f3ead9}.sv cite{display:block;margin-top:6px;font-style:normal;font-family:var(--f-hand);font-size:22px;color:#f0b49f}
.sv.small{margin:0 0 12px}.sv.small .sv-av{width:56px;height:56px}.sv.small blockquote p{font-size:17px}.sv.small cite{font-size:19px}
main .b2-story.with-voice{display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:16px}main .b2-story.with-voice .sv{grid-column:1/-1}
/* subtitles */
.beat{left:50%!important;right:auto!important;top:auto!important;bottom:36px!important;transform:translateX(-50%)!important;max-width:min(760px,92vw)!important;width:max-content}
.beat .bt-in{display:grid!important;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;background:rgba(10,12,16,.9)!important;border:1px solid rgba(255,255,255,.08)!important;padding:14px 20px!important;border-radius:4px!important}
.beat .bt-in > *:not(.bt-av){grid-column:2}.beat .bt-av{grid-row:1/span 3;width:60px;height:60px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px var(--amb)}.beat .bt-av > *{width:100%!important;height:100%!important}
.beat .bt-t{font-size:20px!important;line-height:1.4!important}.beat .bt-k{font-family:var(--f-hand)!important;font-size:21px!important;color:#f0b49f!important;text-transform:none!important;letter-spacing:0!important}
@media (max-width:560px){main .story-card.stage{min-height:460px;padding:22px 18px!important}.sv-av{width:60px;height:60px}.sv blockquote p{font-size:17px}}
</style>`);
/* the story nudge after a side job: who is waiting for you, in their words */
AFTER_RENDER.push(function resultVoice(){ const st=S.st; if(!st||!S.showResult||!st.last||!st.last.job||st.last.job.kind==='story') return; const m=document.querySelector('main'); if(!m||m.querySelector('.sv')) return; const next=mainChapters().find(c=>!st.story.done[c.id]); if(!next) return; const btn=m.querySelector(`[data-id="${next.id}"]`); const v=chapterVoice(next.id); if(!btn||!v||!v.who) return; const box=btn.closest('section,.panel,div'); if(box) box.insertAdjacentHTML('afterbegin', voiceHTML(v,'small')); });
document.head.insertAdjacentHTML('beforeend', `<style id="ux6">.sv-av > *{border-radius:50%!important;overflow:hidden}.sv-av .av,.sv-av img{width:100%!important;height:100%!important;border-radius:50%!important;object-fit:cover}</style>`);

/* ---------- clean-up pass ---------- */
/* profile: islands you've landed on, as passport stamps instead of a dot plot */
AFTER_RENDER.push(function passport(){ if(S.view!=='profile') return; const svg=document.querySelector('main svg.pf-map'); if(!svg||svg.dataset.pp) return; svg.dataset.pp=1; const st=S.st; const vis=Object.keys(st.visited||{}).filter(k=>AP[k]);
  const byIsl={}; vis.forEach(k=>{ const raw=(AP[k].isl||'').replace(/\s*\(.*\)/,''); const i=(raw.includes(',')?raw.split(',').pop():raw).trim(); if(!byIsl[i]) byIsl[i]=k; });
  const firstDay=k=>{ const l=(st.log||[]).filter(x=>x.to===k).map(x=>x.day); return l.length?Math.min(...l):null; };
  const cols=['#ef8a72','#5fc4b6','#8fb0e6','#d99ab4','#e2c167']; const html=`<div class="pp">${Object.keys(byIsl).map((i,n)=>{ const k=byIsl[i], d=firstDay(k), h=hashStr(i); return `<div class="pp-st" style="--c:${cols[h%cols.length]};transform:rotate(${(h%17)-8}deg);border-radius:${h%2?"50%":"4px"} !important"><b>${esc(i)}</b><span>${esc(k)}</span>${d?`<small>DAY ${d}</small>`:''}</div>`; }).join('')||'<p class="muted">No stamps yet. Land somewhere new.</p>'}</div>`;
  svg.insertAdjacentHTML('afterend', html); svg.remove(); });
/* money: no empty chart frames before there is anything to draw */
AFTER_RENDER.push(function emptyCharts(){ if(S.view!=='money') return; const m=document.querySelector('main'); if(!m) return; const F=fin(S.st); const hist=(F.hist||F.daily||[]).length; [...m.querySelectorAll('section,div.panel')].forEach(el=>{ const t=el.textContent||''; if((/^\s*Net worth/.test(t)&&t.length<200) || (/Daily income vs expenses/.test(t)&&t.length<700)) { if(((S.st.log||[]).length)<6) el.style.display='none'; } }); });
/* saves: the raw save text folds away under "Advanced" */
AFTER_RENDER.push(function rawSave(){ if(S.view!=='hangar'||S.hangarTab!=='save') return; const ta=document.querySelector('main textarea'); if(!ta||ta.closest('details')||!/^\s*\{/.test(ta.value||'')) return; const d=document.createElement('details'); d.className='raw-save'; d.innerHTML='<summary class="small muted">Advanced: your save as text (copy it to back up, or paste one to restore)</summary>'; ta.parentNode.insertBefore(d, ta); d.appendChild(ta); const restore=[...ta.closest('section,.panel').querySelectorAll('button')].find(b=>/Restore from the text|Copy$/.test(b.textContent.trim())); [...ta.closest('section,.panel').querySelectorAll('button')].filter(b=>/Restore from the text above|^Copy$/.test(b.textContent.trim())).forEach(b=>d.appendChild(b)); });
document.head.insertAdjacentHTML('beforeend', `<style id="ux7">
.pp{display:flex;flex-wrap:wrap;gap:22px 18px;padding:14px 6px}
.pp-st{width:112px;height:112px;border-radius:50%!important;border:3px double var(--c);color:var(--c);display:grid;place-content:center;text-align:center;font-family:var(--f-display);background:rgba(242,234,216,.04)}
.pp-st b{font-size:15px;line-height:1.05;letter-spacing:.04em;text-transform:uppercase;max-width:92px;}.pp-st span{font-family:var(--f-mono);font-size:12px;margin-top:4px;}.pp-st small{font-family:var(--f-mono);font-size:10px;letter-spacing:.1em;}
details.raw-save{margin:8px 0}details.raw-save summary{cursor:pointer;margin-bottom:8px}
</style>`);
