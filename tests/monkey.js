// Monkey test: a long random session that clicks anything clickable anywhere on screen (pages, sheets, scenes, menus),
// changes selects and checkboxes and types into fields, from a fresh career and from the fixture save.
// Fails on script errors and on "undefined", "NaN", "[object" or "Infinity" anywhere on screen.
// Usage (from the repo root): node tests/monkey.js [seed] [actions]   (W=400 for phone width)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'); const FIX=fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8');
const SEED=+(process.argv[2]||1), N=+(process.argv[3]||1500);
(async()=>{ const b=await chromium.launch(); const W=+(process.env.W||1300); const report=[]; let bad=0;
for(const start of (process.env.STARTS||'fixture,fresh,mid,late').split(',')){
  const p=await b.newPage({viewport:{width:W,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));
  p.on('dialog',d=>d.dismiss()); p.on('popup',pp=>pp.close().catch(()=>{}));
  await p.addInitScript(sd=>{ let s=sd>>>0||1; Math.random=()=>{ s=(s*1103515245+12345)%2147483648; return s/2147483648; }; }, SEED*31+start.length);   // the game's dice are seeded too, so a failure can be replayed
  await p.goto('file://'+ROOT+'/index.html'); await p.evaluate(([s,start,es])=>{ localStorage.clear(); if(es) localStorage.setItem('tw.lang','es'); if(start!=='fresh') localStorage.setItem('tradewinds.career.v1',s); },[FIX,start,!!process.env.ES]); await p.reload(); await p.waitForTimeout(1500);
  const reloads=[]; let r={found:[],trail:[]}; const runChunk=([seed,n,start])=>p.evaluate(async([seed,n,start])=>{ const Wt=ms=>new Promise(r=>setTimeout(r,ms)); let x=seed*7919+start.length; const R=()=>{ x=(x*1103515245+12345)&0x7fffffff; return x/0x7fffffff; };
    const found=[]; const trail=[];
    // never leave the page, wipe the career, or open files and system dialogs (switching language and replaying the welcome walkthrough reload the page on purpose)
    const SKIP=/\blang\b|walk-again|del|reset|wipe|new-career|ng-start|quit|bug-copy|export|import|open-logs|open-folder|copy|share|download|print|panel-install|panel-setup|restart|twitch|stream-|mk-|market|login|sign|license-key|lic-|tts-key|choose-sync|sync-dir|file/i;
    const wide=new Set(); let seenErr; try{ seenErr=new Set(JSON.parse(sessionStorage.getItem('monkey.seen')||'[]')); }catch(_){ seenErr=new Set(); }
    const scan=tag=>{ const t=document.body.innerText; const m=t.match(/.{0,40}(\bundefined\b|\bNaN\b|\bInfinity\b|\[object [A-Za-z]+\]|\d\.\d{6,}).{0,40}/); if(m){ let ctx=''; try{ const a=S.st&&S.st.active, j=a&&a.job; if(j) ctx=' [active job: '+JSON.stringify({kind:j.kind,arch:j.arch,label:j.label||j.title,from:j.from,to:j.to,story:j.story,wx:j.wx}).slice(0,600)+']'; }catch(_){} found.push(tag+': '+m[0].replace(/\s+/g,' ')+ctx); }
      try{ for(const e of JSON.parse(localStorage.getItem('tw.errors')||'[]')){ const k=String(e.msg).replace(/\d+/g,'#'); if(!seenErr.has(k)){ seenErr.add(k); try{ sessionStorage.setItem('monkey.seen',JSON.stringify([...seenErr])); }catch(_){} found.push(tag+': logged error on '+e.view+': '+e.msg); } } }catch(_){}
      const sw=document.documentElement.scrollWidth; const zf=(document.documentElement.classList.contains('tw-zoom')?(+getComputedStyle(document.documentElement).getPropertyValue('--tw-zoom')||1):1)*(document.documentElement.classList.contains('bigtext')?1.15:1); /* below 320px of layout (a phone zoomed in) is not a supported size */
      if(sw>innerWidth+2 && innerWidth/zf>=320 && !wide.has(S.view)){ wide.add(S.view); let cand=[...document.body.querySelectorAll('*')].filter(el=>{ const r=el.getBoundingClientRect(); if(!(r.width>0 && r.right+scrollX>=sw-1)) return false; for(let e=el.parentElement;e&&e!==document.body;e=e.parentElement){ const o=getComputedStyle(e).overflowX; if(o!=='visible') return false; } return true; }); let cand2=cand; if(!cand.length) cand2=[...document.body.querySelectorAll('*')].filter(el=>{ const r=el.getBoundingClientRect(); return r.width>0 && r.right+scrollX>=sw-1; }); cand=cand2; const top=cand.filter(el=>!cand.some(o=>o!==el && o.contains(el))).slice(0,2); const desc=el=>{ const ch=[]; for(let e=el;e&&e!==document.body&&ch.length<4;e=e.parentElement) ch.push(e.tagName.toLowerCase()+(e.classList.length?'.'+[...e.classList].slice(0,3).join('.'):'')); return ch.join(' < ')+' "'+(el.textContent||'').trim().slice(0,40).replace(/\s+/g,' ')+'"'; }; const leaf=top.map(t=>{ let x=t; for(;;){ const c=[...x.children].find(k=>cand.includes(k)); if(!c) break; x=c; } return x; }); found.push(tag+': page wider than the window on '+S.view+' ('+sw+'px)'+(document.documentElement.className?' [html.'+document.documentElement.className.trim().split(/\s+/).join('.')+']':'')+' by '+leaf.map(desc).join(' | ')); } };
    if(start==='late' && S.st){ try{ for(const m of mainChapters()) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.heat=99; c.dirty=2500000; c.power=100; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,ME:1,JET:1,ATP:1}); S.st.cash=-4200; S.st.day=(S.st.day||1)+900; }catch(e){ found.push('setup '+e.message); } render(); }
    if(start==='mid' && S.st){ try{ for(const m of mainChapters().slice(0,9)) S.st.story.done[m.id]=1; const c=crime(S.st); c.on=true; c.heat=55; c.dirty=30000; Object.assign(S.st.ratings,{PPL:1,COMM:1,IR:1,ME:1,JET:1}); S.st.cash=400000; }catch(e){ found.push('setup '+e.message); } render(); }
    for(let i=0;i<n;i++){
      const els=[...document.querySelectorAll('button:not([disabled]), [data-act]:not(button), a[href^="#"], select, input[type=checkbox], input[type=range], input[type=text], input[type=number], input:not([type]), textarea, summary, .cut')].filter(e=>{ if(!e.isConnected) return false; const st=getComputedStyle(e); if(st.visibility==='hidden'||st.display==='none') return false; const rc=e.getBoundingClientRect(); return rc.width>0&&rc.height>0; })
        .filter(e=>!SKIP.test((e.dataset&&e.dataset.act||'')+' '+(e.id||'')+' '+(e.className||'')));
      if(!els.length){ await Wt(50); continue; }
      // a scene on screen gets clicked through most of the time, as a player would
      const cut=els.find(e=>e.classList&&e.classList.contains('cut')); const el=(cut&&R()<0.7)?cut:els[Math.floor(R()*els.length)];
      const label=(el.tagName+'['+((el.dataset&&el.dataset.act)||el.id||'')+'] '+(el.textContent||'').trim().slice(0,30)).replace(/\s+/g,' '); trail.push(label); if(trail.length>12) trail.shift(); try{ sessionStorage.setItem('monkey.last', trail.slice(-4).join(' > ')); }catch(_){}
      try{
        if(el.tagName==='SELECT'){ const o=el.options; if(o.length){ el.selectedIndex=Math.floor(R()*o.length); el.dispatchEvent(new Event('change',{bubbles:true})); } }
        else if(el.tagName==='INPUT' && el.type==='checkbox'){ el.click(); }
        else if(el.tagName==='INPUT' && el.type==='range'){ el.value=String(+el.min+(+el.max-+el.min)*R()); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
        else if(el.tagName==='INPUT'||el.tagName==='TEXTAREA'){ const vals=['','0','-5','999999999','Ana','<b>x</b>','12.5','abc',' ']; el.value=vals[Math.floor(R()*vals.length)]; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
        else if(typeof el.click==='function') el.click(); else el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
      }catch(e){ found.push('click threw: '+e.message+' on '+label); }
      await Wt(25+Math.floor(R()*40));
      if(i%25===0){ scan('after '+label); if(S.st && typeof rest==='function' && R()<0.15){ try{ rest(S.st); render(); }catch(e){ found.push('rest: '+e.message); } } }
      if(S.st && S.st.active && S.st.active.started && R()<0.05){ const sk=document.querySelector('[data-act="test-skip"]'); if(sk) sk.click(); else if(typeof uiP==='function'){ uiP().testSkip=true; } }
      if(found.length>30) break;
    }
    return {found:[...new Set(found)].slice(0,25), trail, day:S.st&&S.st.day, flights:S.st&&S.st.flights, view:S.view}; },[seed,n,start]);
  for(let chunk=0; chunk<Math.ceil(N/100); chunk++){
    try{ const c=await runChunk([SEED*1000+chunk, 100, chunk?'cont':start]); r.found.push(...c.found); r.trail=c.trail; r.day=c.day; r.flights=c.flights; r.view=c.view; if(r.found.length>30) break; }
    catch(e){ if(!/destroyed|navigation/.test(e.message)){ r.found.push('evaluate failed: '+e.message); break; }
      await p.waitForLoadState().catch(()=>{}); await p.waitForTimeout(1500); const last=await p.evaluate(()=>sessionStorage.getItem('monkey.last')).catch(()=>'?'); reloads.push(last); if(reloads.length>5) break; } }
  if(reloads.length) r.found.push('the page reloaded '+reloads.length+'x after: '+[...new Set(reloads)].join(' || '));
  const all=[...r.found, ...[...new Set(errs)].map(e=>'script error: '+e)];
  if(all.length) bad++;
  report.push(`${start}: ${all.length?'\n    '+all.slice(0,12).join('\n    ')+'\n    last clicks: '+r.trail.join(' > '):'ok'} (day ${r.day}, ${r.flights} flights, ended on ${r.view})`);
  await p.close(); }
console.log(report.join('\n')); console.log(bad?`MONKEY: ${bad} start(s) had problems`:'MONKEY OK'); await b.close(); process.exit(bad?1:0); })();
