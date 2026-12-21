/* React bible engine: renders window.D (topic data). Same chapter types as the SAA-C03 bibles, plus "predict" (guess-the-output cards) and "lab" (live code challenges, see lab.js). */
(function(){
const D=window.D,BANK=window.BANK||[];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const main=$("main"),rail=$("rail");
document.title=D.short+" Bible";
rail.innerHTML=`<a class="home" href="index.html">← All React bibles</a><div class="brand">${esc(D.short)} <span>Bible</span></div>`;
let html=`<header class="hero"><div class="eyebrow">React interview field guide · ${esc(D.title)}</div><h1>${D.h1}</h1><p>${D.intro}</p>${D.hooks?`<div class="tags">${D.hooks.map(h=>`<span class="tag">${h}</span>`).join("")}</div>`:""}</header>`;
const R={};let n=0;
const chs=D.chapters.concat([{type:"quiz",nav:"Boss quiz",title:"Boss quiz",sub:""}]);
chs.forEach((c,i)=>{n++;const id="c"+n,num=String(n).padStart(2,"0");
  rail.insertAdjacentHTML("beforeend",`<a href="#${id}"><b>${num}</b>${esc(c.nav||c.title)}</a>`);
  html+=`<section class="ch t-${c.type}" id="${id}"><div class="num">CHAPTER ${num}</div><h2>${c.title}</h2>${c.sub?`<p class="sub">${c.sub}</p>`:""}<div class="cb" data-i="${i}"></div>${c.callout?`<div class="callout">${c.callout}</div>`:""}${c.after||""}</section>`;});
main.innerHTML=html;
const links=[...rail.querySelectorAll("a[href^='#']")];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("cur",a.getAttribute("href")==="#"+e.target.id));}),{rootMargin:"-40% 0px -55% 0px"});
document.querySelectorAll("section.ch").forEach(s=>io.observe(s));

