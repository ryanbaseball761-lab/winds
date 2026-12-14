/* =====================================================================
   THE LOOK (0.94): Coral Wing's operations office at night.
   Coral and lagoon on warm dark, airport-sign lettering, typewritten paperwork, Mari's handwriting,
   a paper chart for the map and a departures board for the jobs. Loaded after the cockpit theme so it wins.
   ===================================================================== */
Object.assign(VIEW_META,{academy:['Flight Academy','Lessons that watch you fly in MSFS and tick themselves off'],profile:['Pilot profile','Hours, landings and airports'],cockpit:['Cockpit','Checklists for a second screen'],types:['Aircraft guides','Speeds, flaps and the mistakes everyone makes']});
LESSONS.forEach((l,i)=>{ l.icon=String(i+1).padStart(2,'0'); });
try{ Object.values(TRAITS).forEach(t=>{ t.i=t.n.trim()[0]; }); }catch(_){}

const HM_NOISE="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  0 0 0 .06 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`);
const HM_PAPER="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .25  0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(#p)'/></svg>`);

document.head.insertAdjacentHTML('beforeend', `<style id="hm">
:root,:root[data-noir],:root[data-theme],html.ckp{
  --bg:#13161a!important;--surface:#1b1f24!important;--surface-2:#16191d!important;--surface-3:#23282e!important;
  --ink:#efe8da!important;--muted:#a49d90!important;--dim:#8c867b!important;--line:#2d3137!important;--line-2:#3b4148!important;
  --amb:#e8765c!important;--amb-ink:#1c0c06!important;--amb-soft:rgba(232,118,92,.12)!important;
  --sea:#57b6ab!important;--sea-soft:rgba(87,182,171,.12)!important;--coral:#e8765c!important;--coral-soft:rgba(232,118,92,.12)!important;
  --sky:#9db7c9!important;--good:#6cc489!important;--warn:#e7b14c!important;--bad:#e5574a!important;--r:3px!important;
  --f-display:'TW Sign','Barlow Condensed','Arial Narrow',sans-serif!important;--f-body:'TW Text',Barlow,'Segoe UI',sans-serif!important;--f-mono:'TW Type','Courier Prime','Courier New',monospace!important;
  --f-hand:'TW Hand',Caveat,'Segoe Print',cursive;--paper:#f2ead8;--paper-ink:#2b2620;--stamp:#b3402c }
body{font-family:var(--f-body)!important;background-image:url("${HM_NOISE}")!important;background-attachment:fixed}
h1,h2,h3,.section-title h2,.b2-head h1,.res-head h1{font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.01em}
h1{letter-spacing:.005em}
.label,p.label,.tg-who,.cut-kicker,.cut-card .k,.kicker{font-family:var(--f-display)!important;font-weight:600!important;letter-spacing:.09em!important;color:var(--amb)!important;font-size:12.5px!important}
.mono,.tiny.mono,code,kbd{font-family:var(--f-mono)!important}
.btn.primary,button.primary{background:var(--amb)!important;color:var(--amb-ink)!important;border-color:var(--amb)!important;font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.04em;font-size:15px!important}
.btn{font-family:var(--f-display)!important;font-weight:600!important;letter-spacing:.03em}
.chip{font-family:var(--f-display)!important;font-weight:600!important;letter-spacing:.04em;border-radius:2px!important}
.chip.warn{color:var(--warn)!important;border-color:rgba(231,177,76,.45)!important}
.chip.sea{color:var(--sea)!important;border-color:rgba(87,182,171,.45)!important}

/* paperwork: memos, the logbook and Mari's notes are on paper */
html body main section.panel.w-week,html body main section.panel.r7-sofar,html body main section.panel.r6-fw,.w-week,.r7-sofar,.r6-fw{background:var(--paper) url("${HM_PAPER}")!important;color:var(--paper-ink)!important;border:0!important;box-shadow:0 1px 0 rgba(0,0,0,.25),0 8px 22px rgba(0,0,0,.35)!important;font-family:var(--f-mono)!important;position:relative}
.w-week{transform:rotate(-.25deg)}.r6-fw{transform:rotate(.35deg)}
.w-week *,.r7-sofar *,.r6-fw *{color:var(--paper-ink)!important;border-color:rgba(43,38,32,.18)!important}
.w-week .label,.r7-sofar .label,.r6-fw .label{font-family:var(--f-hand)!important;font-size:22px!important;letter-spacing:0!important;color:#7a2f20!important;text-transform:none!important;font-weight:600!important}
.w-week::before,.r6-fw::before{content:"";position:absolute;top:-9px;left:46%;width:84px;height:20px;background:rgba(235,225,190,.75);transform:rotate(-2deg);box-shadow:0 1px 2px rgba(0,0,0,.2)}
.r6-fw s{text-decoration-color:#b3402c;text-decoration-thickness:2px}
main .scroll-x table{font-family:var(--f-mono)}
.paras p:first-child,.jdetail .brief p:first-child{font-family:var(--f-body)}
.hand,.tg-story,.r4-fc b:first-child{font-family:var(--f-hand)}

/* departures board */
.jl-head,.jl-head *{font-family:var(--f-display)!important;letter-spacing:.12em;text-transform:uppercase;color:var(--warn)!important}
.b2-table thead th,table thead th{font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.12em!important;text-transform:uppercase;color:var(--warn)!important;font-size:12px!important}
.jrow .jr-dep,.b2-time{font-family:var(--f-display)!important;font-weight:700!important;color:var(--warn)!important;letter-spacing:.04em;font-size:17px!important}

/* the paper chart */
svg.map{background:#c9dde2!important;border-radius:2px}
svg.map text{fill:#1d2a3a!important;font-family:var(--f-display)!important;font-weight:600!important;paint-order:stroke;stroke:#e8efe9;stroke-width:3px;stroke-linejoin:round}
svg.map line,svg.map .grid,svg.map .mg{stroke:rgba(29,42,58,.2)!important}
svg.map text.ml{stroke:none}
svg.map circle{stroke:#1d2a3a!important}
.hm-land path,.hm-land circle,.hm-land ellipse{fill:#eee3c3!important;stroke:#8f7a52!important;stroke-width:1.2px!important}
.hm-name{font-family:Georgia,'Times New Roman',serif!important;font-style:italic;font-weight:400!important;fill:#5b4a2e!important;stroke:none!important;font-size:12px}

/* name form: backstories as a tidy 2 by 2 */
.setup-back{border:0!important;padding:0!important;margin:0 0 14px!important}.setup-back legend{padding:0!important;margin:0 0 8px;font-size:13px;color:var(--muted)}
.setup-back .diff{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}.setup-back .diff label{display:flex!important;align-items:center;gap:8px;padding:8px 10px!important;border:1px solid var(--line);border-radius:3px;font-size:14px;line-height:1.25;text-align:left;width:auto!important}.setup-back .diff label:has(input:checked){border-color:var(--amb);background:var(--amb-soft)}

/* medals and manifest initials instead of emoji */
.medal{display:inline-grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;font-family:var(--f-display);font-weight:700;color:#1c140a}.medal.g{background:#d9b44a}.medal.s{background:#c3c7cc}.medal.b{background:#c58a55}
.mf-ic{font-family:var(--f-display);font-weight:700;color:var(--amb)}
.ac-ic{font-family:var(--f-display)!important;font-weight:700!important;color:var(--amb)!important;font-size:22px!important}
.r6-tro li span{font-family:var(--f-display);font-weight:700;color:var(--amb);width:1.5em;text-align:center}

/* cutscene cards: a hand note over the dark scene */
.cut-title > p:first-child{font-family:var(--f-hand)!important;font-size:30px!important;letter-spacing:0!important;text-transform:none!important;color:#f0b49f!important;font-weight:600!important;margin-bottom:2px!important}
.cut-title h1{font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.01em!important;text-transform:uppercase}
.cut-sub,.cut-sub p{font-family:var(--f-body)!important}
.cut-place{font-family:var(--f-hand)!important;font-size:24px!important;letter-spacing:0!important;text-transform:none!important;color:#f0b49f!important;font-weight:600!important}
.cut-who b,.cut-who strong{font-family:var(--f-display)!important;font-size:20px!important;letter-spacing:.02em}.cut-role{font-family:var(--f-body)!important}
.cut .cut-line,.cut .cut-say,.cut-stage blockquote{font-family:var(--f-body)!important}
.cut-card .k,.cut .cut-kicker{font-family:var(--f-hand)!important;font-size:26px!important;letter-spacing:0!important;text-transform:none!important;color:#f0b49f!important}
.cut-card h1,.cut-card h2,.cut h1{font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.005em}
</style>`);

