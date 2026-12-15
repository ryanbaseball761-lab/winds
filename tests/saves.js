/* Release gate, part 2: saves. Pass/fail.
   1. The real-world fixture save (an older career) loads with no errors and keeps its cash, flights, ratings and story.
   2. Export -> import round trip keeps the career.
   3. A demo career (chapters 1-4 done) loads in the full game and Chapter 5 is next.
   4. A damaged save doesn't take the game down.
   Needs dist/demo/index.html (node tools/make-demo.js). Usage: node tests/saves.js */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const root=path.join(__dirname,'..'); const FULL='file://'+path.join(root,'index.html'), DEMO='file://'+path.join(root,'dist/demo/index.html');
const FIX=fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8'); const KEY='tradewinds.career.v1';
const fails=[]; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails.push(m); };
async function open(b, url, save){ const p=await b.newPage({viewport:{width:1366,height:768}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url); await p.evaluate(([k,s])=>{ localStorage.clear(); if(s!=null) localStorage.setItem(k,s); },[KEY,save]); await p.reload(); await p.waitForTimeout(1800); return {p,errs}; }
(async()=>{ const b=await chromium.launch();
  const fx=JSON.parse(FIX);
  { const {p,errs}=await open(b, FULL, FIX); const s=await p.evaluate(()=>S.st&&{cash:S.st.cash, flights:S.st.flights, ratings:Object.keys(S.st.ratings).filter(k=>S.st.ratings[k]).sort().join(','), done:Object.keys(S.st.story.done).filter(k=>S.st.story.done[k]).sort().join(','), known:STORY.map(m=>m.id)});
    ok(errs.length===0, 'old save loads with no script errors'+(errs.length?': '+errs[0]:''));
    ok(s && s.cash===fx.cash && s.flights===fx.flights, `old save keeps cash and flights (${s&&s.cash}/${fx.cash}, ${s&&s.flights}/${fx.flights})`);
    ok(s && Object.keys(fx.ratings).filter(k=>fx.ratings[k]).every(r=>s.ratings.split(',').includes(r)), 'old save keeps every rating');
    /* a save from before the crime story (no crimeV) restarts the main story on purpose; side stories are kept */
    const RESET=fx.crimeV?[]:['CW1','CW2','CW3','CW4','BO1','BO2','BO3','BO4','BO5','HW1','HW2','HW3','HW4','HW5','OW1','MR1','TR1','TR2','TR3','TR4','TR5','CO1','CO2','CO3'];
    ok(s && Object.keys(fx.story.done).filter(k=>fx.story.done[k] && s.known.includes(k) && !RESET.includes(k)).every(id=>s.done.split(',').includes(id)), 'old save keeps its story progress (side stories kept; a pre-1.0 main story restarts on purpose)');
    const views=['board','story','flight','money','pilot','academy','hangar','map','log','company','profile']; const bad=[];
    for(const v of views){ const r=await p.evaluate(v=>{ try{ document.querySelectorAll('.cut,.title-screen').forEach(e=>e.remove()); go(v); return ''; }catch(e){ return e.message; } }, v); if(r) bad.push(v+': '+r); }
    ok(!bad.length && !errs.length, 'every page opens on the old save'+(bad.length?': '+bad.join('; '):'')+(errs.length?' · '+errs.join(' | '):''));
    // 2. round trip
    const text=await p.evaluate(()=>JSON.stringify(S.st)); await p.close();
    const r2=await open(b, FULL, null); const back=await r2.p.evaluate(t=>{ const okk=loadCareerText(t); return okk && {cash:S.st.cash, flights:S.st.flights, name:S.st.pilot.name}; }, text);
    ok(back && back.cash===s.cash && back.flights===s.flights, 'export and import keep the career'); ok(r2.errs.length===0, 'import has no script errors'+(r2.errs.length?': '+r2.errs[0]:'')); await r2.p.close(); }
  // 1b. a current mid-story career survives a reload with its chapters and choices
  { const {p,errs}=await open(b, FULL, FIX); const before=await p.evaluate(()=>{ document.querySelectorAll('.cut,.title-screen').forEach(e=>e.remove()); const MC=mainChapters().slice(0,9); const c=crime(S.st); c.on=true; MC.forEach(m=>{ S.st.story.done[m.id]=true; }); c.choice.CR3=1; c.choice.CR9=0; c.heat=33; save(); return JSON.stringify({done:MC.map(m=>m.id), heat:c.heat}); });
    await p.reload(); await p.waitForTimeout(1500); const after=await p.evaluate(b=>{ const B=JSON.parse(b); const c=crime(S.st); return { done:B.done.every(id=>S.st.story.done[id]), heat:c.heat===B.heat, choice:c.choice.CR3===1 && c.choice.CR9===0 }; }, before);
    ok(after.done && after.heat && after.choice && !errs.length, 'a mid-story career keeps its chapters, choices and Heat after a reload'); await p.close(); }
  // 3. demo -> full
  if(fs.existsSync(path.join(root,'dist/demo/index.html'))){
    const d=await open(b, DEMO, FIX); const demoSave=await d.p.evaluate(()=>{ document.querySelectorAll('.cut,.title-screen').forEach(e=>e.remove()); for(const id of ['CW1','CR2','CR3','CR4']) S.st.story.done[id]=1; crime(S.st).on=true; save(); return JSON.stringify(S.st); });
    ok(d.errs.length===0, 'demo career saves with no script errors'); await d.p.close();
    const f=await open(b, FULL, demoSave); const next=await f.p.evaluate(()=>{ const m=mainChapters().find(x=>!S.st.story.done[x.id]); return m&&m.id; });
    ok(next==='CR5', `a finished demo career continues at Chapter 5 in the full game (next: ${next})`); ok(f.errs.length===0, 'full game opens the demo career with no script errors'); await f.p.close();
  } else ok(false, 'dist/demo/index.html is missing: run node tools/make-demo.js');
  // 4. damaged save
  { const {p,errs}=await open(b, FULL, '{"pilot":{"name":"X"},"ratings":{},"cash":"lots"'); const alive=await p.evaluate(()=>typeof S==='object' && !!document.body.innerText.trim());
    ok(alive, 'a damaged save doesn\'t take the game down'); await p.close(); }
  await b.close(); console.log(fails.length?`\nSAVES: FAIL (${fails.length})`:'\nSAVES: PASS'); process.exit(fails.length?1:0); })();
