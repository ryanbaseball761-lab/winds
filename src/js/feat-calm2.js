/* =====================================================================
   CALM PASS 2 (0.94)
   - A job shows at most two tags. The rest fold into "+2 more".
   - Lessons, aircraft guides and the Butter Cup move to their own Learn tab.
   - Achievements show what you've earned and the next six. The rest wait behind "Show all".
   - The phone's Business and Notifications inboxes are one inbox.
   ===================================================================== */
VIEWS.push(['types','Aircraft']); VIEW_META.types=['Aircraft guides','How to fly every plane the story gives you'];
const TAG_RANK=c=>c.classList.contains('warn')?0:c.classList.contains('sea')?1:2;
AFTER_RENDER.push(function capTags(){ if(S.view!=='board') return; document.querySelectorAll('main .chips').forEach(box=>{ if(box.dataset.cap) return; box.dataset.cap=1; const L=[...box.querySelectorAll(':scope > .chip')]; if(L.length<=2) return;
  const keep=L.slice().sort((a,b)=>TAG_RANK(a)-TAG_RANK(b)).slice(0,2); const rest=L.filter(c=>!keep.includes(c)); rest.forEach(c=>c.style.display='none');
  box.insertAdjacentHTML('beforeend', `<span class="chip ghost cap-more" title="${esc(rest.map(c=>c.textContent).join(' · '))}" tabindex="0">+${rest.length} more</span>`); }); });
document.addEventListener('click', e=>{ const m=e.target.closest('.cap-more'); if(!m) return; e.stopPropagation(); const box=m.parentElement; box.querySelectorAll('.chip').forEach(c=>c.style.display=''); m.remove(); }, true);

AFTER_RENDER.push(function achFold(){ const g=document.querySelector('main .achs'); if(!g || g.dataset.fold) return; g.dataset.fold=1; const L=[...g.querySelectorAll('.ach')]; const earned=L.filter(a=>a.classList.contains('on')), not=L.filter(a=>!a.classList.contains('on')); const show=new Set(earned.concat(not.slice(0,6)));
  L.forEach(a=>{ if(!show.has(a)) a.style.display='none'; }); g.insertAdjacentHTML('afterend', `<p style="margin:12px 0 0"><button class="btn sm ghost" data-act="ach-all">Show all ${L.length} achievements</button></p>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="ach-all"]'); if(!b) return; document.querySelectorAll('main .achs .ach').forEach(a=>a.style.display=''); b.remove(); });

(function(){ const o=phoneHTML; phoneHTML=function(tab){ if(tab==='notifs') tab='biz'; let h=o(tab); h=h.replace(/<button role="tab"[^>]*data-v="notifs"[^>]*>[\s\S]*?<\/button>/,'');
  if(tab==='biz'){ const n=o('notifs'); const d=document.createElement('div'); d.innerHTML=n; d.querySelectorAll('.ph-tabs, .r8-phq, .row').forEach(x=>x.remove()); const body=d.innerHTML.trim(); if(body && !/No notifications/i.test(d.textContent)) h+=`<h4 class="ph-sub">Alerts</h4>`+body; }
  return h; }; })();
