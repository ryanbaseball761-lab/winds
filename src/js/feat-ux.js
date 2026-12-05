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
