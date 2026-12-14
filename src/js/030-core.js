/* ===================== PRE-FLIGHT SIM CHECK, LOAD THE PLANE, MSFS FLIGHT PLAN (.PLN) ===================== */
function cruiseAltFor(job){ const a=AC[job.ac], d=plan(job).dist; const c=a.cls;
  if(['airliner','widebody','regional'].includes(c)) return d<150?24000:35000;
  if(c==='jet') return d<120?14000:(job.ac==='SF50'?28000:37000);
  if(c==='turbo') return d<80?8500:d<250?16500:24000;
  if(job.local) return 2500; return d<30?2500:d<90?4500:d<200?6500:8500; }
function preflightBase(job){
  const s=S.sim, live=S.simState==='live' && s && s.position; const p=plan(job); const out=[];
  out.push({k:'sim', ok:!!live, t:live?'MSFS connected':'MSFS not connected', d:live?'':'Start MSFS and load into a flight. Calm Hands will see it in a few seconds.'});
  if(!live) return out;
  const dep=AP[job.from]; const d=distNm({lat:s.position.lat,lon:s.position.lon}, dep);
  out.push({k:'pos', ok:d<3, t:d<3?`At ${job.from}`:`You're ${d<100?Math.round(d)+' nm':'far'} from ${job.from}`, d:d<3?'':`Start your MSFS flight at ${dep.n} (${job.from}).`});
  const title=s.aircraft&&s.aircraft.title||''; const L=loadedAircraft(); const acOk = L.id===job.ac || acMatches(title, job.ac) || (AC[job.ac].custom && AC[job.ac].simTitle===title);
  out.push({k:'ac', ok:acOk, t:acOk?`Right aircraft: ${AC[job.ac].n}`:`MSFS has “${title||'unknown'}” loaded`, d:acOk?'':`This job is planned for the ${AC[job.ac].n}.`});
  const gal = s.systems && s.systems.fuelGal!=null ? s.systems.fuelGal : null; const fuelOk = gal!=null && gal >= p.gal*0.95;
  out.push({k:'fuel', ok:fuelOk, t:gal==null?'Fuel unknown':`Fuel ${Number(Math.round(gal)).toLocaleString()} gal (plan ${Number(p.gal).toLocaleString()} gal)`, d:fuelOk?'':'Load the plane below, or set fuel in the MSFS fuel menu.', fix:true});
  const parked = s.motion.onGround && s.motion.gs<1; out.push({k:'park', ok:parked, t:parked?'Parked on the ground':'Moving or airborne', d:parked?'':'Run the check while parked at the gate.'});
  return out;
}
/* the pre-flight check list on the Flight page: MSFS connected, position, MSFS clock, aircraft, fuel, parked, weather */
function preflightChecks(job){ const out=preflightBase(job); const m=simMinutes(); if(m==null) return out;
  if(syncPrefs().time){ const diffMin = Math.abs((((m - job.dep) % 1440) + 1440 + 720) % 1440 - 720); const ok = diffMin <= 45;
    const t={k:'time', ok, t: ok?`MSFS time ${hhmm(m)} matches`:`MSFS time is ${hhmm(m)}, flight planned for ${hhmm(job.dep)}`, d: ok?'':`Set the MSFS time to ${hhmm(job.dep)}, or move this flight to the sim's time.`, act: ok?null:'pf-usetime', actLabel:'Use MSFS time'};
    if(!ok && window.twNative){ t.act='pf-settime'; t.actLabel=`Set MSFS to ${hhmm(job.dep)}`; t.d='Or set the time in the MSFS weather & time panel.'; }
    out.splice(2,0,t); }
  const wxOk = !!(job.wx&&job.wx.live); out.push({k:'wx', ok:wxOk, t: wxOk?'Briefing uses live MSFS weather':'Briefing weather is generated', d: wxOk?'':(atDeparture(job)?'':'It switches to your MSFS weather once you\'re at the departure airport.'), act: (!wxOk && simWx())?'pf-usewx':null, actLabel:'Use MSFS weather'});
  return out; }

