// Plays a fresh career through all 20 chapters with clicks only (test-skip flights), and reports duplicate or stacked
// cutscenes, repeated toasts, broken text, overflow and script errors. Usage: node tests/playthrough.js [choice index]  (W=400 for phone)
// Plays a fresh career through the whole story using only clicks, logging every cutscene and problem.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.env.W||1300),height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.goto('file://'+process.cwd()+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
const log=await p.evaluate(async(PICK)=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); const L=[]; const cuts=[]; const seenToasts={};
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.classList&&n.classList.contains('cut')) cuts.push({t:Date.now(), sig:(n.dataset.sig||'').slice(0,70), view:S.view, stacked:document.querySelectorAll('.cut').length}); }))).observe(document.body,{childList:true});
  const calls=[]; const _c=window.cutscene; window.cutscene=function(o){ calls.push({sig:cutSig(o.shots).slice(0,60), shown:false, view:S.view, t:Date.now()}); const before=document.querySelectorAll('.cut').length; const r=_c.apply(this,arguments); if(document.querySelectorAll('.cut').length>before) calls[calls.length-1].shown=true; return r; };
  const _t=window.toast; window.toast=function(m){ seenToasts[m]=(seenToasts[m]||0)+1; return _t.apply(this,arguments); };
  const clickCuts=async()=>{ for(let k=0;k<300;k++){ const c=document.querySelector('.cut'); if(!c) { await W(80); if(!document.querySelector('.cut')) return; continue; } const o=c.querySelectorAll('.cut-opt:not([disabled])'); if(o.length){ o[PICK%o.length].click(); await W(60); continue; } c.click(); await W(40); } };
  const q=s=>document.querySelector(s);
  // after landing: "Continue the story" opens the aftermath scenes, then the chapter's decision (on screen or in a scene)
  const afterFlight=async()=>{ for(let k=0;k<6;k++){ await clickCuts(); const ch=[...document.querySelectorAll('.choice [data-act="crime-choose"]:not([disabled])')]; if(ch.length){ ch[PICK%ch.length].click(); await W(300); await clickCuts(); continue; }
      const nx=q('[data-act="after-go"],[data-act="see-result"]'); if(nx){ nx.click(); await W(300); continue; } break; } };
  // start screen
  await W(500); const nm=q('#pname'); if(nm){ nm.value='Bot'; nm.dispatchEvent(new Event('input',{bubbles:true})); }
  const startBtn=[...document.querySelectorAll('button')].find(b=>/Start the story/.test(b.textContent)); if(startBtn) startBtn.click(); await W(800); await clickCuts();
  uiP().testSkip=true; save();
  const fly=q('[data-act="wiz-fly"]'); if(fly){ fly.click(); await W(500); await clickCuts(); }
  const issues=[]; const check=(where)=>{ const t=(document.querySelector('main')||{}).innerText||''; const m=t.match(/.{0,30}(undefined|NaN|\[object Object\]|null ·|· null).{0,20}/); if(m) issues.push(where+': '+m[0].replace(/\s+/g,' '));
    if(document.documentElement.scrollWidth>innerWidth+2) issues.push(where+': page wider than window');
    if(document.querySelectorAll('.cut').length>1) issues.push(where+': two cutscenes stacked');
    const tc=document.querySelectorAll('#toasts > *').length; if(tc>3) issues.push(where+': '+tc+' toasts on screen'); };
  let grind=0, lastDone=-1; for(let step=0; step<600; step++){
    const st=S.st; check('step '+step+' '+S.view+(st.active?' '+st.active.job.title:'')); const c=crime(st); if(c.ending) { L.push('ENDING '+c.ending); break; }
    await clickCuts();
    if(st.active){ S.view='flight'; render(); await W(100); const sk=q('[data-act="test-skip"]'); if(!sk){ L.push('no skip button at '+st.active.job.title+' started='+!!st.active.started); const sf=q('[data-act="start-flight"],[data-act="start"]'); if(sf){ sf.click(); await W(200); continue; } break; } sk.click(); await W(400); await clickCuts();
      await afterFlight(); continue; }
    // not in a flight: use the main button of the story
    S.view='story'; render(); await W(100); if(typeof choicePending==='function' && choicePending(S.st)){ await afterFlight(); if(choicePending(S.st)){ L.push('decision still waiting: '+choicePending(S.st).title); break; } continue; }
    const go=q('.panel [data-act="story-go"], .panel [data-act="accept-story"]'); if(go){ go.click(); await W(500); await clickCuts(); continue; }
    const bk=q('[data-act="book-check"]'); if(bk){ bk.click(); await W(300); await clickCuts(); continue; }
    const pa=[...document.querySelectorAll('main button')].find(b=>/Play chapter|Book|checkride/i.test(b.textContent)); if(pa){ L.push('main button: '+pa.textContent.trim()+' ['+pa.dataset.act+(pa.dataset.v?':'+pa.dataset.v:'')+']'); pa.click(); await W(400); await clickCuts();
      if(!S.st.active){ const bk2=q('[data-act="book-check"]'); if(bk2){ L.push('  then '+bk2.textContent.trim()+' on '+S.view); bk2.click(); await W(400); await clickCuts(); } else { L.push('  landed on '+S.view+': '+(q('main')||{}).innerText.slice(0,160).replace(/\s+/g,' ')); break; } }
      continue; }
    // a chapter can wait for a license or hours: book a checkride on the Pilot page, or fly an ordinary job to build hours
    S.view='pilot'; render(); await W(100); const ck=q('main [data-act="book-check"]:not([disabled])'); if(ck){ L.push('checkride: '+ck.textContent.trim().slice(0,40)); ck.click(); await W(300); await clickCuts(); if(S.st.active){ grind=0; continue; } }
    const done=mainChapters().filter(m=>S.st.story.done[m.id]).length; if(done!==lastDone){ lastDone=done; grind=0; } if(grind<60){ S.view='board'; render(); await W(100); const ac=[...document.querySelectorAll('main [data-act="accept"]:not([disabled])')].find(b=>b.offsetParent); if(ac){ grind++; ac.click(); await W(300); await clickCuts(); if(S.st.active) continue; }
      const rs=q('main [data-act="rest"]:not([disabled])'); if(rs){ grind++; rs.click(); await W(300); await clickCuts(); continue; } }
    else L.push('gave up building hours/lowering Heat after 60 tries: heat '+crime(S.st).heat+', dirty '+Math.round(crime(S.st).dirty||0)+', board buttons '+document.querySelectorAll('main [data-act="accept"]').length);
    S.view='story'; render(); await W(100);
    L.push('stuck: '+(q('main')||{}).innerText.slice(0,1500).replace(/\s+/g,' ')+' || buttons: '+[...document.querySelectorAll('main button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim().slice(0,30)+'['+(b.dataset.act||'')+']'+(b.disabled?'(off)':'')).join(', ')); break; }
  // duplicates
  const bySig={}; cuts.forEach(c=>{ (bySig[c.sig]=bySig[c.sig]||[]).push(c); });
  const dups=Object.entries(bySig).filter(([k,v])=>v.length>1).map(([k,v])=>k+' ×'+v.length);
  const stacked=cuts.filter(c=>c.stacked>1).length;
  const toastDup=Object.entries(seenToasts).filter(([k,v])=>v>2).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const shownSigs=cuts.map(c=>c.sig.slice(0,40)); const ignored=[...new Set(calls.filter(c=>!c.shown && !shownSigs.includes(c.sig.slice(0,40))).map(c=>c.sig+' @'+c.view))];   // a scene that waited its turn and then played is fine
  const jt={}; (S.st.journal||[]).forEach(j=>{ const k=(j.t||j.title||'')+'|'+String(j.b||j.text||'').slice(0,40); jt[k]=(jt[k]||0)+1; }); const journalDup=Object.entries(jt).filter(([k,v])=>v>1).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const nt={}; (S.notifs||[]).forEach(n=>{ nt[n.m]=(nt[n.m]||0)+1; }); const notifDup=Object.entries(nt).filter(([k,v])=>v>1).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const led={}; fin(S.st).ledger.forEach(x=>{ const k=x.d+'|'+x.t+'|'+x.c+'|'+x.m+'|'+x.a; led[k]=(led[k]||0)+1; }); const ledgerDup=Object.entries(led).filter(([k,v])=>v>1 && !/Hangar|Fuel|Interest|parking|Crew|wages/i.test(k)).map(([k,v])=>k.slice(0,80)+' ×'+v);
  return {journalDup:journalDup.slice(0,10), notifDup:notifDup.slice(0,10), ledgerDup:ledgerDup.slice(0,10),issues:[...new Set(issues)].slice(0,30), ignored, steps:L, cuts:cuts.length, chapters:mainChapters().filter(m=>S.st.story.done[m.id]).length, total:mainChapters().length, dups, stacked, toastDup, flights:S.st.flights}; }, Number(process.argv[2]||0));
console.log(JSON.stringify(log,null,1)); console.log('ERRORS', [...new Set(errs)].slice(0,5)); await b.close();
const ended=log.steps.some(s=>/^ENDING /.test(s)); const fail=[]; if(!ended) fail.push(`the story never reached an ending (${log.chapters} of ${log.total} chapters done)`); if(log.issues.length) fail.push(log.issues.length+' screen issue(s)'); if(errs.length) fail.push(errs.length+' script error(s)'); if(log.stacked) fail.push('stacked cutscenes');
console.log(fail.length?'PLAYTHROUGH FAILED: '+fail.join('; '):'PLAYTHROUGH OK'); process.exit(fail.length?1:0);})();