/* the islands, drawn on the chart: each one is a wobbly blob around its airports */
AFTER_RENDER.push(function chartLand(){ if(S.view!=='map') return; const svg=document.querySelector('svg.map'); if(!svg || svg.querySelector('.hm-land')) return; const v=(typeof MAPV!=='undefined')&&MAPV[S.mapZoom||'east']; if(!v) return; const vb=svg.viewBox.baseVal; const W=vb.width,H=vb.height;
  const X=lon=>(lon-v.lon[0])/(v.lon[1]-v.lon[0])*W, Y=lat=>H-(lat-v.lat[0])/(v.lat[1]-v.lat[0])*H; const pxPerNm=W/((v.lon[1]-v.lon[0])*60*Math.cos(((v.lat[0]+v.lat[1])/2)*Math.PI/180));
  const by={}; Object.keys(AP).forEach(k=>{ const a=AP[k]; if(a.lon<v.lon[0]-1||a.lon>v.lon[1]+1||a.lat<v.lat[0]-1||a.lat>v.lat[1]+1) return; const raw=(a.isl||islOf(k)||'').replace(/\s*\(.*\)/,''); const i=(raw.includes(',')?raw.split(',').pop():raw).trim().replace(/^St\.? /,'St. '); (by[i]=by[i]||[]).push(a); });
  let g=`<defs><filter id="hm-coast" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs><rect class="hm-sea" x="0" y="0" width="${W}" height="${H}" fill="#c9dde2"/><g class="hm-land" filter="url(#hm-coast)">`, names='';
  for(const i in by){ const L=by[i]; const big=L.length>2||/Jamaica|Puerto|Hispaniola|Cuba|Trinidad|Guadeloupe|Martinique|Bahamas|Dominican|Haiti/i.test(i); const r=Math.max(5, Math.min(60,(big?14:5)*pxPerNm));
    L.forEach((a,j)=>{ const h=hashStr(i+j); g+=`<ellipse cx="${X(a.lon).toFixed(1)}" cy="${Y(a.lat).toFixed(1)}" rx="${(r*(0.9+(h%30)/60)).toFixed(1)}" ry="${(r*(0.6+(h%20)/50)).toFixed(1)}" transform="rotate(${h%60-30} ${X(a.lon).toFixed(1)} ${Y(a.lat).toFixed(1)})"/>`; });
    if(L.length && r>6){ const cx=L.reduce((s,a)=>s+X(a.lon),0)/L.length, cy=L.reduce((s,a)=>s+Y(a.lat),0)/L.length; names+=`<text class="hm-name" x="${cx.toFixed(1)}" y="${(cy+r+12).toFixed(1)}" text-anchor="middle">${esc(i.replace(/\s*\(.*\)/,''))}</text>`; } }
  g+=`</g><g class="hm-names" aria-hidden="true">${names}</g>`; const first=svg.querySelector('g,line,circle,path'); const wrap=document.createElementNS('http://www.w3.org/2000/svg','g'); wrap.innerHTML=g; svg.insertBefore(wrap, svg.firstChild); });
