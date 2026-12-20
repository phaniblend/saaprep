// Add (or replace) a bible's card on index.html under its section, keeping sections in the study order,
// and update the "N interactive field guides" count. usage: node tools/add-card.js <code> "<Section name>"
const fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.resolve(__dirname,"..");
const ORDER=["Networking","Security & Identity","Compute","Storage","Databases","Edge","Integration","Serverless","Security Services","Operations","Analytics","Cost & Migration"];
const [code,section]=process.argv.slice(2);
if(!code||!ORDER.includes(section)){console.error("usage: node tools/add-card.js <code> \"<"+ORDER.join("|")+">\"");process.exit(2);}
const lc=code.toLowerCase(),page=fs.readFileSync(path.join(root,lc+".html"),"utf8");
const a=page.indexOf("window.D="),b=page.indexOf("window.BANK=");const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(page.slice(a,page.indexOf("</script>",b)),ctx);
const D=ctx.window.D,n=(D.quiz||[]).length+(ctx.window.BANK||[]).length;
const amp=s=>String(s).replace(/&(?!amp;|lt;|gt;)/g,"&amp;");
const card=`<a class="card" href="${lc}.html"><span class="code">${D.code}</span><b>${amp(D.title)}</b><span class="tg">${amp(D.tagline)}</span><span class="qn">${n} questions</span></a>`;
let s=fs.readFileSync(path.join(root,"index.html"),"utf8");
// remove an existing card for this page
s=s.replace(new RegExp(`<a class="card" href="${lc}\\.html">[\\s\\S]*?</a>`),"");
const h2=name=>`<h2>${amp(name)}</h2><div class="grid">`;
if(s.includes(h2(section))){const i=s.indexOf(h2(section)),j=s.indexOf("</div>",i+h2(section).length);s=s.slice(0,j)+card+s.slice(j);}
else{ // insert the new section before the first later section that exists, else at the end of .wrap
  const later=ORDER.slice(ORDER.indexOf(section)+1).map(h2).find(x=>s.includes(x));
  const block=h2(section)+card+"</div>";
  if(later){const i=s.indexOf(later);s=s.slice(0,i)+block+s.slice(i);}
  else{const end="</div></body></html>";if(!s.trimEnd().endsWith(end))throw new Error("index.html end not found");s=s.trimEnd().slice(0,-end.length)+block+end;}}
const count=(s.match(/<a class="card" href="(?!react\/)[a-z0-9]+\.html">/g)||[]).length;
s=s.replace(/<p class="lede">\d+ interactive field guides/,`<p class="lede">${count} interactive field guides`);
fs.writeFileSync(path.join(root,"index.html"),s);console.log(`card ${D.code} → ${section}; ${count} bibles; ${n} questions`);