const T={
story(c,el){el.innerHTML=`<div class="story">${c.panels.map(p=>`<div class="panel"><div class="em">${p[0]}</div><b>${p[1]}</b>${p[2]}</div>`).join("")}</div>${c.body||""}`;},
html(c,el){el.innerHTML=c.body;},
stepper(c,el){const S=c.svg,uid="st"+Math.random().toString(36).slice(2,7);
  const ctr={};S.nodes.forEach(nd=>ctr[nd.id]=[nd.x+nd.w/2,nd.y+nd.h/2]);const dot={};S.nodes.forEach(nd=>dot[nd.id]=[nd.x+nd.w-14,nd.y+nd.h/2]);
  let svg=`<svg viewBox="0 0 ${S.w} ${S.h}" role="img" aria-label="${esc(c.title)} diagram">`;
  (S.zones||[]).forEach(z=>svg+=`<rect class="zone" x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" rx="12"/><text class="zl" x="${z[0]+10}" y="${z[1]+18}">${esc(z[4])}</text>`);
  (S.wires||[]).forEach(w=>{let d=w;if(Array.isArray(w)){const a=ctr[w[0]],b=ctr[w[1]];d=`M${a[0]},${a[1]} L${b[0]},${b[1]}`;}svg+=`<path class="wire" d="${d}"/>`;});
  S.nodes.forEach(nd=>svg+=`<g class="node" data-id="${nd.id}"><rect x="${nd.x}" y="${nd.y}" width="${nd.w}" height="${nd.h}" rx="9"/><text x="${nd.x+10}" y="${nd.y+(nd.s?20:nd.h/2+4)}">${esc(nd.t)}</text>${nd.s?`<text class="s" x="${nd.x+10}" y="${nd.y+37}">${esc(nd.s)}</text>`:""}</g>`);
  svg+=`<g class="pkt"><circle r="8" cx="0" cy="0"/></g></svg>`;
  el.innerHTML=`<div class="jgrid"><div><div class="jsvg">${svg}</div><div class="row" style="margin-top:10px"><button class="btn sp" type="button">← Back</button><button class="btn pri sn" type="button">Next step →</button><button class="btn sr" type="button">Restart</button></div></div><div><div class="kv"></div><div class="jtext"><div class="stepn"></div><h4></h4><div class="jd"></div></div></div></div>`;
  let k=0;const pk=el.querySelector(".pkt");
  function go(i){k=Math.max(0,Math.min(c.steps.length-1,i));const s=c.steps[k];
    if(s.at&&ctr[s.at]){pk.style.opacity=1;pk.style.transform=`translate(${dot[s.at][0]}px,${dot[s.at][1]}px)`;}else pk.style.opacity=0;
    pk.classList.toggle("bad",!!s.bad);
    el.querySelectorAll(".node").forEach(g=>g.classList.toggle("on",(s.on||[s.at]).includes(g.dataset.id)));
    el.querySelector(".kv").innerHTML=s.kv?`<div class="hdr">${s.kv.map(r=>`<div class="r"><div class="k">${esc(r[0])}</div><div class="v${r[2]?" chg":""}">${r[1]}</div></div>`).join("")}</div>`:"";
    el.querySelector(".stepn").textContent=`STEP ${k+1} OF ${c.steps.length}`;el.querySelector("h4").innerHTML=s.t;el.querySelector(".jd").innerHTML=s.d;
    el.querySelector(".sp").disabled=k===0;el.querySelector(".sn").disabled=k===c.steps.length-1;}
  el.querySelector(".sp").onclick=()=>go(k-1);el.querySelector(".sn").onclick=()=>go(k+1);el.querySelector(".sr").onclick=()=>go(0);go(0);},
numbers(c,el){el.innerHTML=`<div class="nums">${c.cards.map(n=>`<button type="button" class="flip" aria-label="${esc(n[2])}: tap to flip"><div class="in"><div class="fa"><span class="lab">${n[2]}</span><span class="hint">tap to flip</span><span class="big">${n[0]}</span><span class="hint">${n[1]}</span></div><div class="ba">${n[3]}${n[4]?`<i>${n[4]}</i>`:""}</div></div></button>`).join("")}</div>`;
  el.querySelectorAll(".flip").forEach(f=>f.onclick=()=>f.classList.toggle("f"));},
calc(c,el){el.innerHTML=`<div class="sim"><div>${c.inputs.map(p=>{
    if(p.type==="select")return `<label>${p.label}<select data-k="${p.id}" class="inline-sel">${p.opts.map(o=>`<option value="${esc(o[0])}"${o[0]==p.val?" selected":""}>${esc(o[1])}</option>`).join("")}</select></label>`;
    if(p.type==="number"||p.type==="text")return `<label>${p.label}<input data-k="${p.id}" class="inline-in wide" type="${p.type}" value="${esc(p.val)}"${p.min!=null?` min="${p.min}"`:""}${p.max!=null?` max="${p.max}"`:""}></label>`;
    return `<label>${p.label}: <span class="rv"></span><input data-k="${p.id}" type="range" min="${p.min}" max="${p.max}" step="${p.step||1}" value="${p.val}"></label>`;}).join("")}</div><div><div class="kpis co"></div><div class="gauge" hidden><i></i></div><div class="status"></div>${c.note?`<p class="src" style="margin-top:10px">${c.note}</p>`:""}</div></div>`;
  const f=new Function("v",c.fn);
  function run(){const v={};el.querySelectorAll("[data-k]").forEach(x=>{v[x.dataset.k]=x.type==="range"||x.type==="number"?+x.value:x.value;const rv=x.parentElement.querySelector(".rv");if(rv)rv.textContent=(+x.value).toLocaleString();});
    let r;try{r=f(v);}catch(e){r={out:[["Error",esc(e.message)]]};}
    el.querySelector(".co").innerHTML=(r.out||[]).map(o=>`<div class="kpi${o[2]?" w":""}"><div class="l">${o[0]}</div><div class="v">${o[1]}</div></div>`).join("");
    const g=el.querySelector(".gauge");if(r.bar!=null){g.hidden=false;g.querySelector("i").style.width=Math.min(100,r.bar*100)+"%";g.classList.toggle("over",r.bar>1);}else g.hidden=true;
    const st=el.querySelector(".status");if(r.status){st.hidden=false;st.className="status "+r.status[0];st.innerHTML=r.status[1];}else st.hidden=true;}
  el.querySelectorAll("[data-k]").forEach(x=>x.addEventListener("input",run));run();},
tree(c,el){let path=[];function node(){let nd=c.root;path.forEach(i=>nd=nd.opts[i][1]);return nd;}
  function draw(){const nd=node();let crumbs="";let cur=c.root;path.forEach(i=>{crumbs+=`<span class="crumb">${cur.q} → <b>${cur.opts[i][0]}</b></span>`;cur=cur.opts[i][1];});
    el.innerHTML=`<div class="tree">${crumbs?`<div class="crumbs">${crumbs}</div>`:""}${nd.a?`<div class="leaf"><div class="src">Answer</div><div class="big2">${nd.a}</div><p>${nd.why||""}</p></div>`:`<div class="tq">${nd.q}</div><div class="row">${nd.opts.map((o,i)=>`<button class="btn" type="button" data-i="${i}">${o[0]}</button>`).join("")}</div>`}<div class="row" style="margin-top:12px">${path.length?`<button class="btn" type="button" data-b="1">← Back</button><button class="btn" type="button" data-r="1">Start over</button>`:""}</div></div>`;
    el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{path.push(+b.dataset.i);draw();});
    const bb=el.querySelector("[data-b]");if(bb)bb.onclick=()=>{path.pop();draw();};const rr=el.querySelector("[data-r]");if(rr)rr.onclick=()=>{path=[];draw();};}
  draw();},
