/* Builds the free demo: the same game with the story after Chapter 4 taken out of the code, not just locked.
   Usage: node tools/make-demo.js   ->  dist/demo/index.html
   What's removed: every chapter definition, cutscene, radio beat, brief and story text keyed to a cut chapter
   (array entries with id:'CR5' etc., and object properties named CR5 etc.). What's kept: chapters 1-4, the first
   Starling chapter, side jobs, lessons and the career, capped by src/demo/demo.js. */
const fs = require('fs'), path = require('path');
const ts = (()=>{ for(const m of [process.env.TS_PATH, 'typescript', '/home/claude/.npm-global/lib/node_modules/typescript']){ if(!m) continue; try{ return require(m); }catch(_){} } throw new Error('make-demo needs TypeScript: npm i --no-save typescript'); })();
const root = path.join(__dirname, '..');
const KEEP = new Set(['CW1', 'CR2', 'CR3', 'CR4', 'VJ1']);
const CUT = new Set(['CR5','CR6','CR7','CR8','CR9','CR10','CRM','CR11','CR12','CR13','CR14','CR15','CRB','CR16','CRT','CR17',
  'VJ2','VJ3','VJ4','VJ5','VJ6','VJ7','VJ8','SX1']);

function keyName(n){ if(!n) return null; if(ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text; return null; }
function idOf(obj){ for(const p of obj.properties){ if(ts.isPropertyAssignment(p) && keyName(p.name)==='id' && (ts.isStringLiteral(p.initializer)||ts.isNoSubstitutionTemplateLiteral(p.initializer))) return p.initializer.text; } return null; }

function strip(src, file){
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const cuts = []; let n = 0;
  const visit = node => {
    if(ts.isArrayLiteralExpression(node)){
      node.elements.forEach((el, i) => { if(ts.isObjectLiteralExpression(el) && CUT.has(idOf(el))){ cuts.push(span(node.elements, i)); n++; } else visit(el); });
      return;
    }
    if(ts.isCallExpression(node)){
      visit(node.expression);
      node.arguments.forEach((el, i) => { if(ts.isObjectLiteralExpression(el) && CUT.has(idOf(el))){ cuts.push(span(node.arguments, i)); n++; } else visit(el); });
      return;
    }
    if(ts.isObjectLiteralExpression(node)){
      node.properties.forEach((p, i) => { if((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p)) && CUT.has(keyName(p.name))){ cuts.push(span(node.properties, i)); n++; } else visit(p); });
      return;
    }
    ts.forEachChild(node, visit);
  };
  /* remove the element and the comma after it (or before it, for the last one) */
  const span = (list, i) => { const el = list[i]; let s = el.getFullStart(), e = el.getEnd();
    const after = src.slice(e).match(/^\s*,/); if(after) e += after[0].length; else if(i > 0){ const before = src.slice(0, s).match(/,\s*$/); if(before) s -= before[0].length; }
    return [s, e]; };
  visit(sf);
  /* merge overlapping spans (two neighbours can claim the same comma), then cut from the end */
  cuts.sort((a, b) => a[0] - b[0]); const merged = [];
  for(const c of cuts){ const l = merged[merged.length-1]; if(l && c[0] <= l[1]) l[1] = Math.max(l[1], c[1]); else merged.push(c.slice()); }
  let out = src; for(const [s, e] of merged.reverse()) out = out.slice(0, s) + out.slice(e);
  return {out, n};
}

const order = fs.readFileSync(path.join(root, 'src/order.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
let js = '', total = 0; const per = [];
for(const f of order){ const src = fs.readFileSync(path.join(root, 'src/js', f), 'utf8'); const {out, n} = strip(src, f); total += n; if(n) per.push(`${f}:${n}`); js += out + '\n'; }
js += fs.readFileSync(path.join(root, 'src/demo/demo.js'), 'utf8') + '\n';
/* belt and braces: no cut chapter's id may survive as a definition */
const left = [...CUT].filter(id => new RegExp(`\\bid:\\s*['\`"]${id}['\`"]`).test(js));
if(left.length){ console.error('Cut chapters still defined: ' + left.join(', ')); process.exit(1); }
try{ new (require('vm').Script)(js); }catch(e){ console.error('Demo script does not parse: ' + e.message); process.exit(1); }
const html = fs.readFileSync(path.join(root, 'src/app-pre.html'), 'utf8') + fs.readFileSync(path.join(root, 'src/head.html'), 'utf8')
  + '<script>' + js + '</script><script>' + fs.readFileSync(path.join(root, 'src/app-post.js'), 'utf8') + '</script></body></html>';
fs.mkdirSync(path.join(root, 'dist/demo'), {recursive: true});
fs.writeFileSync(path.join(root, 'dist/demo/index.html'), html);
console.log(`demo: removed ${total} story pieces (${per.join(' ')}) -> dist/demo/index.html (${Math.round(html.length/1024)} KB, full game ${Math.round(fs.statSync(path.join(root,'index.html')).size/1024)} KB)`);
