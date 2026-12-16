/* ===================== THE FREE DEMO (dist/demo only; never part of the full game) =====================
   tools/make-demo.js has already taken chapters 5-20, Starling 2-8 and the epilogue out of the code.
   This file ends the demo cleanly: after Chapter 4 ("The Offer"), or after 25 flights, whichever comes first. */
const DEMO = { buyUrl:'', price:'$14.99', flights:25,
  cut:['CR5','CR6','CR7','CR8','CR9','CR10','CRM','CR11','CR12','CR13','CR14','CR15','CRB','CR16','CRT','CR17','VJ2','VJ3','VJ4','VJ5','VJ6','VJ7','VJ8','SX1'] };
function demoOver(st){ return !!(st && st.story && (st.story.done.CR4 || (st.flights||0) >= DEMO.flights)); }
/* no paywall, no license checks and no store config from the web: the demo is free and complete in itself */
try{ storeCfg=function(){ return Object.assign({}, STORE_DEFAULT, {paywall:false}); }; storeRefresh=async function(){}; }catch(_){}
/* a side story that follows a cut chapter stays out (an unknown chapter would otherwise count as done) */
try{ const base=specialOk; specialOk=function(st, m){ const r=(m&&m.req)||{}; const ids=[].concat(r.after||[], r.also||[]); if(ids.some(id=>DEMO.cut.includes(id))) return false; return base.apply(this, arguments); }; }catch(_){}
/* once the demo is over, the board has no more work */
if(typeof GEN_JOB_STEPS!=='undefined') GEN_JOB_STEPS.push(function demoEnd(st, L){ return demoOver(st) ? [] : L; });
/* the multiplayer Market is part of the full game */
try{ for(const g of NAV5){ if(g.tabs) g.tabs=g.tabs.filter(t=>t[0]!=='market'); } }catch(_){}
function demoPanel(){ const link = DEMO.buyUrl ? `<a class="btn action" href="${DEMO.buyUrl}" target="_blank" rel="noopener">Get the full game · ${DEMO.price}</a>` : `<span class="chip">Full game · ${DEMO.price} · search "Calm Hands" on itch.io</span>`;
  return `<section class="panel demo-end" style="border:2px solid var(--accent,#0b746f)"><p class="label">End of the free demo</p><h2>${S.st&&S.st.story.done.CR4?'Castillo is waiting for an answer.':'You\'ve flown all 25 demo flights.'}</h2>
  <p>The full game has sixteen more chapters, the rest of the Starling story, five endings and New Game+. Your career carries over: the desktop app picks it up by itself, and in a browser you export it here and import it into the full game.</p><div class="row" style="margin-top:10px">${link}<button class="btn" data-act="export-file">Export career file</button></div></section>`; }
AFTER_RENDER.push(function demoBanner(){ const st=S.st; if(!st || !demoOver(st) || S.showResult || !['board','story'].includes(S.view)) return; const m=document.querySelector('main'); if(!m || m.querySelector('.demo-end')) return; m.insertAdjacentHTML('afterbegin', demoPanel()); });
/* the moment it ends: one card after the Chapter 4 result, shown once */
AFTER_RENDER.push(function demoCard(){ const st=S.st; if(!st || !demoOver(st) || S.showResult || st._demoCard) return; st._demoCard=1; try{ save(); }catch(_){}
  try{ cutscene({shots:[{card:true, kicker:'Calm Hands · free demo', title:'To be continued', sub:`<p>${st.story.done.CR4?'You know what Castillo is asking. The full game is where you answer him.':'You\'ve flown the 25 flights in the demo.'}</p><p>Full game: ${DEMO.price}</p>`}], onEnd:()=>{ try{ render(); }catch(_){} }}); }catch(_){} });
/* the demo holds four chapters, but the story has twenty: "Chapter 2 of 20", never "of 4" */
(function(){ const fix=root=>{ try{ const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(/Chapter \d+ of 4\b/.test(n.nodeValue)) n.nodeValue=n.nodeValue.replace(/(Chapter \d+) of 4\b/g,'$1 of 20'); } }catch(_){} };
  new MutationObserver(ms=>{ for(const m of ms) for(const a of m.addedNodes){ if(a.nodeType===1) fix(a); else if(a.nodeType===3 && /Chapter \d+ of 4\b/.test(a.nodeValue)) a.nodeValue=a.nodeValue.replace(/(Chapter \d+) of 4\b/g,'$1 of 20'); } }).observe(document.documentElement,{childList:true,subtree:true}); })();
try{ const base=genJobs; genJobs=function(st){ const L=base.apply(this, arguments); return demoOver(st) ? [] : L; }; }catch(_){}
try{ const base=starlingTrip; starlingTrip=function(st){ return demoOver(st) ? null : base.apply(this, arguments); }; }catch(_){}
/* jobs already on the board when the demo ends are cleared too */
AFTER_RENDER.push(function demoClear(){ const st=S.st; if(!st || !demoOver(st) || !(st.jobs||[]).length || st.active) return; st.jobs=[]; try{ save(); render(); }catch(_){} });
/* the demo holds only the first four chapters, so to the game "every chapter is done" after Chapter 4. It isn't the
   end of the story: no "Story complete", no "Ending: The end", no After-the-story ladder or challenges, no credits */
try{ storyDone=function(){ return false; }; }catch(_){}
(function(){ const RW=[[/^Story complete$/,'Free demo complete'],[/^Ending: The end$/,'To be continued'],[/^Side jobs (and|are still)[^.]*\.$/,'Chapter 5 and the rest of the story are in the full game.'],[/^Story complete · /,'Free demo complete · ']];
  const fix=root=>{ try{ const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const v=n.nodeValue.trim(); for(const [re,to] of RW){ if(re.test(v)){ n.nodeValue=v.replace(re,to); break; } } } }catch(_){} };
  AFTER_RENDER.push(function demoNotTheEnd(){ const st=S.st; if(!st || !demoOver(st)) return; const m=document.querySelector('main'); if(!m) return; fix(m);
    m.querySelectorAll('section.panel').forEach(s=>{ const l=s.querySelector('.label'); if(l && /^After the story$/.test(l.textContent.trim())) s.remove(); }); const sa=m.querySelector('.sc-act'); if(sa && /^Act \d+: /.test(sa.textContent) && typeof CRIME_ACTS!=='undefined' && CRIME_ACTS[1]){ sa.textContent=`Act 2: ${CRIME_ACTS[1].arc}`; const card=sa.closest('.story-card'); if(card) card.style.setProperty('--arc', CRIME_ACTS[1].col); } if(S.view==='board'){ const e=m.querySelector('.empty'); if(e){ e.innerHTML='<h3>That\'s all the flying in the demo</h3><p>The jobs, the rest of the story and every airport are waiting in the full game.</p>'; } m.querySelectorAll('.b2-hint').forEach(x=>x.remove()); } m.querySelectorAll('[data-act="r7-credits"]').forEach(b=>{ const p=b.closest('p'); (p||b).remove(); }); });
  try{ new MutationObserver(()=>{ const t=document.querySelector('.title-screen'); if(t && S.st && demoOver(S.st)) fix(t); }).observe(document.body,{childList:true,subtree:true}); }catch(_){} })();
/* after the demo, a new day doesn't promise fresh jobs */
try{ const tb=toast; toast=function(m){ if(S.st && demoOver(S.st) && /Fresh jobs are posted|fresh work/i.test(String(m))) m=String(m).replace(/\s*Fresh jobs are posted\.?/,'').trim()||'New day.'; return tb.apply(this,[m].concat([].slice.call(arguments,1))); }; }catch(_){}
