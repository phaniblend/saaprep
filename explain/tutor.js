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
.tutp .fin-ok{color:var(--ok)}.tutp .fin-no{color:var(--bad)}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const open={}; // key -> current step index
  function steps(q,s){
    const k=hash(q.q);let L=window.EXPLAIN[k];
    if(!L)L=["Let's slow down and read what the question really asks: "+esc(q.q),q.e?esc(q.e):"Think about which option fits every word of the question."];
    L=L.slice();
    if(s){const ans=q.o[q.a];L.push(s.ok?`<b class="fin-ok">✓ The answer is “${esc(ans)}”.</b> You picked it. Nice.`:`<b class="fin-no">The answer is “${esc(ans)}”.</b> You picked “${esc(q.o[s.p])}”. Now you know why that one doesn't fit.`);}
    else L.push("Your turn: pick the option that matches what we just worked out. (After you answer, this last step will confirm it.)");
    return L;
  }
  window.Tutor={hash,attach(box,q,s){
    const nav=box.querySelector(".qnav");if(!nav)return;
    const k=hash(q.q);const wrap=document.createElement("div");wrap.className="tut";
    wrap.innerHTML=`<button type="button" class="btn tutb">🧑‍🏫 Please explain</button><div class="tutp" hidden aria-live="polite"></div>`;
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
