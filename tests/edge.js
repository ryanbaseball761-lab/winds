// Edge cases: loads saves at the extremes (no money, debt, billions, max Heat, damaged and very old saves, odd names,
// unreadable save text, the story finished) and opens every page and hangar tab in each, at desktop or phone width.
// Fails on script errors and on "undefined", "NaN", "Infinity", "[object", "$-" or "e+" numbers anywhere on screen.
// Usage (from the repo root): node tests/edge.js   (W=400 for phone width, ES=1 for the Spanish menus)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'); const FIX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8'));
const clone=o=>JSON.parse(JSON.stringify(o));
const CASES={
  'no money': s=>{ s.cash=0; },
  'in debt': s=>{ s.cash=-48250.5; },
  'billions': s=>{ s.cash=4.2e12; s.reputation=100; s.minutes=9999999; s.flights=99999; },
  'max heat': s=>{ s.crime={on:true,heat:100,power:9999,con:100,dirty:9e9,flags:{},choice:{}}; },
  'day zero, end of day': s=>{ s.day=0; s.clock=1439; s.duty=0; },
  'empty hangar and records': s=>{ s.hangar={}; s.types={}; s.ratings={}; s.visited={}; s.rep={}; s.jobs=[]; s.log=[]; s.journal=[]; },
  'damaged fields': s=>{ s.cash='lots'; s.day=null; s.loc='XXXX'; s.ratings=[]; s.jobs={}; s.log='x'; s.story=null; s.active={job:{from:'NOPE'}}; s.company=[]; },
  'very old save': s=>{ for(const k of Object.keys(s)) if(!['v','pilot','cash','day','loc','created','savedAt'].includes(k)) delete s[k]; },
  'html in names': s=>{ s.pilot={name:'<b>Bold</b> & "Quoted" O\'Neil the Extremely Long-Named Aviator of the Caribbean Skies',call:'<i>x</i>'}; s.company={name:'<script>x</script> Air & Cargo Holdings International Limited',base:'TNCM',fleet:[],ledger:[],founded:1}; },
  'weather missing temperature': s=>{ const j=JSON.parse(JSON.stringify(s.jobs.find(j=>!j.local)||s.jobs[0])); delete j.wx.t; delete j.wx.td; delete j.wx.qnh; s.active={job:j, accepted:s.savedAt}; s.jobs.forEach(x=>{ if(x.wx) delete x.wx.t; }); },
  'watch mode held by a scene': 'WATCH',   // a replay flight that starts while a scene is on screen: every page must still draw
  'pilot page, every mix of ratings': 'RATINGS',
  'large text': s=>{ s.ui=Object.assign({},s.ui,{bigText:true}); },
  'zoomed in, large text': s=>{ s.ui=Object.assign({},s.ui,{bigText:true,zoom:1.25}); },
  'story finished': null,   // done in the page, using the game's own chapter list
  'fresh start': undefined, // no save at all
  'unreadable save': 'garbage{',
};
(async()=>{ const b=await chromium.launch(); const W=+(process.env.W||1300); const out=[]; let bad=0;
for(const [name,fn] of Object.entries(CASES)){
  const p=await b.newPage({viewport:{width:W,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1])); p.on('dialog',d=>d.dismiss());
  let text=null; if(typeof fn==='function'){ const s=clone(FIX); fn(s); text=JSON.stringify(s); } else if(fn===null||fn==='WATCH'||fn==='RATINGS') text=JSON.stringify(FIX); else if(typeof fn==='string') text=fn;
  await p.goto('file://'+ROOT+'/index.html'); await p.evaluate(([t,es])=>{ localStorage.clear(); if(es) localStorage.setItem('tw.lang','es'); if(t!=null) localStorage.setItem('tradewinds.career.v1',t); },[text,!!process.env.ES]); await p.reload(); await p.waitForTimeout(1500);
  const r=await p.evaluate(async(name)=>{ const Wt=ms=>new Promise(r=>setTimeout(r,ms)); const issues=[];
    const clean=()=>document.querySelectorAll('.cut,.title-screen,.lic-overlay,.tw-sheet-bg').forEach(e=>e.remove());
    const scan=tag=>{ document.querySelectorAll('details').forEach(d=>d.open=true); const t=document.body.innerText; const m=t.match(/.{0,40}(\bundefined\b|\bNaN\b|\bInfinity\b|\[object [A-Za-z]+\]|\$-|-\$-|\d\.?\d*e\+\d+|\d\.\d{6,}).{0,40}/); if(m) issues.push(tag+': '+m[0].replace(/\s+/g,' '));
      try{ const E=JSON.parse(localStorage.getItem('tw.errors')||'[]'); for(const e of E.slice(window.__errSeen||0)) issues.push(tag+': the game logged an error: '+e.msg); window.__errSeen=E.length; }catch(_){}
      if(document.documentElement.scrollWidth>innerWidth+1) issues.push(tag+': page wider than the window ('+document.documentElement.scrollWidth+'px)'); };
    clean(); if(!S.st){ scan('start screen'); return issues; } S._title=false;
    if(name==='story finished'){ try{ for(const m of mainChapters()) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; }catch(e){ issues.push('setup: '+e.message); } }
    if(name==='pilot page, every mix of ratings'){ try{ const keys=Object.keys(RATINGS); let seed=7; const R=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; }; S.view='pilot';
        for(let n=0;n<240;n++){ const r={}; keys.forEach(k=>{ if(n===0?false:n===1?true:R()<0.5) r[k]=1; }); S.st.ratings=r; render(); const t=document.body.innerText; if(/Turbulence in the code|Something went wrong/.test(t)){ issues.push('pilot crashed with ratings '+Object.keys(r).join(',')); break; } scan('pilot['+Object.keys(r).join(',')+']'); if(issues.length) break; } }catch(e){ issues.push('ratings: '+e.message); } return issues; }
    if(name==='watch mode held by a scene'){ try{ const st=S.st; st.jobs=genJobs(st); st.active={job:st.jobs.find(j=>!j.local&&!j.scen)||st.jobs[0], accepted:Date.now()}; document.body.insertAdjacentHTML('beforeend','<div class="cut" id="edge-hold"></div>'); S.view='flight'; watchFlight(); await Wt(300); if(!WATCH.run) issues.push('watch mode did not start'); if(S.simState==='live' && !S.sim) issues.push('watch mode is live with no sim data');
      const vs=['flight','cockpit','board','map','pilot']; for(const v of vs){ S.view=v; render(); await Wt(40); const t=document.body.innerText; if(/Turbulence in the code|Something went wrong/.test(t)) issues.push('watch/'+v+': the page crashed'); scan('watch/'+v); } document.getElementById('edge-hold')&&document.getElementById('edge-hold').remove(); watchStop(false); }catch(e){ issues.push('watch: '+e.message); } return issues; }
    const views=['board','map','flight','cockpit','pilot','story','log','money','company','cup','academy','profile','hangar'];
    for(const v of views){ try{ S.view=v; S.showResult=false; render(); await Wt(40); clean(); scan(v); }catch(e){ issues.push(v+': '+e.message); } }
    const tabs=(typeof HG_TABS!=='undefined'?HG_TABS:[]).map(t=>t[0]);
    for(const t of tabs){ try{ S.view='hangar'; S.hangarTab=t; render(); await Wt(40); clean(); scan('hangar/'+t); }catch(e){ issues.push('hangar/'+t+': '+e.message); } }
    try{ if(typeof openPhone==='function'){ openPhone(); await Wt(40); scan('phone'); if(typeof twSheetClose==='function') twSheetClose(); } }catch(e){ issues.push('phone: '+e.message); }
    try{ saveBase(); const back=JSON.parse(localStorage.getItem('tradewinds.career.v1')); if(!back||!back.pilot) issues.push('save after load did not write a career'); }catch(e){ issues.push('save: '+e.message); }
    return issues; },name);
  const all=[...new Set([...r,...errs.map(e=>'script error: '+e)])];
  if(all.length) bad++; out.push(name+': '+(all.length?'\n    '+all.slice(0,8).join('\n    '):'ok')); await p.close(); }
console.log(out.join('\n')); console.log(bad?`${bad} case(s) had problems`:'EDGE OK'); await b.close(); process.exit(bad?1:0); })();
