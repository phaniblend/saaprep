/* "Please explain" tutor: one tiny step per click. Lessons live in window.EXPLAIN keyed by a hash of the question text. */
(function(){
  window.EXPLAIN=window.EXPLAIN||{};
  function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36);}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const css=`.tut{margin-top:14px}.tut [hidden]{display:none!important}
.tutb{display:inline-flex;gap:8px;align-items:center}
.tutp{margin-top:10px;border:1px solid var(--line);border-left:4px solid var(--teal);border-radius:12px;background:var(--paper);padding:14px 16px}
.tutp .tn{font:600 .72rem var(--mono,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--teal)}
.tutp .ts{font-size:1.02rem;line-height:1.6;margin:6px 0 12px;max-width:68ch}
.tutp .tdots{display:flex;gap:4px;margin:8px 0 10px}.tutp .tdots i{flex:1;height:4px;border-radius:99px;background:var(--line)}.tutp .tdots i.on{background:var(--teal)}
.tutp .trow{display:flex;gap:8px;flex-wrap:wrap}
.tut .trow0{display:flex;gap:8px;flex-wrap:wrap}
.revisit-hl{outline:3px solid var(--accent);outline-offset:4px;border-radius:10px;animation:rvp 1.2s ease 2}
@keyframes rvp{50%{outline-color:transparent}}
.rv-back{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:50;box-shadow:0 6px 20px rgba(0,0,0,.18)}
.tutp .fin-ok{color:var(--ok)}.tutp .fin-no{color:var(--bad)}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const open={}; // key -> current step index
  function steps(q,s){
    const k=hash(q.q);let L=q.steps||window.EXPLAIN[k];
    if(!L)L=["Let's slow down and read what the question really asks: "+esc(q.q),q.e?esc(q.e):"Think about which option fits every word of the question."];
    L=L.slice();
    if(s){const ans=q.o[q.a];L.push(s.ok?`<b class="fin-ok">✓ The answer is “${esc(ans)}”.</b> You picked it. Nice.`:`<b class="fin-no">The answer is “${esc(ans)}”.</b> You picked “${esc(q.o[s.p])}”. Now you know why that one doesn't fit.`);}
    else L.push("Your turn: pick the option that matches what we just worked out. (After you answer, this last step will confirm it.)");
    return L;
  }

  /* ---- Revisit: find the reference passage on this page that best matches the question ---- */
  const STOP=new Set("a an the and or of to in on for is are be it its this that what which who how why does do can you your with by from as at not no yes one each any all into than then there their they them use used using will would should must only also more most when where after before about over under via per same other another these those such just like get gets".split(" "));
  const stem=w=>w.replace(/(ing|ed|es|s)$/,"");
  const toks=t=>String(t).toLowerCase().replace(/<[^>]+>/g," ").replace(/[^a-z0-9./:-]+/g," ").split(/\s+/).map(w=>w.replace(/^[.:-]+|[.:-]+$/g,"")).filter(w=>w.length>1&&!STOP.has(w)).map(stem);
  let IDX=null;
  function index(){
    const sel="li, .trap, .trg details, .flip, .cmp tbody tr, .panel, .callout, section.ch > p, .jtext, .mcard";
    const els=[...document.querySelectorAll("section.ch")].filter(s=>!s.querySelector(".qcard,#qCard")).flatMap(sec=>[...sec.querySelectorAll(sel)].map(el=>({el,sec})))
      .filter(o=>!o.el.closest(".src")&&!(o.el.tagName==="LI"&&o.el.closest(".trap,.flip")));
    const docs=els.map(o=>{const t=toks(o.el.textContent);return Object.assign(o,{t:new Set(t),n:t.length});}).filter(o=>o.n>2);
    const df={};docs.forEach(d=>d.t.forEach(w=>df[w]=(df[w]||0)+1));
    const N=docs.length;IDX={docs,idf:w=>Math.log((N+1)/((df[w]||0)+0.5))};return IDX;
  }
  function best(q){
    const I=IDX||index();const qa=toks(q.q),an=toks(q.o[q.a]),ex=toks(q.e||"");
    const W={};qa.forEach(w=>W[w]=Math.max(W[w]||0,1));an.forEach(w=>W[w]=Math.max(W[w]||0,1.6));ex.forEach(w=>W[w]=Math.max(W[w]||0,1.2));
    let top=null,ts=0;
    I.docs.forEach(d=>{let s=0;for(const w in W)if(d.t.has(w))s+=W[w]*I.idf(w);s=s/Math.log(d.n+6);if(s>ts){ts=s;top=d;}});
    return top;
  }
  let backBtn=null;
  function revisit(q,box,opt){opt=opt||{};
    const hit=best(q);if(!hit)return;
    const el=hit.el;
    let p=el.closest("details");if(p)p.open=true;if(el.tagName==="DETAILS")el.open=true;
    if(el.classList.contains("flip"))el.classList.add("f");if(el.classList.contains("trap"))el.classList.add("open");
    el.scrollIntoView({behavior:"smooth",block:"center"});
    el.classList.remove("revisit-hl");void el.offsetWidth;el.classList.add("revisit-hl");setTimeout(()=>el.classList.remove("revisit-hl"),2600);
    const num=(hit.sec.querySelector(".num")||{}).textContent||"";const h=(hit.sec.querySelector("h2")||{}).textContent||"";
    if(!backBtn){backBtn=document.createElement("button");backBtn.type="button";backBtn.className="btn pri rv-back";document.body.appendChild(backBtn);}
    const qn=(box.querySelector(".qpos")||{}).textContent||"";const label=opt.label||(qn.match(/Q\d+/)||["the quiz"])[0];if(opt.onLeave)opt.onLeave();
    backBtn.textContent="↩ Back to "+label;backBtn.title=(num+" · "+h).trim();backBtn.hidden=false;
    backBtn.onclick=()=>{backBtn.hidden=true;if(opt.onBack)opt.onBack();else box.scrollIntoView({behavior:"smooth",block:"center"});};
  }
  window.Tutor={hash,best,toks,revisit,attach(box,q,s,opt){opt=opt||{};
    const nav=box.querySelector(".qnav");if(!nav)return;
    const k=hash(q.q);const wrap=document.createElement("div");wrap.className="tut";
    wrap.innerHTML=`<div class="trow0"><button type="button" class="btn tutb">🧑‍🏫 Please explain</button><button type="button" class="btn rvb" title="Jump to the part of this bible that teaches this">📖 Revisit</button>${!opt.practice&&window.Practice?'<button type="button" class="btn prb" title="10–15 more questions on this same idea">🔁 More practice</button>':""}</div><div class="tutp" hidden aria-live="polite"></div>`;
    wrap.querySelector(".rvb").onclick=()=>revisit(q,box,opt.revisit);const pb=wrap.querySelector(".prb");if(pb)pb.onclick=()=>window.Practice.open(q,box);
    nav.parentNode.insertBefore(wrap,nav);
    const p=wrap.querySelector(".tutp"),b=wrap.querySelector(".tutb");
    function draw(){const L=steps(q,s);let i=Math.min(open[k],L.length-1);open[k]=i;
      p.hidden=false;b.hidden=true;
      p.innerHTML=`<div class="tn">Tiny step ${i+1} of ${L.length}</div><div class="tdots">${L.map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</div><div class="ts">${L[i]}</div>
      <div class="trow">${i>0?'<button type="button" class="btn tb">← Back</button>':""}${i<L.length-1?'<button type="button" class="btn pri tf">Next tiny step →</button>':""}<button type="button" class="btn tc">${i<L.length-1?"Close":"Got it ✓"}</button></div>`;
      const f=p.querySelector(".tf"),bk=p.querySelector(".tb");
      if(f)f.onclick=()=>{open[k]++;draw();};if(bk)bk.onclick=()=>{open[k]--;draw();};
      p.querySelector(".tc").onclick=()=>{delete open[k];p.hidden=true;b.hidden=false;};}
    b.onclick=()=>{open[k]=0;draw();};
    if(open[k]!=null){if(s)open[k]=steps(q,s).length-1;draw();}
  }};
})();
