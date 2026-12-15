/* Release gate, part 3: every page at the window sizes players use. Pass/fail.
   Fails on: a script error, a page wider than the window (sideways scrolling), broken text (undefined, NaN,
   [object Object]), an empty page, or a button or link that sticks out past the right edge of the window.
   States: a brand-new career, mid-story, and after an ending. Usage: node tests/screens.js */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const FULL='file://'+path.join(__dirname,'..','index.html'); const FIX=fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8');
const SIZES=[[1280,720],[1366,768],[1920,1080]];
const VIEWS=['story','board','map','flight','money','pilot','profile','log','company','academy','hangar'];
const STATES={
  start:'',
  midstory:`for(const m of mainChapters().slice(0,8)) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.heat=45; c.dirty=30000; S.st.cash=60000; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,JET:1,ME:1});`,
  ended:`for(const m of mainChapters()) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.ending='walk'; S.st.cash=500000; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,ME:1,JET:1,TURB:1,ATP:1,CO:1});`,
};
const fails=[];
(async()=>{ const b=await chromium.launch(); let checked=0;
  for(const [w,h] of SIZES){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto(FULL); await p.evaluate(s=>{ localStorage.clear(); localStorage.setItem('tradewinds.career.v1',s); },FIX); await p.reload(); await p.waitForTimeout(1500);
    for(const [sn,setup] of Object.entries(STATES)){
      await p.evaluate(([fx,setup])=>{ S.st=migrate(JSON.parse(fx)); if(setup) new Function(setup)(); S.st.jobsKey=''; document.querySelectorAll('.cut,.title-screen,.tw-sheet-bg').forEach(e=>e.remove()); S._title=false; }, [FIX,setup]);
      for(const v of VIEWS){ const before=errs.length;
        const r=await p.evaluate(async v=>{ document.querySelectorAll('.cut,.tw-sheet-bg').forEach(e=>e.remove()); S.showResult=false; go(v); await new Promise(r=>setTimeout(r,120)); document.querySelectorAll('.cut,.tw-sheet-bg').forEach(e=>e.remove());
          const m=document.querySelector('main'); const t=(m&&m.innerText)||''; const out=[];
          if(document.documentElement.scrollWidth>innerWidth+2) out.push('page is wider than the window ('+document.documentElement.scrollWidth+'px)');
          const junk=t.match(/.{0,30}\b(undefined|NaN|\[object Object\])\b.{0,30}/); if(junk) out.push('broken text: '+junk[0].replace(/\s+/g,' '));
          if(t.trim().length<40) out.push('page is empty');
          const stick=[...document.querySelectorAll('main button, main a.btn, main .btn')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width>0 && r.right>innerWidth+1; }).map(e=>e.textContent.trim().slice(0,30));
          if(stick.length) out.push('sticks out past the window: '+stick.slice(0,3).join(', '));
          return out; }, v);
        checked++; if(errs.length>before) r.push('script error: '+errs.slice(before).join(' | '));
        r.forEach(x=>fails.push(`${w}x${h} · ${sn} · ${v}: ${x}`)); }
    }
    await p.close(); }
  await b.close(); console.log(`${checked} page views checked at ${SIZES.map(s=>s.join('x')).join(', ')}`);
  if(fails.length){ console.log('SCREENS: FAIL\n'+[...new Set(fails)].map(f=>' - '+f).join('\n')); process.exit(1); } console.log('SCREENS: PASS'); })();
