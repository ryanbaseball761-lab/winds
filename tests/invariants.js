// Story-state invariants: for every point in the main story and every major choice combination, checks that nothing shows up
// before it should, nobody who is gone talks or appears, and no generated text is broken.  Usage: node tests/invariants.js
const fs=require('fs'), path=require('path'); const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'); const FIX=fs.readFileSync(path.join(__dirname,'fixture-save.json'),'utf8');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+ROOT+'/index.html'); await p.evaluate(s=>{ localStorage.clear(); localStorage.setItem('tradewinds.career.v1',s); },FIX); await p.reload(); await p.waitForTimeout(1300);
  const out=await p.evaluate(()=>{ document.querySelectorAll('.cut,.title-screen').forEach(e=>e.remove()); S._title=false;
    const fails=[]; const F=(k,msg)=>{ if(fails.length<200) fails.push(k+': '+msg); };
    const AP_ISL_PAREN=Object.values(AP).map(a=>a.isl).filter(n=>n&&/\(/.test(n)); const MC=mainChapters(); const base=JSON.parse(JSON.stringify(S.st));
    const COMBOS=[{}, {dezJail:1,ticoHidden:1}, {dezFree:1,mari:1,informant:1,ledgers:1}, {dezJail:1,mariBooks:1,warned:1,war:1,medinaBurned:1}, {dezFree:1,boy:1,defied:1,medinaAlly:1,tipped:1}];
    const BAD=/undefined|NaN|\[object|\$\{|\bnull\b/;
    const texts=j=>[j.title,j.blurb,j.client,...(j.paras||[]).filter(x=>typeof x==='string'),...(j.brief||[])].filter(x=>typeof x==='string').join(' ');
    for(let K=0; K<=MC.length; K++) for(const flags of COMBOS) for(const comm of [false,true]){
      const st=JSON.parse(JSON.stringify(base)); S.st=st; st.story.done={}; st.specialDone={}; st.active=null;
      MC.slice(0,K).forEach(m=>st.story.done[m.id]=1); const c=crime(st); c.on=K>=4; c.flags=Object.assign({},K>=12?flags:{}); c.ending=null; c.heat=30; c.power=40;
      st.ratings={PPL:1}; if(comm) Object.assign(st.ratings,{COMM:1,IR:1,ME:1,TURB:1,JET:1,ATP:1,SEA:1,Q_SBH:1,Q_SABA:1}); st.minutes=comm?6000:600;
      const tag='K'+K+(comm?'c':'')+' '+JSON.stringify(c.flags);
      const gone=w=>castGone(st,w) || (w==='dez' && st.story.done.CR11 && !st.story.done.CR12);
      // 1. story order: only the next main chapter can be playable
      const av=storyAvailable(st).filter(m=>CRIME_IDS.has(m.id)&&m.id!=='SX1'); if(av.length>1) F(tag,'several main chapters open: '+av.map(m=>m.id)); if(av[0] && MC.indexOf(av[0])!==K) F(tag,'chapter out of order: '+av[0].id);
      // 2. generated jobs, several airports and times
      for(const loc of ['TNCM','TJSJ','MKJS','TAPA','KMIA','EGKK','TFFR']){ if(!AP[loc]) continue; st.loc=loc; for(const clock of [420,780,1260]){ st.clock=clock; let L=[]; try{ L=genJobs(st)||[]; }catch(e){ F(tag,'genJobs threw at '+loc+': '+e.message); continue; }
        { const seenJ={}; for(const j of L){ if(j.kind==='story'||j.special) continue; const k=j.title+'|'+j.to; if(seenJ[k]) F(tag,'the same job twice on one board: '+j.title); seenJ[k]=1; } }
        for(const j of L){ const t=texts(j); if(BAD.test(t)) F(tag,'broken job text '+j.arch+': '+t.slice(0,120));
          if(j.network && !c.on) F(tag,'network run before Castillo');
          if(j.special && !specialOk(st, SPECIALS.find(m=>m.id===j.special))) F(tag,'special out of order or with a gone character: '+j.special);
          if(['sunset','proposal'].includes(j.arch) && AP[j.from] && AP[j.from].r==='LONG') F(tag,'scenic tour at '+j.from);
          for(const [fk,fv] of Object.entries(j)){ for(const x of (Array.isArray(fv)?fv:[fv])){ if(typeof x!=='string') continue; const m=x.match(/\b(over|of|in|on) (?:[A-Z][a-z]+ ){0,2}\((?!TJ|TU|TN|TF|TA|TB|TK|TQ|TV|TT|MK|MD|MY|MB|MM|MW|MZ|MR|TG|K[A-Z]{3}\))[^)]*\)/); if(m && AP_ISL_PAREN.some(n=>x.includes(n))) F(tag,'database place name in '+j.arch+'.'+fk+': '+m[0]); } } } } }
      // 3. phone texts that could arrive now
      for(const m of PHONE_POOL){ let e=false; try{ e=phoneEligible(m); }catch(_){} if(e && m.from && gone(m.from)) F(tag,'text from someone who is gone: '+m.id+' ('+m.from+')'); }
      // 4. daily messages
      for(let i=0;i<6;i++){ try{ newDayBrief(st); }catch(e){ F(tag,'newDayBrief threw: '+e.message); break; } for(const m of (st.brief&&st.brief.msgs)||[]){ if(gone(m.from)) F(tag,'daily message from someone who is gone: '+m.from); if(BAD.test(m.text)) F(tag,'broken daily message'); if(['celeste','rosa','calloway','amara'].includes(m.from) && !(st.specialDone||{})[{celeste:'SB1',rosa:'RS1',calloway:'CL1',amara:'HW2'}[m.from]] && !st.story.done[{celeste:'SB1',rosa:'RS1',calloway:'CL1',amara:'HW2'}[m.from]]) F(tag,'daily message from someone you never met: '+m.from); } }
      // 5. laundering options
      if(c.on) for(const o of launderOpts(st)){ if(o.id==='dez' && gone('dez')) F(tag,'Dez launders money while gone'); if(o.id==='trust' && st.story.done.CR14) F(tag,'Hartwell trust after he got out'); }
      // 6. coach on the radio is someone who is around
      try{ const nx=MC[K]; if(nx){ const k=coachFor({kind:'story',story:nx.id,chars:nx.chars||[]}); if(gone(k)) F(tag,'coach is gone: '+k); } }catch(e){ F(tag,'coachFor threw: '+e.message); }
      // 6b. the next chapters' scenes don't have someone who's gone walking around (mentions that they're gone are fine)
      for(const m of [MC[K], ...STORY.filter(x=>/^VJ/.test(x.id))]){ if(!m) continue; const P=(PRO[m.id]||[]).map(x=>Array.isArray(x)?x:[null,null,String(x)]); const B=(m.brief||[]);
        for(const [who,name] of [['dez','Dez'],['mari','Mari'],['tico','Tico']]){ if(!gone(who)) continue;
          if(P.some(x=>x[1]===who)) F(tag,m.id+': '+name+' speaks in the scene while gone');
          const txt=[...B, ...P.map(x=>x[2]||'')].join(' '); const rx=new RegExp('\\b'+name+'\\b[^.]{0,60}\\b(says|grins|winks|hands|is waiting|walks|calls|texts|laughs)'); if(rx.test(txt)) F(tag,m.id+': '+name+' acts in the text while gone: '+txt.match(new RegExp('.{0,40}'+name+'[^.]{0,70}'))[0]); } }
      // 7. pages draw
      for(const v of ['story','board','money','pilot','hangar']){ try{ S.view=v; render(); const tx=document.querySelector('main').innerText; if(/undefined|NaN|\[object/.test(tx)) F(tag,'broken text on '+v+': '+tx.match(/.{0,40}(undefined|NaN|\[object).{0,30}/)[0]); }catch(e){ F(tag,v+' page threw: '+e.message); } }
    }
    // 9. the license ladder follows real-world rules
    { const after=r=>((RATINGS[r]||{}).req||{}).after||[]; const chain=(r,acc=new Set())=>{ for(const x of after(r)){ if(!acc.has(x)){ acc.add(x); chain(x,acc); } } return acc; };
      const nw=newState('T','T'); if(!nw.ratings.PPL || !nw.ratings.COMM) F('ratings','a new career must start with private and commercial licenses');
      for(const [r,need] of [['IR',['PPL']],['ME',['PPL']],['JET',['IR']],['ATP',['COMM','IR','ME']]]) for(const n of need) if(!chain(r).has(n)) F('ratings',RATINGS[r].n+' must require '+RATINGS[n].n);
      for(const m of MC){ for(const r of ((m.req||{}).ratings||[])){ if(!RATINGS[r]) F('ratings',m.id+' needs unknown rating '+r); } }
      if(typeof LADDER!=='undefined') LADDER.forEach(([r],i)=>{ for(const x of chain(r)) { const j=LADDER.findIndex(y=>y[0]===x); if(j>i) F('ratings','ladder shows '+r+' before its prerequisite '+x); } }); }
    // 10. achievements: unique names, and none that need a chapter that isn't in the game
    { const seenN={}; for(const a of ACH){ if(seenN[a.n]) F('ach','two achievements named '+a.n); seenN[a.n]=1; const src=String(a.t||''); (src.match(/story\.done\.([A-Z0-9]+)/g)||[]).forEach(x=>{ const id=x.split('.').pop(); if(!STORY.some(m=>m.id===id)) F('ach',a.id+' needs chapter '+id+' which is not in the game'); }); } }
    // 11. after each ending: the network only keeps calling a kingpin, and nobody who can't reach you texts
    for(const end of ['walk','home','witness','ghost','kingpin']){ const st=JSON.parse(JSON.stringify(base)); S.st=st; st.story.done={}; MC.forEach(m=>st.story.done[m.id]=1); st.active=null; const c=crime(st); c.on=true; c.ending=end; c.flags={dezFree:1,mari:1}; st.ratings={PPL:1,COMM:1,IR:1,JET:1,ME:1,ATP:1};
      for(const loc of ['TNCM','TJSJ','MKJS']){ st.loc=loc; const L=genJobs(st)||[]; if(end!=='kingpin' && L.some(j=>j.network)) F('end:'+end,'network runs after the '+end+' ending'); }
      for(const m of PHONE_POOL){ let e=false; try{ e=phoneEligible(m); }catch(_){} if(e && m.from && castGone(st,m.from)) F('end:'+end,'text from '+m.from+' after the '+end+' ending'); }
      for(let i=0;i<4;i++){ newDayBrief(st); for(const m of (st.brief&&st.brief.msgs)||[]) if(castGone(st,m.from)) F('end:'+end,'daily message from '+m.from+' after the '+end+' ending'); } }
    // 8. random passengers and regular clients never share a name with the cast
    const castWords=new Set(); Object.values(CAST).forEach(c=>String(c.n||'').replace(/["“”]/g,' ').split(/\s+/).forEach(w=>{ w=w.replace(/[^A-Za-zÀ-ÿ'-]/g,''); if(w.length>2 && !/^(Dr|Mr|Mrs|Lt|Captain|Agent|The)$/.test(w)) castWords.add(w); })); ['Kelsey','Marcus','Lindqvist','Josephine','Paloma','Eddie','Bain','Lucille','Abernathy','Blackwood','Arnaud','Ruben','Priya','Calloway','Celeste','Delgado','Wilkins'].forEach(w=>castWords.add(w));
    for(const n of [...(NAMES.first||[]),...(NAMES.last||[])]) if(castWords.has(n)) F('names','random name matches a cast member: '+n);
    if(typeof REGULARS!=='undefined') for(const r of REGULARS) String(r[1]).split(/\s+/).forEach(w=>{ if(castWords.has(w)) F('names','regular client shares a cast name: '+r[1]); });
    S.st=base; return fails; });
  const uniq=[...new Set(out.map(x=>x.replace(/^K\d+c? \{[^}]*\}: /,'')))];
  if(errs.length) console.log('PAGE ERRORS', [...new Set(errs)].slice(0,10));
  if(uniq.length){ console.log('INVARIANTS FAILED ('+uniq.length+')'); uniq.slice(0,60).forEach(x=>{ const ex=out.find(y=>y.endsWith(x)); console.log(' - '+x+'   ['+ex.split(':')[0]+']'); }); process.exitCode=1; }
  else if(!errs.length) console.log('INVARIANTS OK'); else process.exitCode=1;
  await b.close(); })();
