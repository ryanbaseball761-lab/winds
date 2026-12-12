// Diagnostic: play until the first story decision and dump what the screen shows. node tests/diag-choice.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); const q=s=>document.querySelector(s); const out=[];
  const dump=tag=>{ const st=S.st; const cut=q('.cut'); out.push({tag, view:S.view, showResult:S.showResult, active:!!(st&&st.active), last:st&&st.last&&st.last.job&&st.last.job.story, pending:(typeof choicePending==='function'&&st&&choicePending(st)||{}).id||null, choice:JSON.stringify(st&&crime(st).choice), afterSeen:JSON.stringify(st&&crime(st).afterSeen||null),
    cut:cut?{text:cut.innerText.slice(0,300), opts:[...cut.querySelectorAll('.cut-opt')].map(o=>o.textContent.trim()+(o.disabled?' [disabled]':''))}:null,
    choiceBtns:[...document.querySelectorAll('[data-act="crime-choose"]')].map(b=>b.textContent.trim()+(b.disabled?' [disabled]':'')+(b.offsetParent?'':' [hidden]')),
    main:((q('main')||{}).innerText||'').slice(0,400).replace(/\s+/g,' '), skip:uiP().skipCuts }); };
  const clickCuts=async(n)=>{ for(let k=0;k<(n||300);k++){ const c=q('.cut'); if(!c){ await W(80); if(!q('.cut')) return; continue; } const o=c.querySelectorAll('.cut-opt:not([disabled])'); if(o.length){ out.push({cutopts:[...o].map(x=>x.textContent.trim())}); o[0].click(); await W(60); continue; } c.click(); await W(40); } };
  await W(500); const nm=q('#pname'); if(nm){ nm.value='Bot'; nm.dispatchEvent(new Event('input',{bubbles:true})); }
  const sb=[...document.querySelectorAll('button')].find(b=>/Start the story/.test(b.textContent)); if(sb) sb.click(); await W(800); await clickCuts(); uiP().testSkip=true; save();
  const fly=q('[data-act="wiz-fly"]'); if(fly){ fly.click(); await W(500); await clickCuts(); } dump('after start');
  for(let i=0;i<4;i++){ const st=S.st; if(st.active){ S.view='flight'; render(); await W(100); const sk=q('[data-act="test-skip"]'); dump('in flight, skip button '+!!sk); if(!sk) break; sk.click(); await W(400); dump('right after skip'); await clickCuts(); dump('after cuts'); }
    else { S.view='story'; render(); await W(100); dump('story view'); const go=q('.panel [data-act="story-go"], .panel [data-act="accept-story"]'); if(go){ go.click(); await W(500); await clickCuts(); dump('after story-go'); } else break; } }
  return out; });
console.log(JSON.stringify(r,null,1)); console.log('ERRORS',errs.slice(0,5)); await b.close(); })();
