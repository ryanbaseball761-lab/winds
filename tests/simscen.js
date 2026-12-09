// Flies a fake MSFS flight through the live-sim code (renderSimBits) and prints what the game did.
//   node tests/simflight.js [path/to/index.html]
// Used to check that a refactor of the sim code behaves the same: run it on two builds and diff the output.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const FILE=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html')); const FIX=fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8');
const FREEZE=`(()=>{ let s=99; Math.random=()=>{ s=(s*1103515245+12345)%2147483648; return s/2147483648; };
  let T=Date.UTC(2026,5,1,16,0,0); const _D=Date; class D extends _D{ constructor(...a){ super(...(a.length?a:[T])); } static now(){ return T; } } window.Date=D; window.__adv=ms=>{ T+=ms; };
  window.setInterval=()=>0; const _st=window.setTimeout; window.setTimeout=(f,ms)=>_st(f,0); window.speechSynthesis=undefined; })();`;
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext(); await ctx.addInitScript(FREEZE); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await ctx.addInitScript('window.__SC='+(process.env.SC||'{}')); await p.goto('file://'+FILE); await p.evaluate(s=>{ localStorage.clear(); localStorage.setItem('tradewinds.career.v1',s); },FIX); await p.reload(); await p.waitForTimeout(800);
  const log=await p.evaluate(async()=>{ document.querySelectorAll('.cut,.title-screen').forEach(e=>e.remove()); S._title=false;
    const st=S.st; st.jobs=genJobs(st); const SC=window.__SC; let job;
    if(SC.story){ const MC=mainChapters(); const m=MC.find(x=>x.id===SC.story); MC.slice(0,MC.indexOf(m)).forEach((x,i)=>st.story.done[x.id]=i+1); ['PPL','IR','CPL','MEP','COMM','TURB','JET','ATP'].forEach(k=>st.ratings[k]=true); crime(st).on=true; st.loc=m.from; job=storyJob(st,m,storyAircraft(st,m)[0]); }
    else if(SC.net){ crime(st).on=true; st.story.done.CW1=1; st.story.done.CR2=1; st.story.done.CR3=1; st.story.done.CR4=1; job=Object.assign({}, st.jobs.find(j=>!j.local&&AP[j.to]&&!AP[j.to].water)||st.jobs[0], {network:true, cargo:'Bags', dirty:4000}); }
    else if(SC.check){ st.cash=50000; st.minutes=Math.max(st.minutes,60*80); S.view='pilot'; render(); const bb=document.querySelector('[data-act="book-check"]'); if(bb) bb.click(); job=st.active&&st.active.job; st.active=null; window.__chk=job&&job.rating; if(!job) throw new Error('no checkride job'); }
    else job=st.jobs.find(j=>!j.local && !j.scen && !j.request && !(j.bonus&&!j.bonus.auto) && j.kind!=='check' && AP[j.to] && !AP[j.to].water) || st.jobs[0];
    if(SC.wrong){ const alt=Object.keys(AP).filter(k=>k!==job.to&&k!==job.from&&!AP[k].water).sort((x,y)=>distNm(AP[job.to],AP[x])-distNm(AP[job.to],AP[y]))[0]; window.__toAlt=alt; } const from=AP[job.from], to=AP[job.to];
    st.active={job, accepted:Date.now()}; S.view='flight'; S.mcp=null; S.simState='live'; const out=[]; const toasts=[]; const _t=window.toast; window.toast=m=>{ toasts.push(String(m)); };
    const wait=()=>new Promise(r=>setTimeout(r,0));
    const lerp=(a,b,f)=>a+(b-a)*f;
    const rec={id:'r1', armedAt:Date.now(), phase:'parked'};
    const mk=(f,phase)=>{ const F0=SC.wrongdep&&f<0.05?AP[Object.keys(AP).filter(k=>k!==job.from&&!AP[k].water).sort((x,y)=>distNm(AP[job.from],AP[y])-distNm(AP[job.from],AP[x]))[0]]:from; const lat=lerp(F0.lat,to.lat,f), lon=lerp(F0.lon,to.lon,f); const air=phase==='air';
      return { position:{lat,lon,hdg:90,altFt:air?5500:from.el||0, aglFt:air?(f>0.97?400:5000):0}, motion:{onGround:!air, gs:phase==='parked'?0:air?140:15, ias:air?130:10, vsFpm:air?(f>0.9?-600:0):0, hdg:90},
        systems:{engineRunning:phase!=='parked'||f<0.5, fuelLb:600-f*200}, ext:{ flaps:{handle:air&&f>0.95?1:0,left:0,right:0,overspeed:false,damaged:false}, gear:{retractable:false,down:true,overspeed:false}, warnings:{stall:false,overspeed:false}, attitude:{bank:0,pitch:0}, controls:{yokeX:0}, lights:{landing:true}, autopilot:false, weather:{windKt:8,windDir:90,visSm:10,inCloud:false}, transponder:{mode:'alt'} },
        recorder:rec, aircraft:{title:AC[job.ac].n} }; };
    const steps=[[0,'parked'],[0,'taxi'],[0.02,'air'],[0.3,'air'],[0.6,'air'],[0.9,'air'],[0.98,'air'],[1,'taxi'],[1,'parked']];
    for(let k=0;k<steps.length;k++){ const [f,ph]=steps[k]; __adv(4*60000);
      if(ph==='air' && !rec.takeoff) rec.takeoff={t:Date.now()}; if(k===7){ const T=window.__toAlt?AP[window.__toAlt]:(SC.field?{lat:to.lat+0.3,lon:to.lon+0.3}:to); rec.touchdown={fpm:SC.fpm||180,lat:T.lat,lon:T.lon,g:SC.g||1.2}; rec.bounces=SC.bounces||0; rec.phase='landed'; } if(k===8){ rec.blockIn=true; rec.blockMinutes=28; rec.fuelNowLb=380; }
      rec.phase = ph==='air'?'airborne':rec.phase; S.sim=mk(f,ph); if(SC.drop && (k===4||k===5)){ S.simState='off'; S.sim=null; } else if(SC.drop) S.simState='live'; if(S.sim&&k===4){ S.sim.ext.attitude.bank=50; S.sim.motion.ias=260; } if(S.sim&&k===6){ S.sim.motion.vsFpm=-1300; } if(st.active&&st.active.started&&!rec._a){ rec._a=1; rec.armedAt=st.active.started; } if(rec.takeoff&&!rec.takeoff.lat){ rec.takeoff.lat=from.lat; rec.takeoff.lon=from.lon; } try{ renderSimBits(); }catch(e){ out.push('THROW '+e.message); } await wait(); await wait();
      const a=st.active; if(SC.wrongdep&&k===1) out.push('PAGE '+document.querySelector('main').innerText.replace(/\s+/g,' ').slice(0,700)); out.push(`step ${k} ${ph} f=${f}: started=${!!(a&&a.started)} view=${S.view} active=${!!a} cab=${a&&a.cab?a.cab.log.map(x=>x.who+':'+x.text).join(' | '):''}`); }
    const L=st.last; out.push('RESULT '+(L?JSON.stringify({to:st.log[0]&&st.log[0].to, job:job.to, grade:L.res.grade,crash:L.res.crash,score:L.res.score,notes:L.out.notes,pay:L.out.pay, storyDone: SC.story?!!st.story.done[SC.story]:undefined, rating: window.__chk?(window.__chk+':'+st.ratings[window.__chk]):undefined, dirty:crime(st).dirty, loc:st.loc, active:!!st.active}):'none'));  try{ out.push("TIPS "+JSON.stringify(landingTips(L))); }catch(e){ out.push("TIPS ERR "+e.message); } out.push('TOASTS '+toasts.join(' || ')); out.push('CASH '+st.cash+' REP '+st.reputation);
    return out; });
  console.log(log.join('\n')); if(errs.length) console.log('ERRORS', errs.join(' | ')); const bad=errs.length || log.some(l=>/^THROW|RESULT none/.test(l)); await b.close(); process.exit(bad?1:0); })();
