/* =====================================================================
   THE FULL STORY: free trial and a one-time unlock (0.95)
   Free: Act 1 (the prologue to Castillo's offer), the first Starling chapter, side work, lessons.
   Paid, once: Acts 2 to 5, the rest of Starling, the epilogue, New Game+ and The Market (multiplayer).
   The switch lives in release.json in the repo, so the paywall can go on at launch without an update.
   Licences: Lemon Squeezy or Gumroad. The key is checked once online, then works offline.
   ===================================================================== */
const STORE_DEFAULT = { paywall:false, price:'$14.99', provider:'lemonsqueezy', checkout:'', productIds:[], gumroadProduct:'', trialMain:4, freeIds:['VJ1'], supportEmail:'' };
function storeCfg(){ let c={}; try{ c=JSON.parse(localStorage.getItem('tw.release')||'{}'); }catch(_){} return Object.assign({}, STORE_DEFAULT, c); }
async function storeRefresh(){ try{ const u=(ART&&ART.bases&&ART.bases[0]||'').replace(/art\/$/,'')+'release.json'; if(!u) return; const r=await fetch(u+'?t='+Math.floor(Date.now()/3.6e6),{cache:'no-store'}); if(!r.ok) return; const j=await r.json(); if(j && typeof j==='object'){ localStorage.setItem('tw.release', JSON.stringify(j)); } }catch(_){} }
function licence(){ try{ return JSON.parse(localStorage.getItem('tw.licence')||'null'); }catch(_){ return null; } }
function devUnlocked(){ try{ return localStorage.getItem('tw.dev')==='1'; }catch(_){ return false; } }
function ownsFull(){ const c=storeCfg(); if(!c.paywall) return true; if(devUnlocked()) return true; const L=licence(); return !!(L && L.ok); }
function storyIsPaid(id){ const c=storeCfg(); if((c.freeIds||[]).includes(id)) return false; const MC=mainChapters(); const i=MC.findIndex(m=>m.id===id); if(i>=0) return i>=c.trialMain; return !/^CW/.test(id); }
function storyLocked(id){ return storyIsPaid(id) && !ownsFull(); }

/* licence check: through the desktop app when there is one (no browser CORS), else a plain fetch */
async function licenceCall(o){ if(window.twNative && window.twNative.licence) return await window.twNative.licence(o);
  const c=o.provider==='gumroad' ? {url:'https://api.gumroad.com/v2/licenses/verify', body:{product_id:o.product, license_key:o.key, increment_uses_count:o.mode==='activate'?'true':'false'}} : {url:`https://api.lemonsqueezy.com/v1/licenses/${o.mode==='activate'?'activate':'validate'}`, body:o.mode==='activate'?{license_key:o.key, instance_name:o.instance}:{license_key:o.key, instance_id:o.instanceId}};
  const r=await fetch(c.url,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(c.body)}); return await r.json(); }
function licenceRead(provider, j, cfg){ if(provider==='gumroad'){ const p=j&&j.purchase; const ok=!!(j&&j.success&&p&&!p.refunded&&!p.chargebacked&&!p.disputed); return {ok, why: ok?'':(j&&j.message)||'That key was not accepted.'}; }
  const meta=j&&j.meta||{}; const prodOk=!(cfg.productIds||[]).length || (cfg.productIds||[]).map(String).includes(String(meta.product_id)); const status=j&&j.license_key&&j.license_key.status; const ok=!!(j && (j.activated||j.valid) && prodOk && status!=='disabled' && status!=='expired');
  return {ok, instanceId:j&&j.instance&&j.instance.id, why: ok?'': !prodOk?'That key is for a different product.' : (j&&j.error)||'That key was not accepted.'}; }
async function activateLicence(key){ const cfg=storeCfg(); key=String(key||'').trim(); if(key.length<8) return {ok:false, why:'That doesn\'t look like a licence key.'};
  const inst=('TW-'+(navigator.platform||'pc')+'-'+Math.random().toString(36).slice(2,8)).slice(0,40);
  try{ const j=await licenceCall({provider:cfg.provider, mode:'activate', key, instance:inst, product:cfg.gumroadProduct}); if(j&&j.error==='offline') return {ok:false, why:'Couldn\'t reach the store. Check your connection and try again.'}; const r=licenceRead(cfg.provider,j,cfg); if(r.ok){ localStorage.setItem('tw.licence', JSON.stringify({key, provider:cfg.provider, instanceId:r.instanceId||null, ok:true, at:Date.now(), checked:Date.now()})); } return r; }
  catch(e){ return {ok:false, why:'Couldn\'t reach the store. Check your connection and try again.'}; } }