function plnLLA(lat, lon, altFt){ const f=(v,pos,neg)=>{ const a=Math.abs(v), d=Math.floor(a), m=Math.floor((a-d)*60), s=((a-d)*60-m)*60; return `${v>=0?pos:neg}${d}° ${m}' ${s.toFixed(2)}"`; }; return `${f(lat,'N','S')},${f(lon,'E','W')},+${String((altFt||0).toFixed(2)).padStart(9,'0')}`; }
function buildPLN(job){
  const A=AP[job.from], B=job.local?AP[job.from]:AP[job.to]; const to=job.local?job.from:job.to; const alt=cruiseAltFor(job); const ifr = plan(job).ifr || ['jet','airliner','regional','widebody'].includes(AC[job.ac].cls);
  const x=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  return `<?xml version="1.0" encoding="UTF-8"?>
<SimBase.Document Type="AceXML" version="1,0">
    <Descr>AceXML Document</Descr>
    <FlightPlan.FlightPlan>
        <Title>${x(job.from)} to ${x(to)}</Title>
        <FPType>${ifr?'IFR':'VFR'}</FPType>
        <RouteType>Direct</RouteType>
        <CruisingAlt>${alt}</CruisingAlt>
        <DepartureID>${x(job.from)}</DepartureID>
        <DepartureLLA>${plnLLA(A.lat,A.lon,A.el)}</DepartureLLA>
        <DestinationID>${x(to)}</DestinationID>
        <DestinationLLA>${plnLLA(B.lat,B.lon,B.el)}</DestinationLLA>
        <Descr>Calm Hands: ${x(job.title)}</Descr>
        <DepartureName>${x(A.n)}</DepartureName>
        <DestinationName>${x(B.n)}</DestinationName>
        <AppVersion><AppVersionMajor>11</AppVersionMajor><AppVersionBuild>282174</AppVersionBuild></AppVersion>
        <ATCWaypoint id="${x(job.from)}"><ATCWaypointType>Airport</ATCWaypointType><WorldPosition>${plnLLA(A.lat,A.lon,A.el)}</WorldPosition><ICAO><ICAOIdent>${x(job.from)}</ICAOIdent></ICAO></ATCWaypoint>
        <ATCWaypoint id="${x(to)}"><ATCWaypointType>Airport</ATCWaypointType><WorldPosition>${plnLLA(B.lat,B.lon,B.el)}</WorldPosition><ICAO><ICAOIdent>${x(to)}</ICAOIdent></ICAO></ATCWaypoint>
    </FlightPlan.FlightPlan>
</SimBase.Document>
`; }
async function savePLN(job){
  const name=`CalmHands_${job.from}_${job.local?job.from:job.to}.pln`; const text=buildPLN(job);
  if(window.twNative && twNative.saveFile){ try{ const ok=await twNative.saveFile(name, new TextEncoder().encode(text)); if(ok) toast('Flight plan saved. In MSFS open the World Map, choose Load, and pick the file.'); }catch(_){} return; }
  try{ const dl=window.claude && await claude.use('downloads'); if(dl){ await dl.save({filename:name+'.txt', data:text}); toast('Saved as .pln.txt (the browser only allows text files). Rename it to .pln, then in MSFS: World Map → Load.'); return; } }catch(err){ if(err && err.code==='declined') return; }
  try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type:'application/xml'})); a.download=name; a.click(); }catch(_){ toast('Saving isn\'t available here.'); }
}
document.addEventListener('click', e=>{
  const b=e.target.closest('[data-act="pf-load"],[data-act="pf-pln"],[data-act="pf-recheck"]'); if(!b || !S.st || !S.st.active) return; const job=S.st.active.job;
  if(b.dataset.act==='pf-load') loadIntoSim(job); else if(b.dataset.act==='pf-pln') savePLN(job); else { simPoll(true); toast('Checking MSFS…'); }
});
