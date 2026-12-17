// "normal player" bot: side jobs, story, sleep, travel, phone, every page; records all text with state facts
const {chromium}=require('playwright'),fs=require('fs');(async()=>{ const SEED=+(process.argv[2]||1), STEPS=+(process.argv[3]||220);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/winds/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.addScriptTag({content:fs.readFileSync('/tmp/col/inject.js','utf8')});
const out=await p.evaluate(async([SEED,STEPS])=>{ let s=SEED*9301+49297; const R=()=>{ s=(s*9301+49297)%233280; return s/233280; }; const W=ms=>new Promise(r=>setTimeout(r,ms)); const q=x=>document.querySelector(x); const L=[];
 const clickCuts=async()=>{ for(let k=0;k<300;k++){ const c=q('.cut'); if(!c){ await W(500); if(!q('.cut')) return; continue; } await W(500); const o=c.querySelectorAll('.cut-opt:not([disabled])'); if(o.length){ o[Math.floor(R()*o.length)].click(); await W(60); continue; } c.click(); await W(40); } };
 await W(500); const nm=q('#pname'); if(nm){ nm.value='Bot'; nm.dispatchEvent(new Event('input',{bubbles:true})); }
 const sb=[...document.querySelectorAll('button')].find(b=>/Start the story/.test(b.textContent)); if(sb) sb.click(); await W(800); await clickCuts();
 uiP().testSkip=true; if(SEED%3===1){ S.st.hangar.C172=false; S.st.hangar.C152=false; } if(SEED%3===2){ S.st.hangar.C172=false; S.st.hangar.C152=false; S.st.hangar.DA40=false; } save();
 const fly=q('[data-act="wiz-fly"]'); if(fly){ fly.click(); await W(500); await clickCuts(); }
 const visit=async()=>{ const V=['board','map','money','pilot','profile','log','company','academy','hangar','story']; const v=V[Math.floor(R()*V.length)]; try{ go(v); }catch(_){ return; } await W(250); await clickCuts();
   const tabs=[...document.querySelectorAll('main [role="tab"], main [data-act="story-tab"]')]; if(tabs.length){ tabs[Math.floor(R()*tabs.length)].click(); await W(250); await clickCuts(); } };
 for(let step=0; step<STEPS; step++){ const st=S.st; await clickCuts(); if(crime(st).ending && R()<0.02) L.push('ending '+crime(st).ending);
  if(st.active){ S.view='flight'; render(); await W(120); const sk=q('[data-act="test-skip"]'); if(!sk){ const sf=q('[data-act="start-flight"],[data-act="start"]'); if(sf){ sf.click(); await W(200); continue; } st.active=null; save(); continue; } sk.click(); await W(350); await clickCuts();
    const ag=q('[data-act="after-go"]'); if(ag){ ag.click(); await W(400); await clickCuts(); } const ch=document.querySelectorAll('.choice [data-act="crime-choose"]'); if(ch.length){ ch[Math.floor(R()*ch.length)].click(); await W(300); await clickCuts(); } continue; }
  const r=R();
  if(r<0.42){ go('board'); await W(250); await clickCuts(); const all=[...document.querySelectorAll('main button')].find(b=>/Show all/.test(b.textContent)); if(all){ all.click(); await W(150); } const acc=[...document.querySelectorAll('main [data-act="accept"]:not([disabled])')]; if(acc.length){ acc[Math.floor(R()*acc.length)].click(); await W(300); await clickCuts(); } else { const sl=[...document.querySelectorAll('button')].find(b=>/Sleep until/.test(b.textContent)); if(sl){ sl.click(); await W(400); await clickCuts(); } } continue; }
  if(r<0.62){ go('story'); await W(200); await clickCuts(); const g=q('.panel [data-act="story-go"], .panel [data-act="accept-story"]'); if(g){ g.click(); await W(400); await clickCuts(); continue; }
    const bk=q('[data-act="book-check"]'); if(bk){ bk.click(); await W(300); await clickCuts(); continue; }
    const pa=[...document.querySelectorAll('main button')].find(b=>/Play chapter|checkride|Travel to/i.test(b.textContent)); if(pa){ pa.click(); await W(350); await clickCuts(); const bk2=q('[data-act="book-check"]'); if(bk2&&!S.st.active){ bk2.click(); await W(300); await clickCuts(); } continue; }
    if(crime(st).heat>=80){ crime(st).heat=55; save(); } continue; }
  if(r<0.70){ const sl=[...document.querySelectorAll('button')].find(b=>/Sleep until/.test(b.textContent)); if(sl){ sl.click(); await W(400); await clickCuts(); } continue; }
  if(r<0.78){ try{ openPhone('msgs'); await W(400); const th=[...document.querySelectorAll('.tw-sheet [data-act], .tw-sheet button')].filter(x=>!/close/i.test(x.textContent)); for(let i=0;i<3&&th.length;i++){ th[Math.floor(R()*th.length)].click(); await W(250); } await W(200); }catch(_){} document.querySelectorAll('.tw-sheet-bg').forEach(e=>e.remove()); continue; }
  if(r<0.80 && st.cash>200000 && !st.company){ go('company'); await W(250); const bt=[...document.querySelectorAll('main button')].find(b=>/Start|Found|certificate/i.test(b.textContent)&&!b.disabled); if(bt){ bt.click(); await W(400); await clickCuts(); } continue; }
  await visit(); await visit(); }
 return {L, day:S.st.day, flights:S.st.flights, ch:mainChapters().filter(m=>S.st.story.done[m.id]).length, ending:crime(S.st).ending}; },[SEED,STEPS]);
await p.waitForTimeout(800); fs.writeFileSync('/tmp/col/k-'+SEED+'.json', JSON.stringify(await p.evaluate(()=>window.__C))); console.log(JSON.stringify(out), errs.slice(0,5)); await b.close(); })();
