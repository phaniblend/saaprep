/* "More practice" for the React bibles: 10–15 questions on the same idea as a quiz question,
   drawn from this bible's quiz, trap cards, interview triggers, flash cards and comparison rows. */
(function(){
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const n2ip=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
  const ip2n=s=>s.split(".").reduce((a,x)=>a*256+(+x),0);
  const fmt=n=>Number(n).toLocaleString("en-US");
  /* build an item: correct answer first, distractors after (the card shuffles them) */
  function item(q,correct,wrong,e,steps,tag){
    const seen=new Set([String(correct)]);const o=[String(correct)];
    for(const w of wrong){const t=String(w);if(!seen.has(t)){seen.add(t);o.push(t);}if(o.length===4)break;}
    return {q,o,a:0,e,steps,tag:tag||"Practice · fresh numbers"};
  }
  function block(minP,maxP){ // a random aligned block inside 10.x.0.0/16
    const n=ri(minP,maxP),size=2**(32-n),vpc=ip2n("10."+ri(0,40)+".0.0");
    const slots=Math.max(1,Math.floor(65536/size)-1);const start=vpc+size*ri(1,Math.min(slots,60));
    return {n,size,start};
  }
  function sizeSteps(n,size){
    const s=[`A /${n} locks ${n} bits, so 32 − ${n} = <b>${32-n} bits are free</b>.`,`Each free bit doubles the count: 2<sup>${32-n}</sup> = <b>${fmt(size)} addresses</b>.`];
    if(size>=256)s.push(`${fmt(size)} addresses = ${size/256} full runs of the 4th number (256 each), so the block spans <b>${size/256} values of the 3rd number</b>.`);
    return s;
  }
  function gensFor(){return [];} /* React bibles: concept practice only */
  /* concept pool: this bible's quiz questions + questions built from the page */
  function pagePool(){
    const P=[];const secName=el=>{const s=el.closest("section.ch");return s?(s.querySelector("h2")||{}).textContent||"":"";};
    const quiz=window.D?(window.D.quiz||[]).concat(window.BANK||[]):(typeof QB!=="undefined"?QB:[]);
    quiz.forEach(q=>P.push({q:q.q,o:q.o.slice(),a:q.a,e:q.e,tag:"Practice · from this bible's quiz"}));
    const trg=[...document.querySelectorAll(".trg details")].map(d=>({w:d.querySelector("summary").textContent.trim(),t:d.querySelector("p").textContent.replace(/^→\s*/,"").trim()}));
    trg.forEach((x,i)=>{const others=shuffle(trg.filter((_,j)=>j!==i)).slice(0,3).map(y=>y.t);if(others.length<2)return;
      P.push(item(`Interview trigger: the interviewer says ${x.w}. What should you bring up?`,x.t,others,`${x.w} → ${x.t}.`,
        ["Interview questions hide the answer in a key phrase.",`The phrase here is ${esc(x.w)}.`,`That phrase points to <b>${esc(x.t)}</b>.`],"Practice · from interview triggers"));});
    document.querySelectorAll(".trap").forEach(b=>{const claim=b.querySelector(".q").textContent.trim(),a=b.querySelector(".a"),txt=a.textContent.trim(),isF=/^(false|wrong)/i.test(txt);
      P.push(item(`True or false: ${claim}`,isF?"False":"True",[isF?"True":"False"],txt,
        [`Read the claim carefully: “${esc(claim)}”.`,"Trap claims usually swap one detail (a place, a number, a direction).",a.innerHTML],"Practice · from trap cards"));});
    const flips=[...document.querySelectorAll(".flip")].map(f=>({lab:(f.querySelector(".lab")||{}).textContent||"",big:((f.querySelector(".big")||{}).textContent||"").trim(),unit:(f.querySelectorAll(".fa .hint")[1]||{}).textContent||"",back:(f.querySelector(".ba")||{}).innerHTML||""}));
    flips.forEach((x,i)=>{if(!x.big||!x.lab)return;const others=shuffle(flips.filter((_,j)=>j!==i&&_.big&&_.big!==x.big)).slice(0,3).map(y=>y.big);if(others.length<2)return;
      P.push(item(`${x.lab}: which one is it?`,x.big,others,`${x.lab}: ${x.big} ${x.unit}.`,
        [`This is about: <b>${esc(x.lab)}</b>.`,x.back,`So it's <b>${esc(x.big)}</b> ${esc(x.unit)}.`],"Practice · from the flash cards"));});
    document.querySelectorAll(".cmp").forEach(t=>{const cols=[...t.querySelectorAll("thead th")].slice(1).map(th=>th.textContent.trim());if(cols.length<2)return;
      t.querySelectorAll("tbody tr").forEach(tr=>{const td=[...tr.children];const feat=td[0].textContent.replace("★","").trim();
        td.slice(1).forEach((c,ci)=>{const val=c.textContent.trim();if(!val||val.length>90||td.slice(1).filter(d=>d.textContent.trim()===val).length>1)return;
          P.push(item(`“${val}” describes which one, for ${feat.toLowerCase()}?`,cols[ci],cols.filter((_,k)=>k!==ci),`${feat}: ${cols[ci]} → ${val}.`,
            [`This compares <b>${cols.map(esc).join(" vs ")}</b> on <b>${esc(feat)}</b>.`,td.slice(1).map((d,k)=>`${esc(cols[k])}: ${esc(d.textContent.trim())}`).join("<br>"),`So “${esc(val)}” is <b>${esc(cols[ci])}</b>.`],"Practice · from the comparison table"));});});});
    return P;
  }
  function conceptSet(src,n){
    const T=window.Tutor.toks,qa=T(src.q+" "+src.o[src.a]+" "+(src.e||""));const W=new Set(qa);
    const pool=pagePool().filter(x=>x.q!==src.q);
    const df={};pool.forEach(x=>{x._t=new Set(T(x.q+" "+x.o[x.a]+" "+(x.e||"")));x._t.forEach(w=>df[w]=(df[w]||0)+1);});
    pool.forEach(x=>{let s=0;W.forEach(w=>{if(x._t.has(w))s+=Math.log((pool.length+1)/((df[w]||0)+.5));});x._s=s/Math.log(x._t.size+6);});
    pool.sort((a,b)=>b._s-a._s);
    const out=[],per={};for(const x of pool){if(out.length>=n)break;per[x.tag]=(per[x.tag]||0)+1;if(per[x.tag]>6)continue;out.push(x);}
    return out;
  }
  function build(src){
    const g=gensFor(src);
    if(g.length){const out=[],seen=new Set();let i=0,guard=0;while(out.length<12&&guard++<200){const it=G[g[i++%g.length]]();if(!seen.has(it.q)&&it.o.length>=2){seen.add(it.q);out.push(it);}}return {items:out,kind:"formula"};}
    return {items:conceptSet(src,12),kind:"concept"};
  }
  /* ---------- overlay UI ---------- */
  const css=`.pr-ov{position:fixed;inset:0;z-index:60;background:rgba(10,10,12,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:max(16px,env(safe-area-inset-top,0px)) 16px 24px}
.pr-ov[hidden]{display:none}
.pr-box{width:min(820px,100%);background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:18px 20px;margin:auto 0;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.pr-head{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.pr-head h3{margin:0;font:800 1.3rem var(--display,inherit)}
.pr-sub{color:var(--muted);font-size:.9rem;margin:4px 0 10px}
.pr-card{border:1px solid var(--line);border-radius:16px;padding:18px;background:var(--bg)}
.pr-card .q{font:600 1.08rem var(--body,inherit);margin:12px 0 14px}
.pr-card .opts{display:grid;gap:8px}
.pr-card .opt{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;background:var(--paper);font-weight:500}
.pr-card .opt .L{flex:none;width:26px;height:26px;border-radius:7px;background:var(--code);font:600 .8rem/26px var(--mono,monospace);text-align:center}
.pr-card .opt.ok{background:var(--ok-soft);border-color:var(--ok)}.pr-card .opt.no{background:var(--bad-soft);border-color:var(--bad)}
.pr-card .opt:disabled{opacity:1;cursor:default}
.pr-card .why{margin-top:12px;border-radius:10px;padding:10px 12px}.pr-card .why.ok{background:var(--ok-soft)}.pr-card .why.no{background:var(--bad-soft)}
.pr-card .qhead{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center}
.pr-card .qtag{font:600 .76rem var(--body,inherit);background:var(--accent-soft);color:var(--accent);border-radius:99px;padding:4px 10px}
.pr-card .qpos{font:600 .78rem var(--mono,monospace);color:var(--muted)}
.pr-card .qnav{display:flex;justify-content:space-between;margin-top:16px}
.pr-bar{height:6px;background:var(--code);border-radius:99px;overflow:hidden;margin:6px 0 12px}.pr-bar i{display:block;height:100%;background:var(--teal);transition:width .3s}
.pr-done{text-align:center;padding:10px}.pr-done .big{font:800 2.4rem var(--display,inherit)}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  let ov,S=null;
  function ensure(){if(ov)return;ov=document.createElement("div");ov.className="pr-ov";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
    ov.innerHTML=`<div class="pr-box"><div class="pr-head"><h3>🔁 More practice</h3><div class="row" style="display:flex;gap:8px"><button type="button" class="btn pr-new">New set</button><button type="button" class="btn pr-x">✕ Close</button></div></div><div class="pr-sub"></div><div class="pr-bar"><i></i></div><div class="pr-card"></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector(".pr-x").onclick=close;ov.querySelector(".pr-new").onclick=()=>{if(S)start(S.src,S.srcBox,S.srcLabel);};
    ov.addEventListener("click",e=>{if(e.target===ov)close();});
    window.addEventListener("keydown",onKey,true);}
  function close(){if(ov)ov.hidden=true;}
  function onKey(e){if(!ov||ov.hidden)return;e.stopImmediatePropagation();
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const it=S.items[S.i];const k=e.key.toUpperCase();
    if(e.key==="Escape"){close();return;}
    let idx="1234".indexOf(k);if(idx<0)idx="ABCD".indexOf(k);
    if(k.length===1&&idx>=0&&it){const oi=S.ord[S.i][idx];if(oi!==undefined){pickOpt(oi);e.preventDefault();}}
    else if(e.key==="ArrowRight"||(e.key==="Enter"&&S.ans[S.i])){go(1);e.preventDefault();}else if(e.key==="ArrowLeft"){go(-1);e.preventDefault();}}
  function start(src,box,label){const b=build(src);
    S={src,srcBox:box,srcLabel:label,items:b.items,kind:b.kind,i:0,ans:{},ord:b.items.map(it=>shuffle(it.o.map((_,j)=>j)))};
    ov.querySelector(".pr-sub").innerHTML=b.kind==="formula"?`Same formula as ${esc(label)}, with fresh numbers. Tap <b>New set</b> for another batch.`:`Questions on the same idea as ${esc(label)}, from this bible's quiz, trap cards, triggers, flash cards and tables.`;
    render();}
  function render(){const card=ov.querySelector(".pr-card"),n=S.items.length;
    const done=Object.keys(S.ans).length,ok=Object.values(S.ans).filter(a=>a.ok).length;
    ov.querySelector(".pr-bar i").style.width=(done/n*100)+"%";
    if(S.i>=n){card.innerHTML=`<div class="pr-done"><div class="big">${ok} / ${n}</div><p>${ok===n?"Perfect. This idea is locked in.":ok>=n*.8?"Solid. Review the ones you missed, or take a new set.":"Worth another round: try New set, and use Please explain on the misses."}</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn pr-rev">← Review answers</button><button type="button" class="btn pri pr-again">New set</button></div></div>`;
      card.querySelector(".pr-rev").onclick=()=>{S.i=0;render();};card.querySelector(".pr-again").onclick=()=>start(S.src,S.srcBox,S.srcLabel);return;}
    const it=S.items[S.i],s=S.ans[S.i],L="ABCD";
    card.innerHTML=`<div class="qhead"><span class="qtag">${esc(it.tag)}</span><span class="qpos">P${S.i+1} · ${S.i+1} / ${n} · score ${ok}</span></div><div class="q">${esc(it.q)}</div>
    <div class="opts">${S.ord[S.i].map((oi,k)=>{let cl="";if(s){if(oi===it.a)cl=" ok";else if(oi===s.p)cl=" no";}return `<button type="button" class="btn opt${cl}" data-o="${oi}"${s?" disabled":""}><span class="L">${L[k]}</span><span>${esc(it.o[oi])}</span></button>`;}).join("")}</div>
    ${s?`<div class="why ${s.ok?"ok":"no"}"><b>${s.ok?"✓ Correct.":"✗ Not quite."}</b> ${esc(it.e||"")}</div>`:""}
    <div class="qnav"><button type="button" class="btn pq"${S.i===0?" disabled":""}>← Prev</button><button type="button" class="btn pri pn">${S.i===n-1?"See score":"Next"} →</button></div>`;
    card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>pickOpt(+b.dataset.o));
    card.querySelector(".pq").onclick=()=>go(-1);card.querySelector(".pn").onclick=()=>go(1);
    window.Tutor.attach(card,it,s,{practice:true,revisit:{label:"practice",onLeave:()=>{ov.hidden=true;},onBack:()=>{ov.hidden=false;}}});
  }
  function pickOpt(oi){if(S.ans[S.i])return;const it=S.items[S.i];S.ans[S.i]={p:oi,ok:oi===it.a};render();}
  function go(d){const k=S.i+d;if(k<0||k>S.items.length)return;S.i=k;render();ov.scrollTop=0;}
  window.Practice={build,gensFor,open(q,box){ensure();const qn=((box&&box.querySelector(".qpos"))||{}).textContent||"";const label=(qn.match(/Q\d+/)||["this question"])[0];start(q,box,label);ov.hidden=false;ov.querySelector(".pr-x").focus();}};
})();
