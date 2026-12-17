const {chromium}=require('playwright'), fs=require('fs'); const FIX=fs.readFileSync('/home/claude/winds/tests/fixture-save.json','utf8');
const STATES={early:'', mid:`for(const m of mainChapters().slice(0,9)) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.heat=40; c.dirty=30000; S.st.cash=120000; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,JET:1,ME:1});`,
 late:`for(const m of mainChapters()) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.ending='walk'; S.st.cash=900000; S.st.minutes=40000; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,ME:1,JET:1,TURB:1,ATP:1,CO:1});`};
const VIEWS=['story','board','map','flight','money','pilot','profile','log','company','academy','hangar'];
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:720}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
 await p.goto('file:///home/claude/winds/index.html'); await p.evaluate(s=>{ localStorage.clear(); localStorage.setItem('tradewinds.career.v1',s); },FIX); await p.reload(); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ window.__opened=[]; window.open=(u)=>{ window.__opened.push(u); return null; }; try{ navigator.clipboard.writeText=async t=>{ window.__opened.push('clip:'+t); }; }catch(_){} });
 const dead=[];
 for(const [sn,setup] of Object.entries(STATES)){
  for(const v of VIEWS){
   const base=await p.evaluate(([fx,setup,v])=>{ S.st=migrate(JSON.parse(fx)); if(setup) new Function(setup)(); S.st.jobsKey=''; S._title=false; document.querySelectorAll('.cut,.title-screen,.tw-sheet-bg,.toast').forEach(e=>e.remove()); go(v); document.querySelectorAll('.cut,.tw-sheet-bg').forEach(e=>e.remove()); window.__base=JSON.stringify(S.st); window.__bv=v; return document.querySelectorAll('main button:not([disabled]), main [data-act]:not(button)').length; },[FIX,setup,v]);
   for(let i=0;i<Math.min(base,60);i++){
    const r=await p.evaluate(async(i)=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); S.st=JSON.parse(window.__base); S.view=window.__bv; document.querySelectorAll('.cut,.tw-sheet-bg,.toast').forEach(e=>e.remove()); render(); await W(60); document.querySelectorAll('.cut,.tw-sheet-bg').forEach(e=>e.remove());
      const els=[...document.querySelectorAll('main button:not([disabled]), main [data-act]:not(button)')]; const el=els[i]; if(!el) return null; const lab=(el.innerText||el.getAttribute('aria-label')||el.title||'').replace(/\s+/g,' ').trim().slice(0,60); const act=el.dataset.act||'';
      if(/^(sel|select|input)$/i.test(el.tagName)) return null;
      const before={v:S.view, st:JSON.stringify(S.st), main:document.querySelector('main').innerHTML, body:document.body.children.length, ls:JSON.stringify(localStorage), op:window.__opened.length, scroll:document.scrollingElement.scrollTop, focus:document.activeElement};
      if(el.scrollIntoView) el.scrollIntoView({block:'center'}); const sy=document.scrollingElement.scrollTop; el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); await W(350);
      const ch = S.view!==before.v || JSON.stringify(S.st)!==before.st || document.querySelector('main').innerHTML!==before.main || document.querySelector('.cut,.tw-sheet-bg,.toast,#toasts > *') || JSON.stringify(localStorage)!==before.ls || window.__opened.length!==before.op || Math.abs(document.scrollingElement.scrollTop-sy)>20 || document.body.children.length!==before.body;
      return ch?null:{lab,act,tag:el.tagName,cls:el.className}; }, i);
    if(r) dead.push([sn,v,JSON.stringify(r)]);
   } } }
 console.log(dead.map(x=>x.join(' | ')).join('\n')); console.log('errs',errs.slice(0,5)); await b.close(); })();