async function revalidateLicence(){ const L=licence(); if(!L||!L.ok) return; if(Date.now()-(L.checked||0)<7*864e5) return; const cfg=storeCfg();
  try{ const j=await licenceCall({provider:L.provider, mode:'validate', key:L.key, instanceId:L.instanceId, product:cfg.gumroadProduct}); const r=licenceRead(L.provider,j,cfg); L.checked=Date.now(); if(j && (j.valid===false || (L.provider==='gumroad' && j.success===false)) && !r.ok) L.ok=false; localStorage.setItem('tw.licence', JSON.stringify(L)); }catch(_){ /* offline: keep it */ } }
setTimeout(()=>{ storeRefresh().then(revalidateLicence); }, 4000);

/* the gate: playing a paid chapter without the full story opens the offer instead */
window.addEventListener('click', e=>{ const b=e.target.closest('[data-act="accept-story"],[data-act="story-go"],[data-act="ng-start"]'); if(!b||!S.st) return; const id=b.dataset.act==='ng-start'?'NG':b.dataset.id; if(id==='NG' ? ownsFull() : !storyLocked(id)) return; e.preventDefault(); e.stopImmediatePropagation(); offerSheet(id); }, true);

const ACT_TEASE=[['Act 2','Fast Money','A Vision Jet with no pilot, a lawyer who knows too much, and a storm the Coast Guard won\'t fly into.'],['Act 3','Bigger Wings','Someone in the crew is talking. Castillo wants you to fly him out.'],['Act 4','Heavy Metal','Fifteen tons in a 737. Then a 747.'],['Act 5','The Last Run','Miami. 2:14 a.m. Rain on the windshield and blue lights on the ramp.']];
function offerSheet(fromId){ const c=storeCfg(); const MC=mainChapters(); const left=MC.length-c.trialMain; const m=fromId&&STORY.find(x=>x.id===fromId);
  const buy=c.checkout?`<a class="btn primary" href="${esc(c.checkout)}" target="_blank" rel="noopener" data-act="store-buy">Get the full story · ${esc(c.price)}</a>`:`<span class="small muted">The full story goes on sale at launch.</span>`;
  twSheet('The rest of the story', `<div class="offer">${m?`<p class="offer-next">Next: <b>${esc(m.title)}</b></p>`:''}<p class="offer-lede">That's the end of the free part. Castillo has made his offer, and you know what he does now. The rest is ${left} more chapters, five endings and a 747 over Miami.</p>
    <ul class="offer-acts">${ACT_TEASE.map(([a,t,d])=>`<li><b>${a}: ${t}</b><span>${esc(d)}</span></li>`).join('')}</ul>
    <p class="small">One payment, no subscription. Unlocks every chapter, the Starling side story, New Game+, The Market (play against other pilots), and every update. Your save carries on from here.</p>
    <div class="row" style="gap:10px;align-items:center;margin:12px 0 18px">${buy}</div>
    <details class="offer-key"${c.checkout?'':' open'}><summary>Already bought it? Enter your licence key</summary><div class="row" style="gap:8px;margin-top:8px"><input id="tw-key" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false" style="flex:1;min-width:220px"><button class="btn" data-act="store-key">Unlock</button></div><p class="small muted" id="tw-key-msg" aria-live="polite"></p></details></div>`); }
document.addEventListener('click', async e=>{ const b=e.target.closest('[data-act="store-key"]'); if(!b) return; const i=document.getElementById('tw-key'), msg=document.getElementById('tw-key-msg'); b.disabled=true; if(msg) msg.textContent='Checking…';
  const r=await activateLicence(i&&i.value); b.disabled=false; if(r.ok){ if(msg) msg.textContent=''; twSheetClose(); toast('Unlocked. The whole story is yours.'); try{ sting&&sting('win'); }catch(_){} render(); } else if(msg) msg.textContent=r.why; });
