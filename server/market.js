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
let D = { players: {}, byDevice: {}, seasons: {}, events: [], claims: {}, alliances: {} };
function load(){ try{ D = Object.assign(D, JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'market.json'), 'utf8'))); }catch(e){} }
let dirty = false; function save(){ if(!dirty) return; dirty = false; fs.mkdirSync(DATA_DIR, { recursive:true }); const f = path.join(DATA_DIR, 'market.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(D)); fs.renameSync(f + '.tmp', f); }
function season(s){ s = s == null ? seasonOf(now()) : s; if(!D.seasons[s]) D.seasons[s] = { id:s, ap:{}, pts:{}, tender:{}, flights:0 }; const S = D.seasons[s]; S.bids = S.bids || {}; S.routes = S.routes || {}; S.spent = S.spent || {}; S.done = S.done || {}; return S; }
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
  if(!['legit', 'net'].includes(f.kind)) return 'bad kind'; if(f.kind === 'net' && p.side === 'legit') return 'legit airlines don\'t fly night runs'; return null; }
function recordFlight(p, f){ const S = season(); let pts = Math.max(1, Math.round(Math.min(f.pay, 40000) / 120)) + ({ A:6, B:3 }[f.grade] || 0);
  const M = SIDE_MULT[p.side]; if(M) pts = Math.round(pts * (f.kind === 'net' ? M.net : M.legit) || 0);
  const R = f.from !== f.to && S.routes[rkey(f.from, f.to)]; if(R) pts = Math.max(1, Math.round(pts * (R.owner === p.id ? 1.5 : 0.75)));
  if(f.kind === 'legit'){ addLegit(S, p.id, f.to, Math.round(pts * 0.7)); if(f.from !== f.to) addLegit(S, p.id, f.from, Math.round(pts * 0.3)); }
  else addNet(S, p.id, f.to, Math.max(1, Math.round((f.grade === 'A' ? 2 : 1) * (M ? M.net : 1))));
  for(const x of tenders()){ if(tenderHit(x, f)){ const T = S.tender[x.id] || (S.tender[x.id] = {}); const before = leader(T); T[p.id] = (T[p.id]||0) + 1; const after = leader(T); if(after !== before && before) event(`${nameOf(after)} leads the ${x.title} contract.`, [after, before]); } }
  S.flights++; p.lastFlight = now(); p.flights = (p.flights||0) + 1; dirty = true; return pts; }

/* season and tender prizes, claimable once in the game */
function prizesFor(id){ const out = []; { const ls0 = seasonOf(now()) - 1, L0 = D.seasons[ls0]; const A0 = L0 && allyStandings(L0)[0]; const me0 = D.players[id]; if(A0 && A0.pts > 0 && me0 && me0.alliance === A0.id && !D.claims[id + '|a' + ls0]) out.push({ id:'a' + ls0, title:`Your alliance won season ${ls0}`, amount:20000 }); } const w = weekOf(now()); for(let k = w - 3; k < w; k++){ const S = season(seasonOf(EPOCH + k * 7 * 864e5 + 1)); for(const x of tenders(EPOCH + k * 7 * 864e5 + 1)){ const T = S.tender[x.id]; if(T && leader(T) === id && !(D.claims[id+'|'+x.id])) out.push({ id:x.id, title:x.title, amount:x.prize }); } }
  const ls = seasonOf(now()) - 1, L = D.seasons[ls]; if(L){ const rank = Object.entries(L.pts).filter(([pid]) => !D.players[pid]?.bot).sort((a,b) => b[1]-a[1]).findIndex(([pid]) => pid === id); if(rank >= 0 && rank < 10 && !D.claims[id+'|s'+ls]) out.push({ id:'s'+ls, title:`Season ${ls} finish: #${rank+1}`, amount:[50000,30000,20000,10000,10000,5000,5000,5000,5000,5000][rank] }); }
  return out; }

/* ---------- endgame: sides, route auctions, alliances ---------- */
/* Sides: a player who has finished the story picks one, from their ending. Legit airlines win market share faster and don't fly night runs;
   the network wins turf faster and gets less from charter work. Everyone else plays both, at the normal rate. */
const SIDE_MULT = { legit:{ legit:1.25, net:0 }, network:{ legit:0.85, net:1.5 } };
/* Route auctions: every two days, two routes go up for auction. Bids are paid in this season's points; only the winner pays.
   The owner earns 1.5x points on that route for the rest of the season, everyone else 0.75x, and the owner's game pays 20% more there. */
const ROUTE_POOL = [['TNCM','TFFJ'],['TNCM','TJSJ'],['TNCM','TQPF'],['TAPA','TKPK'],['TBPB','TLPL'],['TFFR','TFFF'],['TJSJ','TUPJ'],['TJSJ','TIST'],['MKJS','MWCR'],['MDSD','MDPC'],['TBPB','TGPY'],['TNCA','TNCC'],['TVSA','TLPL'],['TAPA','TNCM'],['MKJP','MKJS'],['TISX','TJSJ']];
const AUCTION_MS = 2 * 864e5;
const windowOf = t => Math.floor((t - EPOCH) / AUCTION_MS);
const rkey = (a, b) => [a, b].sort().join('-');
function auctions(t){ const w = windowOf(t == null ? now() : t); const r = parseInt(sha('auction' + w).slice(0, 8), 16); const L = []; for(let i = 0; L.length < 2 && i < 30; i++){ const x = ROUTE_POOL[(r + i * 5) % ROUTE_POOL.length]; if(!AP[x[0]] || !AP[x[1]]) continue; if(!L.some(y => y.key === rkey(x[0], x[1]))) L.push({ key:rkey(x[0], x[1]), a:x[0], b:x[1] }); }
  return L.map(x => Object.assign({ id:`a${w}-${x.key}`, win:w, ends:EPOCH + (w + 1) * AUCTION_MS }, x)); }
function wallet(S, id){ return Math.max(0, Math.round((S.pts[id] || 0) - (S.spent[id] || 0))); }
function topBid(S, aid){ const B = S.bids[aid] || {}; let best = null, bv = 0; for(const id in B) if(B[id] > bv){ bv = B[id]; best = id; } return { id:best, amount:bv }; }
/* settle auctions whose window has closed (lazily, whenever anyone looks) */
function settle(){ const S = season(); const w = windowOf(now());
  for(let k = w - 6; k < w; k++){ const t = EPOCH + k * AUCTION_MS + 1; if(seasonOf(t) !== S.id) continue; for(const a of auctions(t)){ if(S.done[a.id]) continue; S.done[a.id] = 1; const top = topBid(S, a.id);
    if(top.id && wallet(S, top.id) >= top.amount){ S.spent[top.id] = (S.spent[top.id] || 0) + top.amount; const prev = S.routes[a.key]; S.routes[a.key] = { owner:top.id, price:top.amount, at:now() };
      event(`${nameOf(top.id)} won the ${a.a}–${a.b} route for ${top.amount} points${prev && prev.owner !== top.id ? `, taking it from ${nameOf(prev.owner)}` : ''}.`, [top.id, prev && prev.owner]); }
    dirty = true; } } }
function botBids(){ const S = season(); for(const a of auctions()){ const top = topBid(S, a.id); for(const b of BOTS){ if(top.id === b.id) continue; const r = parseInt(sha(b.id + a.id + Math.floor(now() / 36e5)).slice(0, 4), 16);
  if(r % 5) continue; const amt = Math.round(Math.max(top.amount * 1.1, 40) + r % 20); if(amt <= wallet(S, b.id) * 0.4){ S.bids[a.id] = S.bids[a.id] || {}; S.bids[a.id][b.id] = amt; dirty = true; break; } } } }
/* alliances: up to five companies, one shared score */
const ALLY_MAX = 5;
function allyOf(id){ const p = D.players[id]; return p && p.alliance && D.alliances[p.alliance] ? D.alliances[p.alliance] : null; }
function allyStandings(S){ return Object.values(D.alliances).map(a => ({ id:a.id, name:a.name, tag:a.tag, color:a.color, members:a.members.length, pts:a.members.reduce((s, m) => s + (S.pts[m] || 0), 0) })).sort((x, y) => y.pts - x.pts); }
/* season titles, handed out once the season is over */
function titlesFor(p){ const ls = seasonOf(now()) - 1, L = D.seasons[ls]; if(!L || p.titleSeason === ls) return p.titles || []; p.titleSeason = ls; p.titles = p.titles || [];
  const rank = Object.entries(L.pts).filter(([pid]) => !D.players[pid]?.bot).sort((a, b) => b[1] - a[1]).findIndex(([pid]) => pid === p.id);
  if(rank >= 0 && rank < 3) p.titles.push(`Season ${ls} ${['champion', 'runner-up', 'third place'][rank]}`);
  const A = allyStandings(L)[0]; if(A && A.pts > 0 && p.alliance === A.id) p.titles.push(`Season ${ls} alliance winner (${A.name})`);
  p.titles = p.titles.slice(-12); dirty = true; return p.titles; }

/* ---------- views ---------- */
function stateFor(p){ settle(); const S = season(); const ranks = Object.entries(S.pts).sort((a,b) => b[1]-a[1]); const myRank = p ? ranks.findIndex(([id]) => id === p.id) : -1;
  const aps = {}; for(const k in S.ap){ const A = S.ap[k]; const lt = Object.values(A.legit).reduce((s,v) => s+v, 0); const ll = leader(A.legit), nl = leader(A.net); aps[k] = { legit: ll ? { leader:ll, share: Math.round(A.legit[ll] / lt * 100), mine: p ? Math.round((A.legit[p.id]||0) / (lt||1) * 100) : 0 } : null, net: nl ? { leader:nl, runs:A.net[nl], mine: p ? (A.net[p.id]||0) : 0 } : null }; }
  const who = {}; const add = id => { if(id && D.players[id]) who[id] = { company:D.players[id].company, color:D.players[id].color, bot:!!D.players[id].bot }; };
  ranks.slice(0, 15).forEach(([id]) => add(id)); for(const k in aps){ add(aps[k].legit && aps[k].legit.leader); add(aps[k].net && aps[k].net.leader); }
  const T = tenders().map(x => { const m = S.tender[x.id] || {}; const l = leader(m); add(l); return { id:x.id, title:x.title, d:x.d, prize:x.prize, ends:x.ends, leader:l, top:l ? m[l] : 0, mine: p ? (m[p.id]||0) : 0 }; });
  if(p) add(p.id);
  return { season:S.id, endsAt:seasonEnds(S.id), players:Object.values(D.players).filter(x => !x.bot && !x.hidden && x.lastFlight > now() - SEASON_MS).length, who,
    top: ranks.slice(0, 15).map(([id, pts], i) => ({ id, pts, rank:i+1 })), me: p ? { id:p.id, company:p.company, color:p.color, rank: myRank + 1, pts: S.pts[p.id] || 0, prizes: prizesFor(p.id) } : null,
    airports: aps, tenders: T, events: D.events.slice(0, 40),
    auctions: auctions().map(a => { const t = topBid(S, a.id); add(t.id); const own = S.routes[a.key]; if(own) add(own.owner); return { id:a.id, a:a.a, b:a.b, key:a.key, ends:a.ends, top:t.amount, leader:t.id, mine:p ? ((S.bids[a.id] || {})[p.id] || 0) : 0, owner:own ? own.owner : null }; }),
    routes: Object.entries(S.routes).map(([k, r]) => { add(r.owner); return { key:k, owner:r.owner, price:r.price }; }),
    alliances: allyStandings(S).slice(0, 10),
    my: p ? { wallet:wallet(S, p.id), side:p.side || null, ending:p.ending || null, titles:titlesFor(p), alliance: (a => a ? { id:a.id, name:a.name, tag:a.tag, color:a.color, owner:a.owner === p.id, code:a.id, members:a.members.map(m => ({ id:m, company:nameOf(m), pts:S.pts[m] || 0 })) } : null)(allyOf(p.id)) } : null }; }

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
    if(P === '/v1/side' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req); const side = b.side === 'legit' || b.side === 'network' ? b.side : null; const ending = clean(b.ending, 12);
      if(!side || !ending) return send(res, 400, { error:'Finish the story to pick a side.' }); const S = season(); if(p.sideSeason === S.id && p.side && p.side !== side) return send(res, 409, { error:'You can change sides once a season. Next season.' });
      p.side = side; p.ending = ending; p.sideSeason = S.id; event(`${p.company} ${side === 'legit' ? 'is flying straight now' : 'is running with the network'}.`, [p.id]); dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
    if(P === '/v1/bid' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req); settle(); const S = season(); const a = auctions().find(x => x.id === b.id); if(!a) return send(res, 404, { error:'That auction has closed.' });
      const amt = Math.round(+b.amount || 0); const top = topBid(S, a.id); const min = Math.max(20, Math.ceil(top.amount * 1.05));
      if(top.id === p.id) return send(res, 409, { error:'You already have the top bid.' }); if(amt < min) return send(res, 400, { error:`Bid at least ${min} points.` }); if(amt > wallet(S, p.id)) return send(res, 400, { error:`You have ${wallet(S, p.id)} points to spend.` });
      S.bids[a.id] = S.bids[a.id] || {}; S.bids[a.id][p.id] = amt; if(top.id && top.id !== p.id) event(`${p.company} outbid ${nameOf(top.id)} for the ${a.a}–${a.b} route.`, [p.id, top.id]); dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
    if(P === '/v1/alliance' && req.method === 'POST'){ const p = auth(req); if(!p) return send(res, 401, { error:'join first' }); const b = await body(req); const op = b.op;
      if(op === 'create'){ if(allyOf(p.id)) return send(res, 409, { error:'Leave your alliance first.' }); const name = clean(b.name, 24), tag = clean(b.tag, 4).toUpperCase().replace(/[^A-Z0-9]/g, '');
        if(name.length < 3 || tag.length < 2) return send(res, 400, { error:'Name needs 3+ letters, tag 2–4.' }); if(BAD.test(name + ' ' + tag)) return send(res, 400, { error:'Pick another name.' });
        if(Object.values(D.alliances).some(a => a.name.toLowerCase() === name.toLowerCase() || a.tag === tag)) return send(res, 409, { error:'That name or tag is taken.' });
        const id = crypto.randomBytes(3).toString('hex').toUpperCase(); D.alliances[id] = { id, name, tag, color:p.color, owner:p.id, members:[p.id], created:now() }; p.alliance = id; event(`${p.company} founded the ${name} alliance [${tag}].`, [p.id]); dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
      if(op === 'join'){ if(allyOf(p.id)) return send(res, 409, { error:'Leave your alliance first.' }); const a = D.alliances[clean(b.code, 8).toUpperCase()]; if(!a) return send(res, 404, { error:'No alliance with that code.' }); if(a.members.length >= ALLY_MAX) return send(res, 409, { error:'That alliance is full.' });
        a.members.push(p.id); p.alliance = a.id; event(`${p.company} joined ${a.name} [${a.tag}].`, [p.id].concat(a.members)); dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
      if(op === 'leave'){ const a = allyOf(p.id); if(!a) return send(res, 404, { error:'You are not in an alliance.' }); a.members = a.members.filter(m => m !== p.id); delete p.alliance; if(!a.members.length) delete D.alliances[a.id]; else if(a.owner === p.id) a.owner = a.members[0];
        event(`${p.company} left ${a.name}.`, [p.id]); dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
      if(op === 'kick'){ const a = allyOf(p.id); if(!a || a.owner !== p.id) return send(res, 403, { error:'Only the founder can do that.' }); const t = clean(b.id, 20); if(t === p.id || !a.members.includes(t)) return send(res, 400, { error:'Not a member.' }); a.members = a.members.filter(m => m !== t); if(D.players[t]) delete D.players[t].alliance; dirty = true; return send(res, 200, { ok:true, state:stateFor(p) }); }
      return send(res, 400, { error:'bad op' }); }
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
const timers = [ setInterval(save, 30000), setInterval(botTick, 36e5), setInterval(botBids, 18e5) ];
function stop(){ timers.forEach(clearInterval); save(); server.close(); }
process.on('SIGTERM', () => { stop(); process.exit(0); }); process.on('SIGINT', () => { stop(); process.exit(0); });
if(require.main === module) server.listen(PORT, () => console.log(`The Market on :${PORT}`));
module.exports = { server, stop, _D: () => D, _tenders: tenders };
