/* "More practice": 10–15 fresh questions on the same idea as a quiz question.
   Formula questions (CIDR math, route lookup, NACL order, NAT 55K, mesh count…) get freshly generated numbers.
   Concept questions get the closest questions from this bible's quiz plus questions built from its trap cards,
   triggers, flip cards and comparison rows. Every practice question has Please explain and Revisit. */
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
  const G={
    usable(){const n=ri(16,28),size=2**(32-n);
      return item(`How many usable IP addresses are in a /${n} subnet in AWS?`,fmt(size-5),[fmt(size),fmt(size-2),fmt(size-3),fmt(size-4)],
        `2^${32-n} = ${fmt(size)}, minus 5 reserved = ${fmt(size-5)}.`,
        [...sizeSteps(n,size).slice(0,2),"AWS always keeps <b>5</b> per subnet (network, router, DNS, future use, broadcast).",`So usable = ${fmt(size)} − 5 = <b>${fmt(size-5)}</b>.`]);},
    nextStart(){const {n,size,start}=block(18,28),nx=start+size;
      return item(`Subnet ${n2ip(start)}/${n} is followed right after by the next /${n} block. Where does that next block start?`,n2ip(nx),[n2ip(nx-1),n2ip(start+size/2),n2ip(nx+size),n2ip(start+256)],
        `Next start = start + size = ${n2ip(start)} + ${fmt(size)} = ${n2ip(nx)}.`,
        [...sizeSteps(n,size),"Rule: <b>next start = start + size</b>.",`${n2ip(start)} + ${fmt(size)} → <b>${n2ip(nx)}</b>.`]);},
    lastAddr(){const {n,size,start}=block(18,28),last=start+size-1;
      return item(`What's the last address of ${n2ip(start)}/${n}?`,n2ip(last),[n2ip(last+1),n2ip(start+size/2-1),n2ip(last-1),n2ip(start+255)],
        `Last = start + size − 1 = ${n2ip(last)}.`,
        [...sizeSteps(n,size),"Rule: <b>last = start + size − 1</b> (the next block starts one after it).",`${n2ip(start)} + ${fmt(size)} − 1 → <b>${n2ip(last)}</b>.`]);},
    split(){const p=ri(16,22),b=ri(1,5),k=2**b,np=p+b;
      return item(`You split a /${p} into ${k} equal subnets, each as big as possible. What prefix does each get?`,"/"+np,["/"+(np-1),"/"+(np+1),"/"+(p+k>32?np+2:p+k),"/"+(np+2)],
        `${k} = 2^${b}, so add ${b} bits: /${p} → /${np}.`,
        ["Each +1 on the slash cuts a block in half: 1 → 2 pieces, +2 → 4, +3 → 8…",`You need ${k} pieces, and ${k} = 2<sup>${b}</sup>, so add <b>${b} bits</b>.`,`/${p} + ${b} = <b>/${np}</b>.`]);},
    howMany(){const p=ri(16,22),m=ri(p+2,Math.min(p+8,28)),c=2**(m-p);
      return item(`How many /${m} subnets fit inside a /${p}?`,fmt(c),[fmt(c/2),fmt(c*2),fmt(m-p),fmt(c-5)],
        `2^(${m}−${p}) = ${fmt(c)}.`,
        [`Going from /${p} to /${m} adds ${m-p} bits.`,"Each added bit doubles the number of pieces.",`2<sup>${m-p}</sup> = <b>${fmt(c)}</b> subnets.`]);},
    valid(){const n=ri(25,28),size=2**(32-n),good=Math.random()<.4;let o4=size*ri(1,Math.floor(256/size)-2);if(!good)o4+=ri(1,size-1);
      const c3=ri(0,40),lo=Math.floor(o4/size)*size,hi=lo+size;
      const ok=o4%size===0;const noTxt=`No, a /${n} must start on a multiple of ${size} (e.g. .${lo} or .${hi})`;
      return item(`Is 10.0.${c3}.${o4}/${n} a valid subnet CIDR?`,ok?"Yes":noTxt,ok?[`No, a /${n} must start on a multiple of ${size}`,"Only in a /16 VPC","Only for IPv6"]:["Yes","Only in a /16 VPC","Only for IPv6"],
        ok?`${o4} is a multiple of ${size}, so it's valid.`:`${o4} isn't a multiple of ${size}.`,
        [`A /${n} has 2<sup>${32-n}</sup> = <b>${size} addresses</b>.`,`Blocks sit on fixed slots that are multiples of the size: 0, ${size}, ${size*2}, ${size*3}…`,ok?`${o4} = ${size} × ${o4/size}, so it's on a slot: <b>valid</b>.`:`${o4} falls between ${lo} and ${hi}, not on a slot: <b>invalid</b>.`]);},
    reserved(){const n=pick([24,25,26,27,28]),size=2**(32-n),c3=ri(0,60),st=size*ri(0,Math.floor(256/size)-1),base=ip2n(`10.0.${c3}.${st}`);
      const roles=[["the Amazon DNS server",2],["the VPC router",1],["reserved for future use",3],["the network address",0],["the broadcast (last) address",size-1]];const [rname,off]=pick(roles);
      const all=[0,1,2,3,size-1].map(x=>n2ip(base+x));
      return item(`In subnet ${n2ip(base)}/${n}, which address is ${rname}?`,n2ip(base+off),shuffle(all.filter(x=>x!==n2ip(base+off))),
        `Base + ${off===size-1?"last":off}.`,
        [`The subnet starts at ${n2ip(base)} (the "base").`,"AWS keeps base + 0 (network), + 1 (router), + 2 (DNS), + 3 (future) and the last address (broadcast).",`So ${rname} is <b>${n2ip(base+off)}</b>.`]);},
    overlap(){const a2=ri(0,9),A=`10.${a2}.0.0/16`,inside=Math.random()<.5;const B=inside?`10.${a2}.${ri(1,254)}.0/24`:`10.${a2+ri(1,5)}.${ri(0,254)}.0/24`;
      return item(`VPC-A is ${A}. Does ${B} overlap it?`,inside?"Yes, it's inside A's range":"No, they don't overlap",[inside?"No, they don't overlap":"Yes, it's inside A's range","Only if both are in the same AZ","Only for IPv6"],
        `${A} covers 10.${a2}.0.0–10.${a2}.255.255.`,
        [`A /16 locks the first two numbers. ${A} covers <b>10.${a2}.0.0 to 10.${a2}.255.255</b>.`,`${B} starts with 10.${B.split(".")[1]}.`,inside?"Same first two numbers, so it's <b>inside A: overlap</b>.":"Different second number, so it's <b>outside A: no overlap</b>."]);},
    lpm(){const a2=ri(0,9),c3=ri(1,200),tgt=pick(["eni-fw","pcx-22","vgw-1"]);const routes=[[`10.${a2}.0.0/16`,"local"],[`10.${a2}.${c3}.0/24`,tgt],["0.0.0.0/0","nat-33"]];
      const kind=pick(["sub","vpc","out"]);const dst=kind==="sub"?`10.${a2}.${c3}.${ri(4,250)}`:kind==="vpc"?`10.${a2}.${(c3+ri(1,50))%255}.${ri(4,250)}`:`${pick([52,3,54,142])}.${ri(1,250)}.${ri(1,250)}.${ri(1,250)}`;
      const win=kind==="sub"?tgt:kind==="vpc"?"local":"nat-33";
      const tbl=routes.map(r=>`<code>${r[0]} → ${r[1]}</code>`).join(", ");
      return item(`Routes: ${routes.map(r=>r[0]+" → "+r[1]).join(", ")}. Traffic to ${dst} goes where?`,win,["local",tgt,"nat-33","Dropped"],
        "Longest (most specific) matching prefix wins.",
        [`The table: ${tbl}.`,`Which rows contain ${dst}? ${kind==="sub"?"All three":kind==="vpc"?"The /16 and the /0":"Only the /0"}.`,"Rule: the <b>most specific</b> match wins (biggest number after the slash).",`So it goes to <b>${win}</b>.`]);},
    nacl(){const bad=`203.0.113.${ri(2,250)}`,port=pick([22,80,443]);const denyFirst=Math.random()<.5;
      const rules=denyFirst?[[90,"DENY",`203.0.113.0/24`],[100,"ALLOW","0.0.0.0/0"]]:[[100,"ALLOW","0.0.0.0/0"],[200,"DENY","203.0.113.0/24"]];
      const src=Math.random()<.7?bad:`198.51.100.${ri(2,250)}`;const hit=rules.find(r=>r[2]==="0.0.0.0/0"||src.startsWith("203.0.113."));
      const ans=`${hit[1]==="ALLOW"?"Allowed":"Denied"} by rule ${hit[0]}`;
      return item(`A NACL has rule ${rules.map(r=>`${r[0]} ${r[1]} port ${port} from ${r[2]}`).join(" and rule ")}. Traffic from ${src} on port ${port}?`,ans,
        [`${hit[1]==="ALLOW"?"Denied":"Allowed"} by rule ${hit[0]}`,...rules.filter(r=>r!==hit).map(r=>`${r[1]==="ALLOW"?"Allowed":"Denied"} by rule ${r[0]}`),"Denied by the * rule","Depends on the security group"],
        "Lowest rule number first; first match wins.",
        ["NACL rules are checked from the <b>lowest number</b> up, and the <b>first match decides</b>.",`Rule ${rules[0][0]} covers ${rules[0][2]}. Does ${src} fall in it? ${rules[0]===hit?"Yes.":"No, so move on."}`,`So the decision comes from rule ${hit[0]}: <b>${ans.toLowerCase()}</b>.`]);},
    mesh(){const n=ri(3,15),c=n*(n-1)/2;
      return item(`How many peering connections does a full mesh of ${n} VPCs need?`,fmt(c),[fmt(n*(n-1)),fmt(n),fmt(n-1),fmt(c+n)],
        `n(n−1)/2 = ${n}×${n-1}/2 = ${c}.`,
        [`Each of the ${n} VPCs connects to the other ${n-1}: ${n} × ${n-1} = ${n*(n-1)}.`,"But that counts every connection twice (A–B and B–A).",`So divide by 2: <b>${c}</b>. (A Transit Gateway would need just ${n} attachments.)`]);},
    nat55(){const per=55000,ips=ri(2,16),c=per*(ips-1)+ri(1000,54000);const need=Math.ceil(c/per);
      return item(`An app needs ${fmt(c)} simultaneous connections to one API endpoint through NAT. How many NAT IP addresses are needed in total?`,fmt(need),[fmt(need-1),fmt(need+1),fmt(Math.ceil(c/65535)),fmt(1)],
        `Each IP holds 55,000 per destination: ⌈${fmt(c)} ÷ 55,000⌉ = ${need}.${need>8?" More than 8 means spreading across several NAT Gateways.":""}`,
        ["Each NAT IP can hold <b>55,000</b> simultaneous connections to one destination (same IP + port + protocol).",`${fmt(c)} ÷ 55,000 = ${(c/per).toFixed(2)}.`,`Round up: you need <b>${need}</b> IPs.${need>8?" A zonal NAT holds at most 8, so split across NAT Gateways.":""}`]);},
    vpn(){const g=ri(4,40)/2,t=Math.ceil(g/1.25);
      return item(`You need about ${g} Gbps over Site-to-Site VPN. At ~1.25 Gbps per tunnel with ECMP on a Transit Gateway, how many active tunnels?`,String(t),[String(t-1),String(t+1),String(Math.ceil(g)),String(2)],
        `⌈${g} ÷ 1.25⌉ = ${t}.`,
        ["One VPN tunnel carries about <b>1.25 Gbps</b>.",`${g} ÷ 1.25 = ${(g/1.25).toFixed(2)}.`,`Round up: <b>${t}</b> tunnels, spread with ECMP on a Transit Gateway.`]);},
    ipcost(){const n=ri(2,40),m=n*0.005*730;
      return item(`You keep ${n} public IPv4 addresses for a full month (730 hours) at $0.005 per IP-hour. Roughly what does that cost?`,"$"+m.toFixed(2),["$"+(m/2).toFixed(2),"$"+(m*2).toFixed(2),"$0.00","$"+(n*0.005).toFixed(2)],
        `${n} × $0.005 × 730 = $${m.toFixed(2)}.`,
        ["Every public IPv4 address is billed per hour, attached or idle.",`One IP for a month: $0.005 × 730 = <b>$3.65</b>.`,`${n} IPs: ${n} × $3.65 = <b>$${m.toFixed(2)}</b>.`]);},
    transfer(){const tb=pick([10,20,50,100,200]),g=pick([1,2,5,10]),d=tb/(g*10.8);
      return item(`About how long does it take to move ${tb} TB over a fully used ${g} Gbps link?`,d<1?`About ${(d*24).toFixed(0)} hours`:`About ${d.toFixed(1)} days`,[`About ${(d*8).toFixed(1)} days`,`About ${(d/8).toFixed(1)} days`,`About ${(d*3).toFixed(1)} days`,`About ${(tb/g).toFixed(0)} days`],
        "1 Gbps moves about 10.8 TB per day.",
        ["Rule of thumb: <b>1 Gbps ≈ 10.8 TB per day</b> at full speed.",`So ${g} Gbps ≈ ${(g*10.8).toFixed(1)} TB per day.`,`${tb} ÷ ${(g*10.8).toFixed(1)} = <b>${d.toFixed(1)} days</b>${d<1?` (≈ ${(d*24).toFixed(0)} hours)`:""}.`]);}
  };
  /* which formula generators fit a question */
  function gensFor(q){const qq=q.q.toLowerCase(),t=(q.q+" "+q.o[q.a]+" "+(q.e||"")).toLowerCase(),cidr=/\d+\.\d+\.\d+\.\d+\/\d+|\/\d\d\b/.test(qq),g=[];
    if(/usable/.test(qq))g.push("usable","howMany","split");
    if(cidr&&/\b(last|next|end|start)\b/.test(qq))g.push("lastAddr","nextStart");
    if(/split .*into \d+|into \d+ equal|what prefix/.test(qq))g.push("split","howMany");
    if(/valid subnet/.test(qq))g.push("valid");
    if(/reserve|dns address|where is the amazon|router|which address/.test(qq))g.push("reserved");
    if(/overlap/.test(qq)&&cidr)g.push("overlap");
    if(/goes where|two routes match|where does s3 traffic go/.test(qq))g.push("lpm");
    if(/nacl/.test(qq)&&/rule \d+/.test(qq))g.push("nacl");
    if(/full mesh/.test(qq))g.push("mesh");
    if(/55,000|55k|simultaneous connections/.test(qq))g.push("nat55");
    if(/1\.25 gbps|per tunnel|more than .*gbps/.test(qq))g.push("vpn");
    if(/(billed|charge)/.test(qq)&&/ipv4/.test(qq))g.push("ipcost");
    if(/\btb\b|how long .*transfer/.test(qq))g.push("transfer");
    return [...new Set(g)];
  }
  /* concept pool: this bible's quiz questions + questions built from the page */
  function pagePool(){
    const P=[];const secName=el=>{const s=el.closest("section.ch");return s?(s.querySelector("h2")||{}).textContent||"":"";};
    const quiz=window.D?(window.D.quiz||[]).concat(window.BANK||[]):(typeof QB!=="undefined"?QB:[]);
    quiz.forEach(q=>P.push({q:q.q,o:q.o.slice(),a:q.a,e:q.e,tag:"Practice · from this bible's quiz"}));
    const trg=[...document.querySelectorAll(".trg details")].map(d=>({w:d.querySelector("summary").textContent.trim(),t:d.querySelector("p").textContent.replace(/^→\s*/,"").trim()}));
    trg.forEach((x,i)=>{const others=shuffle(trg.filter((_,j)=>j!==i)).slice(0,3).map(y=>y.t);if(others.length<2)return;
      P.push(item(`Exam trigger: the question says ${x.w}. What should you think of?`,x.t,others,`${x.w} → ${x.t}.`,
        ["Exam questions hide the answer in a key phrase.",`The phrase here is ${esc(x.w)}.`,`That phrase points to <b>${esc(x.t)}</b>.`],"Practice · from exam triggers"));});
    document.querySelectorAll(".trap").forEach(b=>{const claim=b.querySelector(".q").textContent.trim(),a=b.querySelector(".a"),txt=a.textContent.trim(),isF=/^(false|wrong)/i.test(txt);
      P.push(item(`True or false: ${claim}`,isF?"False":"True",[isF?"True":"False"],txt,
        [`Read the claim carefully: “${esc(claim)}”.`,"Trap claims usually swap one detail (a place, a number, a direction).",a.innerHTML],"Practice · from trap cards"));});
    const flips=[...document.querySelectorAll(".flip")].map(f=>({lab:(f.querySelector(".lab")||{}).textContent||"",big:((f.querySelector(".big")||{}).textContent||"").trim(),unit:(f.querySelectorAll(".fa .hint")[1]||{}).textContent||"",back:(f.querySelector(".ba")||{}).innerHTML||""}));
    flips.forEach((x,i)=>{if(!x.big||!x.lab)return;const others=shuffle(flips.filter((_,j)=>j!==i&&_.big&&_.big!==x.big)).slice(0,3).map(y=>y.big);if(others.length<2)return;
      P.push(item(`${x.lab}: which number is it?`,x.big,others,`${x.lab}: ${x.big} ${x.unit}.`,
        [`This is about: <b>${esc(x.lab)}</b>.`,x.back,`So the number is <b>${esc(x.big)}</b> ${esc(x.unit)}.`],"Practice · from the numbers wall"));});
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
    ov.querySelector(".pr-sub").innerHTML=b.kind==="formula"?`Same formula as ${esc(label)}, with fresh numbers. Tap <b>New set</b> for another batch.`:`Questions on the same idea as ${esc(label)}, from this bible's quiz, trap cards, triggers, numbers and tables.`;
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
