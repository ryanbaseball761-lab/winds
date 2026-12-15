/* The release gate: a pass/fail answer to "is this build ready?", not an open-ended bug hunt.
   It plays the whole story start to finish once per choice pattern (tests/transcript.js, clicks only), and fails on
   BLOCKERS and MAJORS only: script errors, getting stuck, not reaching an ending, broken text (undefined/NaN), a page
   wider than the window, stacked cutscenes, duplicate story scenes or duplicate payments. It also reports which of the
   five endings were reached, so every ending is proven playable.
   Usage: node tests/release.js [picks=0,1,2,3,4,5,ghost]   (runs two at a time; about 5-10 minutes per playthrough) */
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os');
const root=path.join(__dirname,'..');
/* 'ghost' is a run that prefers the choices leading to the Ghost ending (a stash, then vanishing), since no fixed
   choice pattern reaches it */
const PREFER={ ghost:'stash nobody knows|vanish' };
const picks=(process.argv[2]||'0,1,2,3,4,5,ghost').split(',').map(x=>/^\d+$/.test(x)?Number(x):x);
const work=fs.mkdtempSync(path.join(os.tmpdir(),'release-'));
fs.copyFileSync(path.join(root,'index.html'), path.join(work,'index.html'));
fs.cpSync(path.join(root,'tests'), path.join(work,'tests'), {recursive:true});
const ENDINGS=['kingpin','witness','ghost','walk','home'];
function run(pick){ return new Promise(res=>{ let out=''; const named=typeof pick==='string'; const c=spawn(process.execPath, ['tests/transcript.js', String(named?0:pick)], {cwd:work, env:Object.assign({}, process.env, named?{PREFER:PREFER[pick]||''}:{})});
  c.stdout.on('data',d=>out+=d); c.stderr.on('data',d=>out+=d); c.on('close',()=>res({pick,out})); }); }
(async()=>{
  const results=[]; const q=picks.slice();
  await Promise.all([0,1].map(async()=>{ while(q.length){ const p=q.shift(); const r=await run(p); results.push(r); process.stderr.write(`playthrough ${p} done\n`); } }));
  results.sort((a,b)=>String(a.pick).localeCompare(String(b.pick)));
  const fails=[], reached=new Set(); const rows=[];
  for(const {pick,out} of results){
    let j=null; try{ j=JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}')+1).replace(/\}\s*ERRORS[\s\S]*$/,'}')); }catch(_){ try{ const s=out.indexOf('{'); const e=out.indexOf('\nERRORS'); j=JSON.parse(out.slice(s,e)); }catch(__){} }
    const errs=(out.match(/ERRORS (\[.*\])/)||[])[1]||'[]'; let E=[]; try{ E=JSON.parse(errs.replace(/'/g,'"')); }catch(_){ E=errs==='[]'?[]:[errs]; }
    if(!j){ fails.push(`pick ${pick}: the playthrough did not finish (${out.slice(-300).replace(/\s+/g,' ')})`); rows.push(`pick ${pick}: NO RESULT`); continue; }
    const end=(j.steps||[]).map(s=>/^ENDING (\w+)/.exec(s)).find(Boolean); if(end) reached.add(end[1]);
    const F=[];
    if(E.length) F.push('script errors: '+E.join(' | '));
    if(!end) F.push('no ending reached: '+(j.steps||[]).slice(-2).join(' / '));
    if((j.steps||[]).some(s=>/^stuck|no skip button/.test(s))) F.push('stuck: '+j.steps.filter(s=>/^stuck|no skip button/.test(s)).join(' / '));
    if((j.issues||[]).length) F.push('issues: '+j.issues.join(' | '));
    if(j.stacked) F.push(j.stacked+' stacked cutscenes');
    if((j.dups||[]).length) F.push('the same scene twice: '+j.dups.join(', '));
    if((j.ledgerDup||[]).length) F.push('duplicate payments: '+j.ledgerDup.join(', '));
    rows.push(`pick ${pick}: ${end?'ending '+end[1]:'NO ENDING'} · ${j.chapters} chapters · ${j.flights} flights · ${j.cuts} scenes · ${F.length?'FAIL':'pass'}`);
    F.forEach(f=>fails.push(`pick ${pick}: ${f}`));
  }
  console.log(rows.join('\n'));
  console.log('Endings reached: '+[...reached].join(', ')+(ENDINGS.filter(e=>!reached.has(e)).length?' · not reached by these picks: '+ENDINGS.filter(e=>!reached.has(e)).join(', '):''));
  if(fails.length){ console.log('\nRELEASE GATE: FAIL\n'+fails.map(f=>' - '+f).join('\n')); process.exit(1); }
  console.log('\nRELEASE GATE: PASS'); })();
