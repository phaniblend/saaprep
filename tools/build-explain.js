// Build explain/<code>.js from the bible's D.quiz and a steps array (same order). Twins (q.r) share their question's steps.
// usage: node build-explain.js <bible.html> <steps.js> <out.js>
const fs=require("fs"),vm=require("vm");
const [html,stepsFile,out]=process.argv.slice(2);
const src=fs.readFileSync(html,"utf8");
const m=src.match(/<script id="bible-data">([\s\S]*?)<\/script>/);
if(!m)throw new Error("no bible-data script");
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(m[1],ctx);
const Q=ctx.window.D.quiz,S=require(require("path").resolve(stepsFile));
if(Q.length!==S.length)throw new Error(`quiz has ${Q.length} questions, steps has ${S.length}`);
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36);}
const E={};
Q.forEach((q,i)=>{E[hash(q.q)]=S[i];if(q.r)E[hash(q.r.q)]=S[i];
  if(q.a!==0||q.o.length!==4||(q.r&&(q.r.a!==0||q.r.o.length!==4)))console.warn("check options of Q"+(i+1));});
fs.writeFileSync(out,"Object.assign(window.EXPLAIN=window.EXPLAIN||{},"+JSON.stringify(E)+");");
console.log(`wrote ${Object.keys(E).length} lessons for ${Q.length} questions`);
