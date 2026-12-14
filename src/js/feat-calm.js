/* =====================================================================
   CALM PASS (0.93): eight rounds of features made some pages crowded. This file takes things away.
   - Money gets four tabs (Overview, Planes & crew, Property, Network) instead of one 4,000-pixel page.
   - Duplicates go: the second dirty-cash box, the extra cash chart, the extra credit row.
   - The jobs board folds the forecast into the "This week" card and drops the beginner hint after 10 flights.
   - The Story page stops repeating the "This week" card (the deadline is already on the chapter).
   - "Leaning toward" becomes a tag on the endings list instead of a separate bar that could disagree with it.
   - "Next achievements" no longer names future chapters.
   ===================================================================== */
(function(){ const drop=new Set(['weekOnStory']); for(let i=AFTER_RENDER.length-1;i>=0;i--) if(drop.has(AFTER_RENDER[i].name)) AFTER_RENDER.splice(i,1); })();
cashChartHTML=function(){ return ''; };
creditStripHTML=function(){ return ''; };

/* money tabs */
const MONEY_TABS=[['overview','Overview'],['planes','Your planes'],['property','Property'],['network','Network']];
function moneyTabOf(el){ const c=el.classList; if(c.contains('sh-grid')) return 'network'; if(c.contains('w-ins')||c.contains('w-goal')||c.contains('r6-shelf')) return 'planes'; if(c.contains('w-props')||c.contains('r4-inv')) return 'property'; if(c.contains('launder')||c.contains('w-loan')||c.contains('w-bribe')) return 'network'; return 'overview'; }
AFTER_RENDER.push(function moneyTabs(){ const st=S.st; if(!st || S.view!=='money' || S.showResult) return; const m=document.querySelector('main'); if(!m) return; const cc=crime(st); const on=cc.on && (!cc.ending || cc.ending==='kingpin' || (cc.dirty||0)>0 || !!twW().loan); const tabs=MONEY_TABS.filter(t=>t[0]!=='network'||on); let cur=S.moneyTab||'overview'; if(!tabs.some(t=>t[0]===cur)) cur='overview';
  const items=[]; [...m.children].forEach(el=>{ if(el.classList.contains('subtabs')||el.classList.contains('calm-tabs')) return; if(el.classList.contains('w-added')) [...el.children].forEach(x=>items.push(x)); else items.push(el); });
  items.forEach(el=>{ el.style.display = moneyTabOf(el)!==cur ? 'none' : ''; });
  const fl=m.querySelector('.sh-grid .fleet'); if(fl) fl.style.display='none'; const gr=m.querySelector('.sh-grid'); if(gr) gr.style.gridTemplateColumns='1fr';
  if(!m.querySelector('.calm-tabs')){ const nav=`<div class="calm-tabs" role="tablist" aria-label="Money sections">${tabs.map(([k,n])=>`<button role="tab" aria-selected="${k===cur}" class="${k===cur?'on':''}" data-act="calm-money" data-k="${k}">${n}</button>`).join('')}</div>`; const s=m.querySelector('.subtabs'); if(s) s.insertAdjacentHTML('afterend',nav); else m.insertAdjacentHTML('afterbegin',nav); } });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="calm-money"]'); if(!b) return; S.moneyTab=b.dataset.k; render(); });

/* jobs board: one weather line inside the week card, and no beginner hint for old hands */
AFTER_RENDER.push(function calmBoard(){ const st=S.st; if(!st || S.view!=='board') return; const fc=document.querySelector('.r4-fc'), ul=document.querySelector('main .w-week ul'); if(fc && ul && !ul.querySelector('.calm-wx')){ ul.insertAdjacentHTML('beforeend', `<li class="calm-wx"><b>Weather</b><span>${fc.innerHTML.replace(/<b>Forecast\.<\/b>\s*/,'').replace(/<br>/,' ')}</span></li>`); fc.remove(); }
  if(st.flights>=10) document.querySelectorAll('main p').forEach(p=>{ if(/^Network runs pay more and raise your Heat/.test(p.textContent)) p.remove(); }); });

/* leaning toward: a tag on the endings list, never in conflict with it */
leaningHTML=function(){ return ''; };
AFTER_RENDER.push(function leanTag(){ const st=S.st; if(!st || S.view!=='story') return; const box=document.querySelector('.sh-endings'); if(!box || box.querySelector('.calm-lean')) return; const c=crime(st), f=c.flags||{};
  const s={kingpin:(c.power||0)+(f.skim?10:0)+(f.war?15:0), witness:(f.informant?40:0)+(f.ledgers?30:0), ghost:20+((c.heat||0)<40?10:0), walk:(f.mari?15:0)+(f.clinic?10:0)+(f.politeNo?10:0), home:(f.mari?10:0)+((c.power||0)<25?20:0)};
  const rows=[...box.querySelectorAll('li')]; const names=rows.map(li=>(li.querySelector('b')||{}).textContent||''); const key=n=>Object.keys(END_N).find(k=>END_N[k]===n.trim());
  const inReach=rows.filter(li=>li.classList.contains('ok')); if(!inReach.length) return; const pool=inReach; const best=pool.slice().sort((a,b)=>(s[key(b.querySelector('b').textContent)]||0)-(s[key(a.querySelector('b').textContent)]||0))[0];
  const sp=best&&best.querySelector('span'); if(sp) sp.insertAdjacentHTML('beforeend', ' <em class="calm-lean">· you\'re leaning this way</em>'); });

/* next achievements: no spoilers */
AFTER_RENDER.push(function calmAch(){ if(S.view!=='profile') return; const p=document.querySelector('.r4-ach'); if(!p || p.dataset.calm) return; p.dataset.calm=1; const st=S.st; const L=ACH.filter(a=>!st.ach[a.id] && !a.secret && !/^cx_/.test(a.id) && !/^r8_|^r7_exp/.test(a.id)).slice(0,3); const ul=p.querySelector('ul'); if(ul) ul.innerHTML=L.map(a=>`<li style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(a.n)}</b> <span class="small muted">${esc(a.d)}</span></li>`).join(''); });

document.head.insertAdjacentHTML('beforeend', `<style>
@media (max-width:560px){.w-week .ls-list li{display:block}.w-week .ls-list li span{display:block;margin-top:2px}}
.calm-lean{color:var(--amb,#c8962a);font-style:normal;font-weight:600}
.calm-tabs{display:flex;gap:6px;margin:0 0 16px;flex-wrap:wrap}.calm-tabs button{border:1px solid var(--line);background:none;color:var(--muted);font:inherit;font-size:13px;font-weight:600;padding:7px 14px;border-radius:999px;cursor:pointer}.calm-tabs button.on{color:var(--ink);border-color:var(--amb,#c8962a);background:rgba(200,150,42,.12)}
</style>`);
