#!/usr/bin/env node
/* Trade Winds: The Market. A small game server, no dependencies (Node 18+).
   Seasons run 14 days. Every flight a player reports earns points at its airports:
   legit work builds market share, network runs build turf. Whoever leads an airport gets a perk in their game.
   AI rival companies keep the board alive when few people are playing.
   Data lives in DATA_DIR/market.json, written every 30 s and on shutdown.

   Env: PORT (8787), DATA_DIR (./data), ADMIN_KEY (optional, for /v1/admin), ORIGIN (CORS, default *) */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = +process.env.PORT || 8787, DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data'), ORIGIN = process.env.ORIGIN || '*';
const AP = require('./airports.json'), CLS = require('./aircraft.json');
const SEASON_MS = 14 * 864e5, EPOCH = Date.UTC(2026, 0, 5);
const seasonOf = t => Math.floor((t - EPOCH) / SEASON_MS), seasonEnds = s => EPOCH + (s + 1) * SEASON_MS;
const COLORS = ['#e8765c', '#57b6ab', '#e7b14c', '#9d8ac9', '#6cc489', '#d9839f', '#7fa7d9', '#c9a36b', '#5fb8d6', '#d0d060'];
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const now = () => Date.now();

/* ---------- state ---------- */
let D = { players: {}, byDevice: {}, seasons: {}, events: [], claims: {} };
function load(){ try{ D = Object.assign(D, JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'market.json'), 'utf8'))); }catch(e){} }
let dirty = false; function save(){ if(!dirty) return; dirty = false; fs.mkdirSync(DATA_DIR, { recursive:true }); const f = path.join(DATA_DIR, 'market.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(D)); fs.renameSync(f + '.tmp', f); }
function season(s){ s = s == null ? seasonOf(now()) : s; if(!D.seasons[s]) D.seasons[s] = { id:s, ap:{}, pts:{}, tender:{}, flights:0 }; return D.seasons[s]; }
function apRec(S, k){ return S.ap[k] || (S.ap[k] = { legit:{}, net:{} }); }
function leader(m){ let best = null, bv = 0; for(const id in m) if(m[id] > bv){ bv = m[id]; best = id; } return best; }
function nameOf(id){ const p = D.players[id]; return p ? p.company : id; }
function event(text, ids){ D.events.unshift({ t:now(), text, ids:ids||[] }); if(D.events.length > 300) D.events.length = 300; }

/* ---------- AI rivals ---------- */
const BOTS = [
  { id:'bot:halcon', company:'Halcón Air', color:'#d0503a', home:['TJSJ','TNCM','MDPC'], net:['TFFR','TNCE','TQPF'] },
  { id:'bot:neptune', company:'Neptune Cargo', color:'#7fa7d9', home:['TBPB','TAPA','TLPL'], net:['TVSA','TGPY'] },
  { id:'bot:islandhop', company:'Island Hopper Co.', color:'#c9a36b', home:['TFFJ','TNCS','TKPK'], net:[] },
  { id:'bot:caribe', company:'Caribe Express', color:'#9d8ac9', home:['MKJS','MWCR','MYNN'], net:['MKJP'] },
];
for(const b of BOTS) if(!D.players[b.id]) D.players[b.id] = { id:b.id, company:b.company, name:'AI', color:b.color, bot:true, created:0 };
function botTick(){ const S = season(); const h = Math.floor((now() - seasonEnds(S.id) + SEASON_MS) / 36e5);
  for(const b of BOTS){ if(!D.players[b.id]) D.players[b.id] = { id:b.id, company:b.company, name:'AI', color:b.color, bot:true, created:0 };
    const r = parseInt(sha(b.id + S.id + h).slice(0, 6), 16); const k = b.home[r % b.home.length]; if(!AP[k]) continue;
    const pts = 6 + r % 10; addLegit(S, b.id, k, pts, true);
    if(b.net.length && r % 3 === 0){ const n = b.net[(r >> 4) % b.net.length]; if(AP[n]) addNet(S, b.id, n, 1, true); } }
  dirty = true; }
function addLegit(S, id, k, pts, quiet){ const A = apRec(S, k); const before = leader(A.legit); A.legit[id] = (A.legit[id]||0) + pts; S.pts[id] = (S.pts[id]||0) + pts; const after = leader(A.legit);
  if(!quiet || !D.players[after]?.bot) if(after !== before && before) event(`${nameOf(after)} now leads charter work at ${k}, ahead of ${nameOf(before)}.`, [after, before]); }
function addNet(S, id, k, n, quiet){ const A = apRec(S, k); const before = leader(A.net); A.net[id] = (A.net[id]||0) + n; S.pts[id] = (S.pts[id]||0) + n * 25; const after = leader(A.net);
  if(after !== before && (!quiet || before && !D.players[before]?.bot)) event(before ? `${nameOf(after)} took the night runs at ${k} from ${nameOf(before)}.` : `${nameOf(after)} is running cargo through ${k} after dark.`, [after, before].filter(Boolean)); }

/* ---------- tenders: three contracts a week, the same for everyone ---------- */
const TENDER_POOL = [
  { kind:'route', a:'TFFJ', b:'TNCM', title:'St. Barth hotel shuttle', d:'Most flights between St. Barth and Sint Maarten' },
  { kind:'route', a:'TJSJ', b:'TNCM', title:'San Juan connector', d:'Most flights between San Juan and Sint Maarten' },
  { kind:'route', a:'TBPB', b:'TLPL', title:'Southern islands mail', d:'Most flights between Barbados and St. Lucia' },
  { kind:'ap', a:'TNCS', title:'Saba lifeline', d:'Most landings at Saba' },
  { kind:'ap', a:'TFFR', title:'Guadeloupe freight', d:'Most landings at Pointe-à-Pitre' },
  { kind:'ap', a:'MKJS', title:'Montego Bay charters', d:'Most landings at Montego Bay' },
  { kind:'ap', a:'TAPA', title:'Antigua race week', d:'Most landings at Antigua' },
  { kind:'grade', title:'Butter week', d:'Most A-grade landings anywhere' },
];
function weekOf(t){ return Math.floor((t - EPOCH) / (7 * 864e5)); }
function tenders(t){ const w = weekOf(t == null ? now() : t); const r = parseInt(sha('tender' + w).slice(0, 8), 16); const L = []; for(let i = 0; L.length < 3 && i < 20; i++){ const x = TENDER_POOL[(r + i * 7) % TENDER_POOL.length]; if(!L.includes(x)) L.push(x); }
  return L.map((x, i) => Object.assign({ id:`w${w}-${i}`, week:w, prize:[15000, 10000, 8000][i], ends:EPOCH + (w + 1) * 7 * 864e5 }, x)); }
function tenderHit(x, f){ if(x.kind === 'route') return (f.from === x.a && f.to === x.b) || (f.from === x.b && f.to === x.a); if(x.kind === 'ap') return f.to === x.a; if(x.kind === 'grade') return f.grade === 'A'; return false; }

/* ---------- flights: validation keeps the numbers believable ---------- */
function distNm(a, b){ const R = 3440.065, t = Math.PI/180, la1 = a[0]*t, la2 = b[0]*t, dl = (b[1]-a[1])*t, dp = la2 - la1; const h = Math.sin(dp/2)**2 + Math.cos(la1)*Math.cos(la2)*Math.sin(dl/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
const SPEED = { ga:110, stol:90, amph:90, hp:160, bush:110, turbo:170, twin:170, jet:330, regional:280, airliner:430, widebody:470 };
function checkFlight(p, f){ if(!AP[f.from] || !AP[f.to]) return 'unknown airport'; const cls = CLS[f.ac] || 'ga'; const d = f.from === f.to ? 15 : distNm(AP[f.from], AP[f.to]);
  const minBlock = Math.max(8, d / (SPEED[cls] || 150) * 60 * 0.7); if(!(f.blockMin >= minBlock)) return 'too fast for that route';
  const capPay = 600 + d * ({ airliner:90, widebody:140, regional:60, jet:45 }[cls] || 22); if(!(f.pay >= 0) || f.pay > capPay * 3) return 'pay out of range';
  const since = (now() - (p.lastFlight || 0)) / 6e4; if(since < Math.min(f.blockMin, 45) * 0.35) return 'too soon after your last flight';
  if(!['legit', 'net'].includes(f.kind)) return 'bad kind'; return null; }
function recordFlight(p, f){ const S = season(); const pts = Math.max(1, Math.round(Math.min(f.pay, 40000) / 120)) + ({ A:6, B:3 }[f.grade] || 0);
  if(f.kind === 'legit'){ addLegit(S, p.id, f.to, Math.round(pts * 0.7)); if(f.from !== f.to) addLegit(S, p.id, f.from, Math.round(pts * 0.3)); }
  else addNet(S, p.id, f.to, f.grade === 'A' ? 2 : 1);
  for(const x of tenders()){ if(tenderHit(x, f)){ const T = S.tender[x.id] || (S.tender[x.id] = {}); const before = leader(T); T[p.id] = (T[p.id]||0) + 1; const after = leader(T); if(after !== before && before) event(`${nameOf(after)} leads the ${x.title} contract.`, [after, before]); } }
  S.flights++; p.lastFlight = now(); p.flights = (p.flights||0) + 1; dirty = true; return pts; }

/* season and tender prizes, claimable once in the game */
function prizesFor(id){ const out = []; const w = weekOf(now()); for(let k = w - 3; k < w; k++){ const S = season(seasonOf(EPOCH + k * 7 * 864e5 + 1)); for(const x of tenders(EPOCH + k * 7 * 864e5 + 1)){ const T = S.tender[x.id]; if(T && leader(T) === id && !(D.claims[id+'|'+x.id])) out.push({ id:x.id, title:x.title, amount:x.prize }); } }
  const ls = seasonOf(now()) - 1, L = D.seasons[ls]; if(L){ const rank = Object.entries(L.pts).filter(([pid]) => !D.players[pid]?.bot).sort((a,b) => b[1]-a[1]).findIndex(([pid]) => pid === id); if(rank >= 0 && rank < 10 && !D.claims[id+'|s'+ls]) out.push({ id:'s'+ls, title:`Season ${ls} finish: #${rank+1}`, amount:[50000,30000,20000,10000,10000,5000,5000,5000,5000,5000][rank] }); }
  return out; }

/* ---------- views ---------- */
function stateFor(p){ const S = season(); const ranks = Object.entries(S.pts).sort((a,b) => b[1]-a[1]); const myRank = p ? ranks.findIndex(([id]) => id === p.id) : -1;
  const aps = {}; for(const k in S.ap){ const A = S.ap[k]; const lt = Object.values(A.legit).reduce((s,v) => s+v, 0); const ll = leader(A.legit), nl = leader(A.net); aps[k] = { legit: ll ? { leader:ll, share: Math.round(A.legit[ll] / lt * 100), mine: p ? Math.round((A.legit[p.id]||0) / (lt||1) * 100) : 0 } : null, net: nl ? { leader:nl, runs:A.net[nl], mine: p ? (A.net[p.id]||0) : 0 } : null }; }
  const who = {}; const add = id => { if(id && D.players[id]) who[id] = { company:D.players[id].company, color:D.players[id].color, bot:!!D.players[id].bot }; };
  ranks.slice(0, 15).forEach(([id]) => add(id)); for(const k in aps){ add(aps[k].legit && aps[k].legit.leader); add(aps[k].net && aps[k].net.leader); }
  const T = tenders().map(x => { const m = S.tender[x.id] || {}; const l = leader(m); add(l); return { id:x.id, title:x.title, d:x.d, prize:x.prize, ends:x.ends, leader:l, top:l ? m[l] : 0, mine: p ? (m[p.id]||0) : 0 }; });
  if(p) add(p.id);
  return { season:S.id, endsAt:seasonEnds(S.id), players:Object.values(D.players).filter(x => !x.bot && !x.hidden && x.lastFlight > now() - SEASON_MS).length, who,
    top: ranks.slice(0, 15).map(([id, pts], i) => ({ id, pts, rank:i+1 })), me: p ? { id:p.id, company:p.company, color:p.color, rank: myRank + 1, pts: S.pts[p.id] || 0, prizes: prizesFor(p.id) } : null,
    airports: aps, tenders: T, events: D.events.slice(0, 40) }; }

/* ---------- http ---------- */
const hits = new Map();
function limited(ip){ const t = Math.floor(now() / 6e4), k = ip + '|' + t; const n = (hits.get(k) || 0) + 1; hits.set(k, n); if(hits.size > 5000) hits.clear(); return n > 90; }
function send(res, code, obj){ res.writeHead(code, { 'Content-Type':'application/json', 'Access-Control-Allow-Origin':ORIGIN, 'Access-Control-Allow-Headers':'Content-Type, Authorization', 'Access-Control-Allow-Methods':'GET, POST, OPTIONS' }); res.end(JSON.stringify(obj)); }
function body(req, max){ max = max || 16384; return new Promise((ok, no) => { let b = ''; req.on('data', c => { b += c; if(b.length > max){ no(new Error('too big')); req.destroy(); } }); req.on('end', () => { try{ ok(b ? JSON.parse(b) : {}); }catch(e){ no(e); } }); }); }
function auth(req){ const h = req.headers.authorization || ''; const t = h.startsWith('Bearer ') ? h.slice(7) : ''; if(!t) return null; const hash = sha(t); return Object.values(D.players).find(p => p.tokenHash === hash || (p.tokens || []).includes(hash)) || null; }
const clean = (s, n) => String(s || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const BAD = /\b(fuck|shit|cunt|nigg|fag|rape|nazi|hitler)\w*/i;

const server = http.createServer(async (req, res) => {
  try{
    if(req.method === 'OPTIONS') return send(res, 204, {});
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(); if(limited(ip)) return send(res, 429, { error:'slow down' });
    const url = new URL(req.url, 'http://x'); const P = url.pathname;
    if(P === '/v1/health') return send(res, 200, { ok:true, season:seasonOf(now()) });
    if(P === '/v1/join' && req.method === 'POST'){ const b = await body(req); const company = clean(b.company, 28), name = clean(b.name, 24), dev = clean(b.deviceId, 64);
      if(company.length < 2 || !dev) return send(res, 400, { error:'Pick a company name of at least 2 letters.' }); if(BAD.test(company + ' ' + name)) return send(res, 400, { error:'Pick another name.' });
      if(!b.hidden && Object.values(D.players).some(p => !p.hidden && p.company.toLowerCase() === company.toLowerCase() && p.device !== sha(dev))) return send(res, 409, { error:'Another company already has that name.' });
      let p = D.byDevice[sha(dev)] && D.players[D.byDevice[sha(dev)]]; const token = crypto.randomBytes(24).toString('hex');
      if(!p){ const id = 'p' + crypto.randomBytes(5).toString('hex'); p = D.players[id] = { id, device:sha(dev), created:now(), color:COLORS[Object.keys(D.players).length % COLORS.length] }; D.byDevice[sha(dev)] = id; event(`${company} joined The Market.`, [id]); }
      Object.assign(p, { company, name, tokenHash:sha(token), licence: b.licence ? sha(b.licence) : p.licence || null, hidden: !!b.hidden && !(p.flights > 0) }); dirty = true; return send(res, 200, { token, id:p.id, color:p.color }); }
    /* cloud saves: one save per player, plus short codes to link another PC to the same player */
    if(P === '/v1/save' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req, 4e6); if(typeof b.data !== 'string' || b.data.length < 20) return send(res, 400, { error:'empty save' });
      fs.mkdirSync(path.join(DATA_DIR, 'saves'), { recursive:true }); fs.writeFileSync(path.join(DATA_DIR, 'saves', p.id + '.json'), JSON.stringify({ at:now(), v:clean(b.v, 16), label:clean(b.label, 80), data:b.data })); p.savedAt = now(); dirty = true; return send(res, 200, { ok:true, at:p.savedAt }); }
    if(P === '/v1/save' && req.method === 'GET'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); try{ return send(res, 200, JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'saves', p.id + '.json'), 'utf8'))); }catch(e){ return send(res, 404, { error:'no cloud save yet' }); } }
    if(P === '/v1/link/new' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const code = crypto.randomBytes(4).toString('hex').toUpperCase().replace(/(....)/, '$1-'); D.links = D.links || {}; D.links[code] = { id:p.id, until:now() + 15 * 6e4 }; dirty = true; return send(res, 200, { code, until:D.links[code].until }); }
    if(P === '/v1/link' && req.method === 'POST'){ const b = await body(req); const code = clean(b.code, 12).toUpperCase(); const L = (D.links || {})[code]; const dev = clean(b.deviceId, 64); if(!L || L.until < now() || !dev) return send(res, 404, { error:'That code has expired or is wrong.' });
      const p = D.players[L.id]; const token = crypto.randomBytes(24).toString('hex'); p.tokens = (p.tokens || []).concat(sha(token)).slice(-5); D.byDevice[sha(dev)] = p.id; delete D.links[code]; dirty = true; return send(res, 200, { token, id:p.id, color:p.color, company:p.company }); }

    if(P === '/v1/state' && req.method === 'GET') return send(res, 200, stateFor(auth(req)));
    if(P === '/v1/flight' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req);
      const f = { from:clean(b.from, 4).toUpperCase(), to:clean(b.to, 4).toUpperCase(), ac:clean(b.ac, 10), kind:b.kind === 'net' ? 'net' : 'legit', pay:+b.pay || 0, grade:clean(b.grade, 1).toUpperCase(), blockMin:+b.blockMin || 0, fid:clean(b.fid, 40) };
      if(f.fid){ p.seen = p.seen || []; if(p.seen.includes(f.fid)) return send(res, 200, { ok:true, dup:true }); p.seen.push(f.fid); if(p.seen.length > 50) p.seen.shift(); }
      const why = checkFlight(p, f); if(why) return send(res, 422, { error:why }); const pts = recordFlight(p, f); return send(res, 200, { ok:true, pts, state:stateFor(p) }); }
    if(P === '/v1/claim' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req); const x = prizesFor(p.id).find(z => z.id === b.id); if(!x) return send(res, 404, { error:'nothing to claim' });
      D.claims[p.id + '|' + x.id] = now(); dirty = true; return send(res, 200, { ok:true, amount:x.amount }); }
    /* opt-in anonymous play stats: a random install id, event names and a few numbers. No names, no saves, no IPs kept. */
    if(P === '/v1/stats' && req.method === 'POST'){ const b = await body(req, 64000); const sid = clean(b.sid, 24); if(!/^[a-z0-9]{8,24}$/.test(sid) || !Array.isArray(b.ev)) return send(res, 400, { error:'bad stats' });
      const T = D.stats = D.stats || { inst:{}, ev:{}, ch:{}, ac:{}, buy:{} }; const me = T.inst[sid] = T.inst[sid] || { first:now(), days:[], last:null, ch:null, v:'' }; me.v = clean(b.v, 12); const day = Math.floor(now() / 864e5); if(!me.days.includes(day)){ me.days.push(day); if(me.days.length > 60) me.days.shift(); }
      for(const e of b.ev.slice(0, 200)){ if(!Array.isArray(e)) continue; const n = clean(e[0], 24), x = (e[1] && typeof e[1] === 'object') ? e[1] : {}; if(!n) continue; T.ev[n] = (T.ev[n] || 0) + 1; me.last = now();
        if(n === 'chapter'){ const id = clean(x.id, 6); const c = T.ch[id] = T.ch[id] || { done:0, crash:0, grades:{} }; if(x.crash) c.crash++; else { c.done++; const g = clean(x.grade, 1); c.grades[g] = (c.grades[g] || 0) + 1; me.ch = id; } }
        if(n === 'flight'){ const a = clean(x.ac, 8); const c = T.ac[a] = T.ac[a] || { n:0, crash:0 }; c.n++; if(x.crash) c.crash++; }
        if(n === 'offer' || n === 'unlock') T.buy[n] = (T.buy[n] || 0) + 1; }
      dirty = true; return send(res, 200, { ok:true }); }
    if(P === '/v1/stats-summary' && process.env.ADMIN_KEY && req.headers['x-admin'] === process.env.ADMIN_KEY){ const T = D.stats || { inst:{}, ev:{}, ch:{}, ac:{}, buy:{} }; const I = Object.values(T.inst); const wk = now() - 7 * 864e5;
      const stopped = {}; I.filter(i => (i.last || 0) < wk).forEach(i => { const k = i.ch || 'none'; stopped[k] = (stopped[k] || 0) + 1; });
      return send(res, 200, { installs:I.length, active7d:I.filter(i => (i.last || 0) >= wk).length, came_back_day2:I.filter(i => i.days.length >= 2).length, events:T.ev, chapters:T.ch, aircraft:T.ac, store:T.buy, stopped_at:stopped }); }
    if(P === '/v1/admin' && process.env.ADMIN_KEY && req.headers['x-admin'] === process.env.ADMIN_KEY) return send(res, 200, { players:Object.keys(D.players).length, seasons:Object.keys(D.seasons).length, current:season().flights });
    send(res, 404, { error:'not found' });
  }catch(e){ send(res, 400, { error:'bad request' }); }
});

load(); botTick();
const timers = [ setInterval(save, 30000), setInterval(botTick, 36e5) ];
function stop(){ timers.forEach(clearInterval); save(); server.close(); }
process.on('SIGTERM', () => { stop(); process.exit(0); }); process.on('SIGINT', () => { stop(); process.exit(0); });
if(require.main === module) server.listen(PORT, () => console.log(`The Market on :${PORT}`));
module.exports = { server, stop, _D: () => D, _tenders: tenders };