/* 0.96: headings and the nav in the sign lettering everywhere, the memo label in Mari's hand, small fixes */
document.head.insertAdjacentHTML('beforeend', `<style id="hm2">
html body main h1,html body main h2,html body main h3,html body .tw-sheet h2,html body .tw-sheet h3,.sh-title,.ac-hero h1{font-family:var(--f-display)!important;font-weight:700!important;letter-spacing:.005em!important}
html body main h1{font-size:clamp(34px,4.2vw,54px)}
header nav a,header nav button,.nav5 a,.nav5 button,[data-nav],.topnav a,.topnav button,.subtabs button,.subtabs a{font-family:var(--f-display)!important;letter-spacing:.07em!important;font-weight:600!important}
.w-week .label,.w-week p:first-child,.w-week > p.small,.w-week > div > p:first-child{font-family:var(--f-hand)!important;font-size:22px!important;letter-spacing:0!important;text-transform:none!important;color:#7a2f20!important}
main select[data-act="log-kind"],main select[data-act="log-ac"]{width:auto!important;min-width:200px;flex:0 0 auto}
.tg header h3{font-size:34px!important;margin:4px 0 8px!important}
.ac-hero h1{font-size:44px!important}
</style>`);
/* testing shortcut and dev mode: Ctrl+Shift+D on the Settings page turns developer mode on or off */
document.addEventListener('keydown', e=>{ if(!(e.ctrlKey&&e.shiftKey&&(e.key==='D'||e.key==='d'))) return; const on=localStorage.getItem('tw.dev')==='1'; if(on) localStorage.removeItem('tw.dev'); else localStorage.setItem('tw.dev','1'); toast(on?'Developer mode off.':'Developer mode on: testing options are in Settings.'); render(); });
/* title screen: a note in Mari's hand above the logo, and shade behind the menu */
document.head.insertAdjacentHTML('beforeend', `<style id="hm3">
.title-screen .ts-logo{position:relative}
.title-screen .ts-logo::before{content:"Sint Maarten, about 1 a.m.";position:absolute;left:4px;top:-34px;font-family:var(--f-hand);font-size:26px;color:#f0b49f;transform:rotate(-2deg);white-space:nowrap}
.title-screen .ts-shade{background:linear-gradient(90deg,rgba(12,14,18,.82) 0%,rgba(12,14,18,.55) 38%,rgba(12,14,18,0) 70%)!important}
.title-screen .ts-menu button b{font-family:var(--f-display)!important;font-size:24px!important;letter-spacing:.03em}
</style>`);