document.addEventListener('click', e=>{ if(e.target.closest('[data-act="store-open"]')) offerSheet(e.target.closest('[data-act="store-open"]').dataset.id); if(e.target.closest('[data-act="store-buy"]') && window.twNative && window.twNative.openExternal){ e.preventDefault(); window.twNative.openExternal(storeCfg().checkout); } });

/* at the end of Act 1: a look at what's coming, then the offer (once) */
AFTER_RESULT.push(function trialEnd(st, job, f, res){ const c=storeCfg(); const MC=mainChapters(); const last=MC[c.trialMain-1]; if(!last || job.story!==last.id || res.crash || ownsFull()) return; if(st.ui&&st.ui.trialEndSeen) return; st.ui=st.ui||{}; st.ui.trialEndSeen=1;
  setTimeout(()=>{ try{ cutscene({col:'#e8765c', shots:[{card:true,kicker:'End of Act 1',title:'Clean Hands',sub:'<p>You could still walk away. Nobody would blame you.</p>',auto:2600}].concat(ACT_TEASE.map(([a,t,d])=>({card:true,kicker:a,title:t,sub:`<p>${esc(d)}</p>`,auto:2600}))), onEnd:()=>offerSheet(MC[c.trialMain].id) }); }catch(_){ offerSheet(MC[c.trialMain].id); } }, 2200); });

/* the Story page shows a locked chapter as locked, with the way forward */
AFTER_RENDER.push(function lockedChapter(){ const st=S.st; if(!st || ownsFull()) return; document.querySelectorAll('[data-act="accept-story"],[data-act="story-go"]').forEach(b=>{ const id=b.dataset.id; if(!storyLocked(id) || b.dataset.locked) return; b.dataset.locked=1; b.dataset.act='store-open'; b.classList.add('primary'); b.innerHTML=`Unlock the full story${storeCfg().checkout?` · ${esc(storeCfg().price)}`:''}`; }); });

document.head.insertAdjacentHTML('beforeend', `<style>
.offer-lede{font-size:17px;line-height:1.55;margin:0 0 14px}.offer-next{font-family:var(--f-display);letter-spacing:.04em;margin:0 0 8px;color:var(--muted)}
.offer-acts{list-style:none;margin:0 0 14px;padding:0}.offer-acts li{padding:9px 0;border-top:1px solid var(--line);display:grid;gap:2px}.offer-acts b{font-family:var(--f-display);letter-spacing:.03em;color:var(--amb)}.offer-acts span{color:var(--muted);font-size:14px}
.offer-key summary{cursor:pointer;color:var(--muted);font-size:14px}
</style>`);

/* Settings: what you own, and the key */
AFTER_RENDER.push(function licencePanel(){ const sec=document.querySelector('.ui3-set'); if(!sec || sec.querySelector('.lic-panel') || !storeCfg().paywall) return; const L=licence(); const own=ownsFull();
  sec.insertAdjacentHTML('afterbegin', `<div class="lic-panel" style="padding:0 0 14px;margin:0 0 14px;border-bottom:1px solid var(--line)"><p class="label">Your copy</p><p style="margin:4px 0 8px">${own?'<b>Full story unlocked.</b> Thank you.':'<b>Free trial:</b> Act 1 and the first Starling chapter.'}</p>${own&&L?`<p class="small muted">Key ending ${esc(L.key.slice(-4))}. <button class="btn sm ghost" data-act="lic-off">Remove from this PC</button></p>`:`<button class="btn sm primary" data-act="store-open">Get the full story</button>`}</div>`); });
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act="lic-off"]'); if(!b) return; if(!b.dataset.ok){ b.dataset.ok=1; b.textContent='Click again to remove it'; return; } localStorage.removeItem('tw.licence'); toast('Licence removed from this PC. Your saves are untouched.'); render(); });

/* a quiet counter on the Story page during the trial */
AFTER_RENDER.push(function trialCount(){ const st=S.st; if(!st || S.view!=='story' || ownsFull() || document.querySelector('.trial-n')) return; const c=storeCfg(); const MC=mainChapters(); const done=MC.slice(0,c.trialMain).filter(m=>st.story.done[m.id]).length; const t=document.querySelector('main .sh-tabs'); if(!t) return;
  t.insertAdjacentHTML('beforeend', `<span class="trial-n small muted" style="margin-left:auto;align-self:center">Free chapters: ${done} of ${c.trialMain} · <a href="#" data-act="store-open">full story</a></span>`); });
