// Validate D.mem in bible pages: every item has ch/f/m, ch names a chapter (nav or title), and `at` text appears in that chapter's data.
// usage: node mem-check.js file.html ...
const fs=require("fs"),vm=require("vm");
const norm=s=>String(s).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/\s+/g," ").trim().toLowerCase();
let bad=0;
for(const f of process.argv.slice(2)){
  const s=fs.readFileSync(f,"utf8");const a=s.indexOf("window.D="),b=s.indexOf("window.BANK=");
  if(a<0||b<0){console.log(f,"no D/BANK");bad++;continue;}
  const ctx={window:{}};vm.createContext(ctx);
  try{vm.runInContext(s.slice(a,b),ctx);}catch(e){console.log(f,"D does not parse:",e.message);bad++;continue;}
  const D=ctx.window.D,M=D.mem||[];let miss=[];
  M.forEach((x,i)=>{if(!x.ch||!x.f||!x.m){miss.push(i+": missing field");return;}
    const c=D.chapters.find(c=>norm(c.nav||"")===norm(x.ch)||norm(c.title)===norm(x.ch));
    if(!c){miss.push(i+": no chapter "+x.ch);return;}
    if(x.at&&!norm(JSON.stringify(c).replace(/\\"/g,'"')).includes(norm(x.at)))miss.push(i+": anchor not found in "+x.ch+": "+x.at);});
  console.log(f,M.length,"mnemonics",miss.length?"PROBLEMS:\n  "+miss.join("\n  "):"ok");bad+=miss.length;
}
process.exit(bad?1:0);