compare(c,el){el.innerHTML=`<div class="row" style="margin-bottom:10px"><button class="btn ox" type="button" aria-pressed="false">Show ★ rows only</button></div><div class="tw"><table class="cmp"><thead><tr><th>Feature</th>${c.cols.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${c.rows.map(r=>`<tr class="${r[1]?"ex":""}"><td>${r[0]}</td>${r.slice(2).map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const b=el.querySelector(".ox");b.onclick=()=>{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);el.querySelector(".cmp").classList.toggle("only",on);};},
deep(c,el){el.innerHTML=`<div class="row" style="margin-bottom:10px"><button class="btn oa" type="button">Open all</button><button class="btn ca" type="button">Close all</button></div><div class="deep">${c.groups.map(g=>`<details><summary>${g.h}<span class="cnt">${g.items.length} facts</span></summary><ul>${g.items.map(x=>`<li>${x}</li>`).join("")}</ul></details>`).join("")}</div>`;
  el.querySelector(".oa").onclick=()=>el.querySelectorAll("details").forEach(d=>d.open=true);el.querySelector(".ca").onclick=()=>el.querySelectorAll("details").forEach(d=>d.open=false);},
traps(c,el){el.innerHTML=`<div class="traps">${c.cards.map(t=>`<button type="button" class="trap"><span class="t1">${t[0]} · true or false?</span><div class="q">${t[1]}</div><span class="tap">tap to reveal</span><div class="a">${t[2]}</div></button>`).join("")}</div>`;
  el.querySelectorAll(".trap").forEach(b=>b.onclick=()=>b.classList.toggle("open"));},
predict(c,el){el.innerHTML=`<div class="preds">${c.cards.map((p,i)=>`<div class="pcard"><div class="t1">${esc(p.t||"Predict #"+(i+1))}</div><pre>${esc(p.code)}</pre><button type="button" class="btn rv">Reveal</button><div class="pa"><span class="out">${esc(p.out)}</span>${p.why}</div></div>`).join("")}</div>`;
  el.querySelectorAll(".pcard").forEach(p=>p.querySelector(".rv").onclick=()=>p.classList.add("open"));},
