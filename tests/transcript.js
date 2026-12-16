// Plays a fresh career through all 20 chapters with clicks only (test-skip flights), and reports duplicate or stacked
// cutscenes, repeated toasts, broken text, overflow and script errors. Usage: node tests/playthrough.js [choice index]  (W=400 for phone)
// Plays a fresh career through the whole story using only clicks, logging every cutscene and problem.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.env.W||1300),height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.goto('file://'+process.cwd()+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.evaluate(v=>{ window.__PREFER=v; }, process.env.PREFER||'');
const log=await p.evaluate(async(PICK)=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); const __pick=arr=>{ const re=window.__PREFER?new RegExp(window.__PREFER,'i'):null; const i=re?[...arr].findIndex(x=>re.test(x.innerText)):-1; return arr[i>=0?i:PICK%arr.length]; }; const L=[]; const cuts=[]; const seenToasts={};
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.classList&&n.classList.contains('cut')) cuts.push({t:Date.now(), sig:(n.dataset.sig||'').slice(0,70), view:S.view, stacked:document.querySelectorAll('.cut').length}); }))).observe(document.body,{childList:true});
  const calls=[]; const _c=window.cutscene; window.cutscene=function(o){ calls.push({sig:cutSig(o.shots).slice(0,60), shown:false, view:S.view, t:Date.now()}); const before=document.querySelectorAll('.cut').length; const r=_c.apply(this,arguments); if(document.querySelectorAll('.cut').length>before) calls[calls.length-1].shown=true; return r; };
  const _t=window.toast; window.toast=function(m){ seenToasts[m]=(seenToasts[m]||0)+1; return _t.apply(this,arguments); };
  const T=[]; window.__T=T; const cur=()=>{ const st=S.st; const n=mainChapters().filter(m=>st.story.done[m.id]).length; return 'ch'+(n+1)+(st.active?' ['+st.active.job.title+']':''); };
  const _pp=window.phonePush; window.phonePush=function(m){ let before=null; try{ before=twW().phone.msgs[0]; }catch(_){} const r=_pp.apply(this,arguments); try{ const got=twW().phone.msgs[0]; if(got && got!==before) T.push('PHONE '+cur()+' | '+(got.fromName&&got.from==='contact'?got.fromName:(got.from||'?'))+': '+String(got.text||'').slice(0,300)); }catch(_){} return r; };
  const _tt=window.toast; window.toast=function(m){ T.push('TOAST '+String(m).slice(0,160)); return _tt.apply(this,arguments); };
  let lastLine='';
  const clickCuts=async()=>{ for(let k=0;k<400;k++){ const c=document.querySelector('.cut'); if(!c) { await W(700); if(!document.querySelector('.cut')) return; continue; } await W(760);
      const stg=c.querySelector('.cut-stage'); const tx=c.querySelector('.cut-text'); if(tx && stg.querySelector('.cut-text:not(.cut-q)')){ c.click(); await W(760); }
      const line=(stg.innerText||'').replace(/\s+/g,' ').trim(); if(line && line!==lastLine){ T.push('CUT '+cur()+' | '+line.slice(0,600)); lastLine=line; }
      const o=c.querySelectorAll('.cut-opt:not([disabled])'); if(o.length){ T.push('  PICK '+__pick(o).innerText.replace(/\s+/g,' ')); __pick(o).click(); await W(60); continue; } c.click(); await W(40); } };
  const snap=(w)=>{ const m=q('main'); T.push('PAGE '+w+' '+cur()+' view='+S.view+' | '+((m&&m.innerText)||'').replace(/\s+/g,' ').slice(0,700)); };
  const q=s=>document.querySelector(s);
  // start screen
  await W(500); const nm=q('#pname'); if(nm){ nm.value='Bot'; nm.dispatchEvent(new Event('input',{bubbles:true})); }
  const startBtn=[...document.querySelectorAll('button')].find(b=>/Start the story/.test(b.textContent)); if(startBtn) startBtn.click(); await W(800); await clickCuts();
  uiP().testSkip=true; save();
  const fly=q('[data-act="wiz-fly"]'); if(fly){ fly.click(); await W(500); await clickCuts(); }
  const issues=[]; const check=(where)=>{ const t=(document.querySelector('main')||{}).innerText||''; const m=t.match(/.{0,30}(undefined|NaN|\[object Object\]|null ·|· null).{0,20}/); if(m) issues.push(where+': '+m[0].replace(/\s+/g,' '));
    if(document.documentElement.scrollWidth>innerWidth+2) issues.push(where+': page wider than window');
    if(document.querySelectorAll('.cut').length>1) issues.push(where+': two cutscenes stacked');
    const tc=document.querySelectorAll('#toasts > *').length; if(tc>3) issues.push(where+': '+tc+' toasts on screen'); };
  for(let step=0; step<80; step++){
    const st=S.st; check('step '+step+' '+S.view+(st.active?' '+st.active.job.title:'')); const c=crime(st); if(c.ending) { L.push('ENDING '+c.ending); break; }
    await clickCuts();
    if(st.active){ S.view='flight'; render(); await W(100); const sk=q('[data-act="test-skip"]'); if(!sk){ L.push('no skip button at '+st.active.job.title+' started='+!!st.active.started); const sf=q('[data-act="start-flight"],[data-act="start"]'); if(sf){ sf.click(); await W(200); continue; } break; } sk.click(); await W(400); await clickCuts();
      snap('after-flight'); const ag=q('[data-act="after-go"]'); if(ag){ ag.click(); await W(500); await clickCuts(); snap('after-scene'); }
      const ch=document.querySelectorAll('.choice [data-act="crime-choose"]'); if(ch.length){ T.push('  RESULT-PAGE CHOICE: '+[...ch].map(x=>x.innerText.replace(/\s+/g,' ')).join(' / ')); __pick(ch).click(); await W(300); await clickCuts(); }
      continue; }
    // not in a flight: use the main button of the story
    S.view='story'; render(); await W(100); snap('story');
    const go=q('.panel [data-act="story-go"], .panel [data-act="accept-story"]'); if(go){ go.click(); await W(500); await clickCuts(); continue; }
    const bk=q('[data-act="book-check"]'); if(bk){ bk.click(); await W(300); await clickCuts(); continue; }
    const pa=[...document.querySelectorAll('main button')].find(b=>/Play chapter|Book|checkride/i.test(b.textContent)); if(pa){ L.push('main button: '+pa.textContent.trim()+' ['+pa.dataset.act+(pa.dataset.v?':'+pa.dataset.v:'')+']'); pa.click(); await W(400); await clickCuts(); if(pa.dataset.act==='deadhead') continue;
      if(!S.st.active){ const bk2=q('[data-act="book-check"]'); if(bk2){ L.push('  then '+bk2.textContent.trim()+' on '+S.view); bk2.click(); await W(400); await clickCuts(); } else { L.push('  landed on '+S.view+': '+(q('main')||{}).innerText.slice(0,160).replace(/\s+/g,' ')); break; } }
      continue; }
    if(/Still needed:[^.]*hours flown here/.test((q('main')||{}).innerText||'') && (S.st.__hrs||0)<6){ S.st.__hrs=(S.st.__hrs||0)+1; S.st.minutes+=600; save(); T.push('TEST added 10 hours (bot flies no jobs)'); continue; }
    const op=[...document.querySelectorAll('main [data-act="nav"][data-v="pilot"]')][0]; if(op && !S.st.__opn && !/Still needed/.test((q('main')||{}).innerText||'')){ S.st.__opn=1; op.click(); await W(400); const bc=q('[data-act="book-check"]'); if(bc){ T.push('TEST booked checkride via Pilot page'); bc.click(); await W(400); await clickCuts(); S.st.__opn=0; continue; } }
    if(crime(S.st).heat>=80 && (S.st.__cooled||0)<3){ S.st.__cooled=(S.st.__cooled||0)+1; crime(S.st).heat=60; save(); T.push('TEST cooled Heat to 60'); continue; }
    L.push('stuck: '+(q('main')||{}).innerText.slice(0,200).replace(/\s+/g,' ')); break; }
  // duplicates
  const bySig={}; cuts.forEach(c=>{ (bySig[c.sig]=bySig[c.sig]||[]).push(c); });
  const dups=Object.entries(bySig).filter(([k,v])=>v.length>1).map(([k,v])=>k+' ×'+v.length);
  const stacked=cuts.filter(c=>c.stacked>1).length;
  const toastDup=Object.entries(seenToasts).filter(([k,v])=>v>2).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const ignored=calls.filter(c=>!c.shown).map(c=>c.sig+' @'+c.view);
  const jt={}; (S.st.journal||[]).forEach(j=>{ const k=(j.t||j.title||'')+'|'+String(j.b||j.text||'').slice(0,40); jt[k]=(jt[k]||0)+1; }); const journalDup=Object.entries(jt).filter(([k,v])=>v>1).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const nt={}; (S.notifs||[]).forEach(n=>{ nt[n.m]=(nt[n.m]||0)+1; }); const notifDup=Object.entries(nt).filter(([k,v])=>v>1).map(([k,v])=>k.slice(0,60)+' ×'+v);
  const led={}; fin(S.st).ledger.forEach(x=>{ const k=x.d+'|'+x.c+'|'+x.m+'|'+x.a; led[k]=(led[k]||0)+1; }); const ledgerDup=Object.entries(led).filter(([k,v])=>v>1 && !/Hangar|Fuel|Interest|parking|Crew|wages/i.test(k)).map(([k,v])=>k.slice(0,80)+' ×'+v);
  return {T, journalDup:journalDup.slice(0,10), notifDup:notifDup.slice(0,10), ledgerDup:ledgerDup.slice(0,10),issues:[...new Set(issues)].slice(0,30), ignored, steps:L, cuts:cuts.length, chapters:mainChapters().filter(m=>S.st.story.done[m.id]).length, dups, stacked, toastDup, flights:S.st.flights}; }, Number(process.argv[2]||0));
require('fs').writeFileSync('/tmp/transcript'+(process.argv[2]||0)+'.txt', log.T.join('\n')); delete log.T; console.log(JSON.stringify(log,null,1)); console.log('ERRORS', [...new Set(errs)].slice(0,5)); await b.close();})();
