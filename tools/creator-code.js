#!/usr/bin/env node
// Make a free-copy code for a content creator.
//   node tools/creator-code.js "Creator name"
// Prints the code to send them (keep your own private list of who got which code) and adds ONLY its SHA-256 hash
// to release.json, so the codes themselves never appear in the public repo. Ship the game afterwards.
// To revoke a code, delete its entry from "creatorCodes" in release.json and ship.
const fs=require('fs'), path=require('path'), crypto=require('crypto');
const who=(process.argv[2]||'').trim(); if(!who){ console.log('usage: node tools/creator-code.js "Creator name"'); process.exit(1); }
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const pick=n=>Array.from(crypto.randomBytes(n)).map(b=>A[b%A.length]).join('');
const code=`CH-${pick(4)}-${pick(4)}`; const h=crypto.createHash('sha256').update(code).digest('hex');
const f=path.join(__dirname,'..','release.json'); const r=JSON.parse(fs.readFileSync(f,'utf8')); r.creatorCodes=r.creatorCodes||[]; r.creatorCodes.push({h, who, made:new Date().toISOString().slice(0,10)});
fs.writeFileSync(f, JSON.stringify(r,null,2)+'\n');
console.log(`Code for ${who}: ${code}\nThey enter it on the "Unlock the full story" screen. Ship the game so the code starts working.`);
