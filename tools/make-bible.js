// Build a bible page from the IAM template, then check it.
// usage: node tools/make-bible.js <code> <data.js> <steps.js>
//   data.js : plain JS that sets window.D = {...}; window.BANK = [];   (see the brief for the D schema)
//   steps.js: module.exports = [ [tiny steps for quiz Q1], [... Q2], ... ]  (same order as D.quiz)
// Writes <code>.html and explain/<code>.js in the repo root. Exits non-zero on any problem.
const fs=require("fs"),path=require("path"),vm=require("vm"),cp=require("child_process");
const root=path.resolve(__dirname,"..");
const [code,dataFile,stepsFile]=process.argv.slice(2);
if(!code||!dataFile||!stepsFile){console.error("usage: node tools/make-bible.js <code> <data.js> <steps.js>");process.exit(2);}
const lc=code.toLowerCase();
const tpl=fs.readFileSync(path.join(root,"iam.html"),"utf8");
const data=fs.readFileSync(dataFile,"utf8").trim();
const errs=[],warns=[];
// 1. data parses and has the right shape
const ctx={window:{}};vm.createContext(ctx);
try{vm.runInContext(data,ctx);}catch(e){console.error("data.js does not parse:",e.message);process.exit(1);}
const D=ctx.window.D;
if(!D)errs.push("window.D missing");
if(!Array.isArray(ctx.window.BANK))errs.push("window.BANK must be an array (use [])");
if(D){
  if(String(D.code).toLowerCase()!==lc)errs.push(`D.code (${D.code}) must match ${code}`);
  ["code","short","title","tagline","h1","intro"].forEach(k=>{if(!D[k])errs.push("D."+k+" missing");});
  const types=new Set(["story","html","lesson","stepper","numbers","calc","tree","compare","deep","traps","triggers"]);
  (D.chapters||[]).forEach((c,i)=>{const n=`chapter ${i+1} (${c.nav||c.title})`;
    if(!types.has(c.type))errs.push(n+": unknown type "+c.type);
    if(!c.nav||!c.title)errs.push(n+": needs nav and title");
    if((c.type==="lesson"||c.type==="stepper")&&!c.svg&&!c.svgRaw)errs.push(n+": lesson/stepper needs a diagram");
    if((c.type==="lesson"||c.type==="stepper")&&(!c.mn||!c.scope))warns.push(n+": no scope or mn callout (fine only if the concept has no scope)");
    if(c.type==="story"&&c.panels.some(p=>/<b>/.test(p[2])))errs.push(n+": no <b> inside story panel text (use <i>)");
    if(c.type==="traps")c.cards.forEach(t=>{if(!/^<b>(True|False)\.<\/b>/.test(t[2]))errs.push(n+": trap answer must start <b>True.</b> or <b>False.</b>: "+t[1]);});
    const S=c.svg;if(S){const ids=new Set();(S.nodes||[]).forEach(nd=>{ids.add(nd.id);
        if(nd.x+nd.w>S.w+1||nd.y+nd.h>S.h+1)errs.push(`${n}: node ${nd.id} outside the ${S.w}x${S.h} viewBox`);
        if(String(nd.t).length*7.2+14>nd.w)errs.push(`${n}: node ${nd.id} title "${nd.t}" too wide for w=${nd.w} (needs ~${Math.ceil(String(nd.t).length*7.2+14)})`);
        if(nd.s&&String(nd.s).length*6.3+14>nd.w)errs.push(`${n}: node ${nd.id} subtitle "${nd.s}" too wide for w=${nd.w} (needs ~${Math.ceil(String(nd.s).length*6.3+14)})`);
        if(nd.s&&nd.h<44)errs.push(`${n}: node ${nd.id} has a subtitle so needs h>=44`);});
      (S.wires||[]).forEach(w=>{if(Array.isArray(w)&&(!ids.has(w[0])||!ids.has(w[1])))errs.push(`${n}: wire ${w[0]}→${w[1]} names a missing node`);});
      if(c.type==="stepper")(c.steps||[]).forEach((s,j)=>{if(s.at&&!ids.has(s.at))errs.push(`${n}: step ${j+1} at=${s.at} not a node`);});}
  });
  const Q=D.quiz||[];
  if(Q.length<25||Q.length>45)errs.push(`quiz has ${Q.length} questions (need 25–45)`);
  const seen=new Set();
  Q.forEach((q,i)=>{const n="Q"+(i+1);
    if(!q.q||!Array.isArray(q.o)||q.o.length!==4||q.a!==0||!q.e)errs.push(n+": needs q, 4 options, a:0, e");
    if(!q.r||!q.r.q||!Array.isArray(q.r.o)||q.r.o.length!==4||q.r.a!==0)errs.push(n+": needs a reworded twin r:{q,o[4],a:0,e}");
    if(q.o&&new Set(q.o).size!==q.o.length)errs.push(n+": duplicate options");
    [q.q,q.r&&q.r.q].forEach(t=>{if(t){if(seen.has(t))errs.push(n+": duplicate question text");seen.add(t);}});});
  const FOOD=/\b(eat|eats|eating|ate|food|snacks?|cookies?|cakes?|pies?|pizza|bread|sandwich|cheese|noodles?|soup|fruit|apples?|banana|candy|chocolate|ice.cream|burger|coffee|juice|meals?|dinner|lunch|breakfast|restaurant|chef|kitchen|cook|nuts?|eggs?|sushi|taco|donut|honey|sugar|milk|menu|waiter|recipe|feeding|leftovers)\b/i;
  [...(D.mem||[]).map(e=>e.m),...(D.chapters||[]).map(c=>c.mn),...(D.chapters||[]).map(c=>c.callout)].forEach(t=>{if(t&&FOOD.test(t))warns.push("food word (allowed only in the learner's verbatim mnemonics): "+String(t).replace(/<[^>]+>/g,"").slice(0,90));});
  if(!D.mem||D.mem.length<15)errs.push(`D.mem has ${(D.mem||[]).length} entries (expect every exam fact, usually 25–50)`);
  if(!D.sources||D.sources.length<4)errs.push("D.sources needs the AWS doc pages you checked");
  if(!D.checked)warns.push("D.checked missing");
}
// 2. steps match quiz
let S=null;try{S=require(path.resolve(stepsFile));}catch(e){errs.push("steps.js: "+e.message);}
if(S&&D&&S.length!==(D.quiz||[]).length)errs.push(`steps has ${S.length} entries, quiz has ${(D.quiz||[]).length}`);
if(S)S.forEach((st,i)=>{if(!Array.isArray(st)||st.length<3||st.length>6)errs.push(`steps[${i}] should be 3–6 tiny steps`);});
if(errs.length){console.error("PROBLEMS:\n  "+errs.join("\n  "));if(warns.length)console.error("warnings:\n  "+warns.join("\n  "));process.exit(1);}
// 3. write page from template
const a=tpl.indexOf('<script id="bible-data">'),b=tpl.indexOf("</script>",a);
let out=tpl.slice(0,a)+'<script id="bible-data">'+data+"</script>"+tpl.slice(b+"</script>".length);
out=out.replace(/<title>[^<]*<\/title>/,`<title>${D.short.replace(/&/g,"&amp;")} Bible</title>`).replace('src="explain/iam.js"',`src="explain/${lc}.js"`);
const file=path.join(root,lc+".html");fs.writeFileSync(file,out);
// 4. scripts parse
[...out.matchAll(/<script(?: id="bible-data")?>([\s\S]*?)<\/script>/g)].forEach((m,i)=>{try{new Function(m[1]);}catch(e){errs.push("script "+i+" does not parse: "+e.message);}});
// 5. tutor lessons + mnemonic anchors
try{console.log(cp.execFileSync("node",[path.join(__dirname,"build-explain.js"),file,stepsFile,path.join(root,"explain",lc+".js")]).toString().trim());}catch(e){errs.push("build-explain failed: "+(e.stderr||e.message));}
try{console.log(cp.execFileSync("node",[path.join(__dirname,"mem-check.js"),file]).toString().trim());}catch(e){errs.push("mem-check: "+((e.stdout||"")+(e.stderr||"")).toString().trim());}
if(warns.length)console.log("warnings:\n  "+warns.join("\n  "));
if(errs.length){console.error("PROBLEMS:\n  "+errs.join("\n  "));process.exit(1);}
console.log(`OK: ${lc}.html (${D.chapters.length} chapters, ${D.quiz.length} questions, ${D.mem.length} mnemonics, ${Math.round(out.length/1024)} KB)`);
