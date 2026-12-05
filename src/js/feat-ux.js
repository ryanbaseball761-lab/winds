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