/* =====================================================================
   CLEAN PASS (0.99.4): less chrome, more air.
   No box borders (space and a slightly lighter surface separate things), quieter labels (colour only where
   it means something), one header row, simpler tables and tags, and a comfortable reading width.
   ===================================================================== */
document.head.insertAdjacentHTML('beforeend', `<style id="clean">
/* header: one row, no cell dividers, the second strip goes (Story already shows what's next) */
html body .topbar .cb-sub{display:none!important}
html body .topbar .cb-row > *,html body .topbar .cb-ro,html body .topbar [class*="cb-"]{border-left:0!important;border-right:0!important}
html body .topbar{border-bottom:1px solid rgba(255,255,255,.05)!important;background:rgba(19,22,26,.96)!important}
html body .topbar .cb-ro small,html body .topbar small{font-family:var(--f-display)!important;letter-spacing:.06em!important;font-size:10.5px!important;color:#8c867b!important}

/* panels: no outlines, soft surface, generous padding, even gaps */
html body main section.panel,html body main .panel,html body main details.panel,html body main .op-panel,html body main .tile,html body main .pf-tile{border:0!important;box-shadow:none!important;background:#1a1d21!important;border-radius:6px!important}
html body main section.panel,html body main .panel{padding:24px 26px!important}
html body main.stack > * + *,html body main .stack > * + *{margin-top:18px}
html body main .section-title{border:0!important;margin-bottom:10px!important}


/* labels: quiet by default; coral is kept for the story, the memo and real warnings */
html body main .label,html body main p.label{color:#9a9488!important;font-size:11.5px!important;letter-spacing:.1em!important}
html body main .story-card .label,html body main .w-week .label{color:inherit!important}

/* tables: plain headers, faint rules */
html body main table thead th,html body main .jl-head,html body main .jl-head *{color:#8c867b!important;font-size:11px!important;letter-spacing:.1em!important;border-bottom:1px solid rgba(255,255,255,.06)!important;background:transparent!important}
html body main table td{border-color:rgba(255,255,255,.05)!important}
html body main .jrow{border-color:rgba(255,255,255,.05)!important}

/* tags: no outline, tinted fill, smaller */
html body main .chip{border:0!important;background:rgba(255,255,255,.06)!important;color:#c9c2b4!important;font-size:11.5px!important;padding:3px 8px!important}
html body main .chip.warn{background:rgba(231,177,76,.12)!important;color:#e7b14c!important}
html body main .chip.sea{background:rgba(87,182,171,.12)!important;color:#7fd0c4!important}

/* buttons: secondary ones lose their box until hovered; the main action keeps the coral */
html body main .btn:not(.primary),html body main button.btn.ghost{border-color:rgba(255,255,255,.12)!important;background:transparent!important}
html body main .btn:not(.primary):hover{background:rgba(255,255,255,.05)!important}

/* reading width */
html body main.wrap,html body main.stack{max-width:1180px;margin-left:auto;margin-right:auto}
html body main p{max-width:76ch}

/* sub-tabs: underline only */
html body .subtabs,html body .calm-tabs{border:0!important}
html body .calm-tabs button{border:0!important;background:transparent!important;border-radius:0!important;padding:8px 2px!important;margin-right:18px;border-bottom:2px solid transparent!important}
html body .calm-tabs button.on{border-bottom-color:var(--amb)!important;color:var(--ink)!important}
</style>`);
document.head.insertAdjacentHTML('beforeend', `<style id="clean2">
html:root body main section.panel,html:root body main .panel,html:root body main .op-panel,html:root body main details.calm-more,html:root body main .ac-hero,html:root body main .ac-card,html:root body main .cup-hero,html:root body main .cup-card,html:root body main .jlist,html:root body main .ro-strip,html:root body main .fc-row,html:root body main .b2-story,html:root body main .ach,html:root body main .rec,html:root body main .rung,html:root body main .mk-t{border-color:transparent!important;box-shadow:none!important}
html:root body main .ac-card,html:root body main .cup-card,html:root body main .ach,html:root body main .rec{background:#1a1d21!important;border-radius:6px!important}
html:root body main .jlist{background:transparent!important}
html:root body main .jrow{border-left:0!important;border-right:0!important;border-top:0!important;border-bottom:1px solid rgba(255,255,255,.05)!important;background:transparent!important}
html:root body main .jrow:hover{background:rgba(255,255,255,.025)!important}
html:root body main .b2-story{border-left:3px solid var(--amb)!important}
html:root body main .if-head,html:root body main .fhud{border-color:transparent!important;border-top:2px solid var(--amb)!important}
html:root body main .hud-c{border:0!important;background:rgba(255,255,255,.035)!important;border-radius:6px!important}
html:root body main .su-grid{border-color:rgba(255,255,255,.06)!important}
html:root body kbd{background:rgba(255,255,255,.08)!important;color:var(--ink)!important;border:1px solid rgba(255,255,255,.18)!important}
</style>`);
/* while a sheet is open, the page behind it is inert (keyboard and screen readers stay in the sheet) */
(function(){ const sync=()=>{ const open=!!document.querySelector('.tw-sheet-bg'); document.querySelectorAll('body > main, body .topbar, body > div > main').forEach(e=>{ if(open){e.setAttribute('inert','');e.setAttribute('aria-hidden','true');} else {e.removeAttribute('inert');e.removeAttribute('aria-hidden');} }); };
  try{ new MutationObserver(()=>sync()).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  AFTER_RENDER.push(sync); })();
/* lesson numbers: quiet, except the one you're on */
document.head.insertAdjacentHTML('beforeend', `<style id="clean3">
html:root body main .ac-card .ac-ic{border:0!important;background:rgba(255,255,255,.05)!important;color:#8c867b!important}
html:root body main .ac-card:has(.btn.primary) .ac-ic{background:var(--amb)!important;color:#13161a!important}
html:root body main .ac-card.done .ac-ic,html:root body main .ac-card:has(.ac-done) .ac-ic{color:#7fd0c4!important}
html:root body main .fc-ac{border-color:transparent!important;background:rgba(255,255,255,.035)!important;border-radius:6px!important}
</style>`);
/* run the locked-chapter labels last, after the story stage has rebuilt its buttons */
AFTER_RENDER.push(function lockedLast(){ try{ const f=AFTER_RENDER.find(x=>x.name==='lockedChapter'); if(f) f(); }catch(_){} });
/* less template, more object: the profile is a pilot licence, the grade is a rubber stamp, the totals are typed */
document.head.insertAdjacentHTML('beforeend', `<style id="handmade4">
html:root body main .pf-hero{background:#e9e1cf!important;background-image:repeating-linear-gradient(0deg,rgba(60,50,30,.05) 0 1px,transparent 1px 28px)!important;color:#1d1b17!important;border:0!important;border-radius:3px!important;box-shadow:0 1px 0 rgba(0,0,0,.4),0 10px 30px rgba(0,0,0,.35)!important;position:relative;padding:26px 28px 22px!important}
html:root body main .pf-hero:before{content:"PILOT LICENSE · EASTERN CARIBBEAN CIVIL AVIATION";position:absolute;top:10px;left:28px;font:600 10px/1 'TW Type',monospace;letter-spacing:.14em;color:#7a6d55}
html:root body main .pf-hero h1{color:#1d1b17!important;font-family:'TW Type',monospace!important;text-transform:none!important;letter-spacing:0!important;font-size:30px!important;margin-top:8px!important}
html:root body main .pf-hero p{color:#4a4233!important}
html:root body main .pf-hero .label{color:#8a3a26!important;opacity:1!important;font-family:'TW Type',monospace!important}
html:root body main .pf-hero .pav.big{background:transparent!important;color:#8a3a26!important;border:2px solid #8a3a26!important;border-radius:2px!important;transform:rotate(-4deg);font-family:'TW Sign'!important;box-shadow:none!important}
html:root body main .pf-hero .btn{background:transparent!important;color:#1d1b17!important;border-color:rgba(29,27,23,.35)!important}
html:root body main .pf-tiles{display:flex!important;flex-wrap:wrap;gap:0!important;background:transparent!important;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);padding:10px 0}
html:root body main .pf-tile{background:transparent!important;border:0!important;border-right:1px solid rgba(255,255,255,.08)!important;border-radius:0!important;padding:4px 22px!important;box-shadow:none!important}
html:root body main .pf-tile:last-child{border-right:0!important}
html:root body main .pf-tile span{font-family:'TW Type',monospace!important;text-transform:lowercase!important;letter-spacing:0!important;font-size:12px!important;color:#9a9488!important}
html:root body main .pf-tile b{font-size:22px!important}
html:root body main .ring svg{display:none!important}
html:root body main .ring{width:92px!important;height:92px!important;border:3px solid currentColor!important;border-radius:50%!important;position:relative!important;outline:1px solid currentColor;outline-offset:-9px;transform:rotate(-9deg);display:flex!important;align-items:center;justify-content:center;opacity:.92}
html:root body main .ring.gA{color:#7fd0c4}html:root body main .ring.gB{color:#e7b14c}html:root body main .ring.gC{color:#d9a066}html:root body main .ring.gD,html:root body main .ring.gF{color:#e0705a}
html:root body main .ring .grade{color:currentColor!important;font-family:"TW Sign",sans-serif!important;font-size:46px!important;position:static!important;display:block!important;opacity:1!important;transform:none!important;line-height:1!important;inset:auto!important}
html:root body main td .chip.sea{background:transparent!important;color:#7fd0c4!important;border:0!important;padding:0!important;font-size:11px!important;opacity:.8}
</style>`);
/* the header never runs off the screen: on narrow windows or with large text, the least important readouts step aside */
(function(){ const fit=()=>{ const t=document.querySelector('.topbar'); if(!t) return; const row=t.querySelector('.cb-row')||t; t.classList.remove('tb1','tb2','tb3','tb4','tb5','tb6','tb7');
  for(const k of ['tb1','tb2','tb3','tb4','tb5','tb6','tb7']){ if(row.scrollWidth<=row.clientWidth+1 && t.scrollWidth<=t.clientWidth+1 && t.getBoundingClientRect().right<=innerWidth+1) break; /* only the header's own fit: a wide table below must not hide the header's readouts */ t.classList.add(k); } };
  AFTER_RENDER.push(fit); addEventListener('resize', ()=>{ clearTimeout(fit._t); fit._t=setTimeout(fit,80); }); })();
document.head.insertAdjacentHTML('beforeend', `<style id="tbfit">
.topbar.tb1 .cb-hud > .cb-ro:first-child{display:none!important}
.topbar.tb2 .cb-hud .cb-sim{display:none!important}
.topbar.tb3 .cb-tabs a,.topbar.tb3 .cb-tabs button{padding-left:7px!important;padding-right:7px!important;letter-spacing:.04em!important}
.topbar.tb4 .cb-hud .dirty-chip small,.topbar.tb4 .cb-hud .cb-ro small{display:none!important}
.topbar.tb5 .cb-hud .cb-time{display:none!important}
.topbar.tb6 .cb-brand{display:none!important}
.topbar.tb7 .cb-hud{flex:1 1 auto!important;min-width:0!important;overflow:hidden;justify-content:flex-end}.topbar.tb7 .cb-hud .cb-ro{padding:0 5px!important}
.sh-stats>div{min-width:0;flex:1 1 140px!important;overflow-wrap:anywhere} .b2-story>*{min-width:0;max-width:100%} .b2-story figure,.b2-story blockquote{overflow-wrap:anywhere} .lic-card{max-width:calc(100% - 32px)} .lic-front{max-width:100%;box-sizing:border-box}
@media (max-width:420px){ .topbar .cb-hud .cb-time,.topbar .cb-brand{display:none!important} .topbar .cb-hud{flex:1 1 auto!important;min-width:0!important;overflow:hidden;justify-content:flex-end} }
@media (max-width:560px){ html.tw-zoom .topbar .cb-hud .cb-time,html.bigtext .topbar .cb-hud .cb-time,html.tw-zoom .topbar .cb-brand,html.bigtext .topbar .cb-brand{display:none!important} html.tw-zoom .topbar .cb-hud,html.bigtext .topbar .cb-hud{flex:1 1 auto!important;min-width:0!important;overflow:hidden;justify-content:flex-end} }
 .hud-c{min-width:0;overflow-wrap:anywhere}
@media (max-width:560px){ .jgrid>*,.grid-2>*,.ladder>*,.rung>*,.su-grid>*,.big-grid>*{min-width:0} .jgrid .jcard,.rung,.su-tile{overflow-wrap:anywhere} main select{max-width:100%} html.ckp .su-grid{grid-template-columns:minmax(0,1fr)!important} .b2-tabs{overflow-x:auto;scrollbar-width:none;max-width:100%}.b2-tabs::-webkit-scrollbar{display:none}.b2-tabs button{flex:none} .bigmode{overflow:hidden} .rung .chip{white-space:normal} .sh-stats>div{min-width:0;flex:1 1 40%!important;overflow-wrap:anywhere} .set-grid>*,.ac-grid>*,.cup-grid>*{min-width:0} }
</style>`);
/* "click again to confirm" buttons survive a re-render: the armed state lives in S, not on the button */
(function(){ const SEL='[data-act="ng-start"],[data-act="slot-del"],[data-act="bk-restore"],[data-act="lic-off"],[data-act="hold-end"],[data-act="w-sell"],[data-ts="new"]';
  const keyOf=b=>[b.dataset.act||('ts:'+b.dataset.ts), b.dataset.id||'', b.dataset.i||'', b.dataset.k||'', b.dataset.v||''].join('|');
  document.addEventListener('click', e=>{ const b=e.target.closest&&e.target.closest(SEL); if(!b) return; const A=S._arm; if(!b.dataset.ok && A && A.key===keyOf(b) && Date.now()-A.t<8000) b.dataset.ok=1;
    setTimeout(()=>{ if(b.isConnected && b.dataset.ok){ S._arm={key:keyOf(b), t:Date.now(), html:b.innerHTML}; } else S._arm=null; },0); }, true);
  AFTER_RENDER.push(function rearm(){ const A=S._arm; if(!A || Date.now()-A.t>=8000) return; document.querySelectorAll(SEL).forEach(b=>{ if(keyOf(b)===A.key && !b.dataset.ok){ b.dataset.ok=1; b.innerHTML=A.html; } }); }); })();
/* background updates (timers, art loading, the sim, the server) never yank the page back to the top: only something
   the player just did can change the scroll position */
(function(){ let lastInput=0; ['pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>{ lastInput=Date.now(); },true));
  const base=render; render=function(){ if(Date.now()-lastInput>700) S.keepScroll=true; return base.apply(this,arguments); }; })();
/* phones: a job title wraps instead of hiding its "Bonus" / "Urgent" tag off the edge */
document.head.insertAdjacentHTML('beforeend', `<style id="jrt-wrap">@media (max-width:600px){ main .jr-t{white-space:normal!important;overflow:visible!important} }</style>`);
/* a redraw while the debrief is open (a phone message, a sim tick) keeps what the player already filled in */
(function(){ const base=render; render=function(){ const fm=document.getElementById('debrief'); let saved=null;
  if(fm){ saved=[...fm.elements].filter(e=>e.name||e.id).map(e=>({k:e.id?'#'+e.id:`[name="${e.name}"]`+(e.type==='radio'||e.type==='checkbox'?`[value="${e.value}"]`:''), radio:e.type==='radio'||e.type==='checkbox', v:e.value, c:e.checked})); saved.ds=Object.assign({}, fm.dataset); }
  const r=base.apply(this, arguments);
  if(saved){ const f2=document.getElementById('debrief'); if(f2 && f2!==fm){ for(const x of saved){ let e=null; try{ e=f2.querySelector(x.k); }catch(_){} if(!e) continue; if(x.radio) e.checked=x.c; else if(e.type!=='file') e.value=x.v; } Object.assign(f2.dataset, saved.ds); } }
  return r; }; })();
/* the same for every field on a page (bank amount, bring-your-own aircraft, Butter Cup friend code): a background redraw
   keeps what's typed and where the cursor is. Not right after a click or Enter, when the player meant to submit. */
(function(){ let lastAct=0; addEventListener('pointerdown',()=>{ lastAct=Date.now(); },true); addEventListener('keydown',e=>{ if(e.key==='Enter') lastAct=Date.now(); },true);
  const base=render; render=function(){ const m=document.querySelector('main'); let saved=null, foc=null;
    if(m && Date.now()-lastAct>700){ saved=[...m.querySelectorAll('input[id],select[id],textarea[id]')].filter(e=>!e.closest('#debrief') && (e.type==='checkbox'||e.type==='radio' ? e.checked!==e.defaultChecked : e.tagName==='SELECT' ? [...e.options].some(o=>o.selected!==o.defaultSelected) : e.value!==e.defaultValue)).map(e=>({id:e.id, v:e.value, c:e.checked}));
      const a=document.activeElement; if(a && a.id && m.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) foc={id:a.id, s:a.selectionStart, e:a.selectionEnd}; }
    const r=base.apply(this, arguments);
    if(saved && saved.length){ for(const x of saved){ const e=document.getElementById(x.id); if(!e) continue; if(e.type==='checkbox'||e.type==='radio') e.checked=x.c; else e.value=x.v; } }
    if(foc){ const e=document.getElementById(foc.id); if(e && document.activeElement!==e){ try{ e.focus({preventScroll:true}); if(foc.s!=null) e.setSelectionRange(foc.s, foc.e); }catch(_){} } }
    return r; }; })();