lab(c,el){if(window.Lab)window.Lab.mount(c,el,D.code);else el.innerHTML="<p>Code lab failed to load.</p>";},
triggers(c,el){el.innerHTML=`<div class="trg">${c.items.map(g=>`<details><summary>${g[0]}</summary><p>→ ${g[1]}</p></details>`).join("")}</div>`;},
quiz(c,el){quiz(el);}
};
document.querySelectorAll(".cb").forEach(el=>{const c=chs[+el.dataset.i];T[c.type](c,el);});

/* ---- quiz (question-bank pattern) ---- */
function quiz(el){
  const sec=el.closest("section");sec.classList.add("qz");
  const QB=[];(D.quiz||[]).forEach(q=>QB.push(Object.assign({c:"X"},q)));BANK.forEach(q=>QB.push({c:"B",q:q.q,o:q.o,a:q.a,e:q.e,n:q.n}));
  QB.forEach((q,i)=>q.id=i);
  const QC={X:"Interview question",B:"From your question bank"};
  sec.querySelector(".sub")?.remove();
  el.innerHTML=`<p class="sub">${QB.length} interview questions on ${esc(D.title)}. Missed one? Use Please explain, Revisit or More practice. Progress saves in this browser, for this bible only.</p>
  <div class="qstats"><div class="qs"><b class="qTotal">0</b><span>Questions</span></div><div class="qs"><b class="qDone">0</b><span>Answered</span></div><div class="qs"><b class="qPct">–</b><span>Accuracy</span></div><div class="qs"><b class="qMiss">0</b><span>Missed</span></div></div>
  <div class="bar"><i class="qBar"></i></div>
  <div class="qctl"><select class="qCat" aria-label="Source"${BANK.length?"":" hidden"}><option value="all">All questions (${QB.length})</option><option value="X">Bible questions (${(D.quiz||[]).length})</option><option value="B">From your bank (${BANK.length})</option></select>
  <select class="qMode" aria-label="Mode"><option value="all">All questions</option><option value="new">Unanswered only</option><option value="miss">Missed only</option></select>
  <button class="btn qShuf" type="button">Shuffle: off</button><button class="btn qReset" type="button">Reset ${D.code} progress</button>
  <form class="qjump"><input type="number" min="1" inputmode="numeric" placeholder="Go to Q#" aria-label="Go to question number"><button class="btn" type="submit">Go</button></form></div>
  <div class="qcard"></div><p class="src">Keys (while the quiz is on screen): 1–4 or A–D to answer · ← → to move · Enter for next</p>
  ${D.sources?`<p class="src" style="margin-top:22px">Sources: ${D.sources.map(s=>`<a href="${s[1]}">${esc(s[0])}</a>`).join(" · ")}. Checked ${D.checked||"Dec 2026"}.</p>`:""}`;
  const q$=s=>el.querySelector(s);
  const KEY="rbible-"+D.code+"-v1";let st={};try{st=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
  const perm={};const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const ord=q=>perm[q.id]||(perm[q.id]=sh(q.o.map((_,i)=>i)));
  let deck=[],pos=0,shuf=false;
  function build(){const c=q$(".qCat").value,m=q$(".qMode").value;deck=QB.filter(q=>(c==="all"||q.c===c)&&(m==="all"||(m==="new"&&!st[q.id])||(m==="miss"&&st[q.id]&&!st[q.id].ok)));if(shuf)deck=sh(deck);pos=0;}
  function stats(){const ans=QB.filter(q=>st[q.id]),ok=ans.filter(q=>st[q.id].ok).length;q$(".qTotal").textContent=QB.length;q$(".qDone").textContent=ans.length;q$(".qPct").textContent=ans.length?Math.round(ok/ans.length*100)+"%":"–";q$(".qMiss").textContent=ans.length-ok;q$(".qBar").style.width=(ans.length/QB.length*100)+"%";}
  function render(){stats();const box=q$(".qcard");if(!deck.length){box.innerHTML="<p>No questions match this filter.</p>";return;}
    const q=deck[pos],s=st[q.id],L="ABCD";
    box.innerHTML=`<div class="qhead"><span class="qtag">${QC[q.c]}${q.n?` · bank Q${q.n}`:""}</span><span class="qpos">Q${q.id+1} · ${pos+1} / ${deck.length}</span></div><div class="q">${esc(q.q)}</div>${q.code?`<pre class="qcode">${esc(q.code)}</pre>`:""}
    <div class="opts">${ord(q).map((oi,k)=>{let cl="";if(s){if(oi===q.a)cl=" ok";else if(oi===s.p)cl=" no";}return `<button type="button" class="btn opt${cl}" data-o="${oi}"${s?" disabled":""}><span class="L">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`;}).join("")}</div>
    ${s?`<div class="why ${s.ok?"ok":"no"}"><b>${s.ok?"✓ Correct.":"✗ Not quite."}</b> ${esc(q.e)}</div>`:""}
    <div class="qnav"><button class="btn qp" type="button"${pos===0?" disabled":""}>← Prev</button><button class="btn pri qn" type="button"${pos===deck.length-1?" disabled":""}>Next →</button></div>`;
    box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>pick(+b.dataset.o));window.Tutor&&Tutor.attach(box,q,s);box.querySelector(".qp").onclick=()=>go(-1);box.querySelector(".qn").onclick=()=>go(1);}
  function pick(oi){const q=deck[pos];if(!q||st[q.id])return;st[q.id]={p:oi,ok:oi===q.a};save();render();}
  function go(d){const k=pos+d;if(k<0||k>=deck.length)return;pos=k;render();try{history.replaceState(null,"","#q="+(deck[pos].id+1));}catch(e){}}
  function jump(v){v=parseInt(v,10);if(!(v>=1&&v<=QB.length))return false;let i=deck.findIndex(q=>q.id===v-1);if(i<0){q$(".qCat").value="all";q$(".qMode").value="all";build();i=deck.findIndex(q=>q.id===v-1);}pos=i;render();try{history.replaceState(null,"","#q="+v);}catch(e){}return true;}
  q$(".qCat").onchange=q$(".qMode").onchange=()=>{build();render();};
  q$(".qShuf").onclick=()=>{shuf=!shuf;q$(".qShuf").textContent="Shuffle: "+(shuf?"on":"off");build();render();};
  q$(".qReset").onclick=()=>{if(!confirm("Reset all "+D.code+" quiz answers? Your other bibles keep their progress."))return;st={};save();for(const k in perm)delete perm[k];build();render();};
  q$(".qjump").onsubmit=e=>{e.preventDefault();const inp=q$(".qjump input");if(jump(inp.value)){inp.value="";q$(".qcard").scrollIntoView({block:"nearest"});}};
  let vis=false;new IntersectionObserver(es=>es.forEach(e=>vis=e.isIntersecting),{threshold:.2}).observe(sec);
  document.addEventListener("keydown",e=>{if(!vis||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const q=deck[pos];if(!q)return;const k=e.key.toUpperCase();
    let idx="1234".indexOf(k);if(idx<0)idx="ABCD".indexOf(k);
    if(k.length===1&&idx>=0){const oi=ord(q)[idx];if(oi!==undefined){pick(oi);e.preventDefault();}}
    else if(e.key==="ArrowRight"||(e.key==="Enter"&&st[q.id])){go(1);e.preventDefault();}else if(e.key==="ArrowLeft"){go(-1);e.preventDefault();}});
  build();const m=(location.hash+"&"+location.search).match(/(?:^|[#?&])(?:q|page)=(\d+)/i);if(m&&jump(m[1]))setTimeout(()=>sec.scrollIntoView(),60);else render();
}
})();
