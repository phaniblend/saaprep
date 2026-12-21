/* Code lab: Monaco editor + sandboxed live preview (React 18 + Babel in an iframe) + auto-graded tests.
   A lab chapter looks like:
   {type:"lab", title, sub, challenges:[{id, title, level, brief, mode:"app"|"js", libs:["router"], starter, solution, hints:[], tests:[{n, f:async t=>{...}}]}]}
   mode "app": the module's default export (or App) is rendered into #root. Before every test the app is mounted fresh.
   mode "js":  nothing is rendered; tests call the module's exports through t.mod.
   Test helpers (t): $, $$, text(sel?), byText(txt, sel?), button(label), click(elOrSel), type(elOrSel, value), waitFor(fn, ms),
   sleep(ms), assert(cond, msg), eq(actual, expected, msg), mod, fetchLog, logs (every console message since Run), mockFetch(fn), json(data, {status, delay}), remount(). */
(function(){
const CDN="https://cdn.jsdelivr.net/npm/";
const MONACO=CDN+"monaco-editor@0.52.2/min/vs";
const LIBS={
  base:[CDN+"react@18.3.1/umd/react.development.js",CDN+"react-dom@18.3.1/umd/react-dom.development.js",CDN+"@babel/standalone@7.26.4/babel.min.js"],
  router:[CDN+"@remix-run/router@1.21.0/dist/router.umd.min.js",CDN+"react-router@6.28.0/dist/umd/react-router.production.min.js",CDN+"react-router-dom@6.28.0/dist/umd/react-router-dom.production.min.js"]
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;};

/* ---------- the code that runs inside the sandbox iframe ---------- */
function RUNNER(){
  const send=(type,data)=>parent.postMessage({__lab:1,type,data},"*");
  const fmt=v=>{try{if(typeof v==="string")return v;if(v instanceof Error)return v.name+": "+v.message;if(typeof Element!=="undefined"&&v instanceof Element)return v.outerHTML.slice(0,300);if(typeof v==="function")return "ƒ "+(v.name||"anonymous")+"()";if(v===undefined)return "undefined";return JSON.stringify(v,null,2);}catch(e){return String(v);}};
  const format=a=>{if(typeof a[0]==="string"&&/%[sdoOic]/.test(a[0])){let i=1;const s=a[0].replace(/%[sdoOic]/g,m=>m==="%c"?(i++,""):fmt(a[i++]));return [s].concat(a.slice(i)).map(fmt).join(" ");}return a.map(fmt).join(" ");};
  const logs=[];
  ["log","info","warn","error"].forEach(k=>{const o=console[k];console[k]=function(...a){o.apply(console,a);const text=format(a);logs.push({level:k,text});send("console",{level:k,text});};});
  addEventListener("error",e=>send("console",{level:"error",text:(e.error&&e.error.message)||e.message}));
  addEventListener("unhandledrejection",e=>send("console",{level:"error",text:"Unhandled promise rejection: "+fmt(e.reason)}));
  const realFetch=fetch.bind(window),fetchLog=[];let fetchImpl=null;
  window.fetch=function(input,init){const url=typeof input==="string"?input:(input&&input.url)||String(input);fetchLog.push({url,init});return fetchImpl?fetchImpl(url,init,realFetch):realFetch(input,init);};
  let mod=null,root=null,mode="app";
  function req(name){
    if(name==="react")return React;
    if(name==="react-dom"||name==="react-dom/client")return ReactDOM;
    if(name==="react-router-dom"||name==="react-router"){if(!window.ReactRouterDOM)throw new Error("react-router-dom isn't loaded in this challenge.");return Object.assign({},window.ReactRouterDOM,{BrowserRouter:window.ReactRouterDOM.MemoryRouter});}
    if(/\.css$/.test(name))return {};
    throw new Error('Module "'+name+'" isn\'t available in the lab. You can import from react, react-dom and react-router-dom.');
  }
  class Boundary extends React.Component{constructor(p){super(p);this.state={err:null};}
    static getDerivedStateFromError(err){return {err};}
    render(){return this.state.err?React.createElement("pre",{style:{color:"#c0392b",whiteSpace:"pre-wrap",font:"13px monospace"}},"Your component crashed while rendering:\n\n"+this.state.err.message):this.props.children;}}
  function Comp(){const C=mod&&(mod.default||mod.App);return C;}
  function mount(){const C=Comp();if(!C)throw new Error("Nothing to render: export your component, e.g. export default function App() {…}");
    if(root)root.unmount();const el=document.getElementById("root");el.innerHTML="";root=ReactDOM.createRoot(el);
    ReactDOM.flushSync(()=>root.render(React.createElement(Boundary,null,React.createElement(C))));}
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const pick=x=>{const el=typeof x==="string"?document.querySelector(x):x;if(!el)throw new Error("Couldn't find "+(typeof x==="string"?x:"that element")+" on the page.");return el;};
  const t={
    $:s=>document.querySelector(s),$$:s=>[...document.querySelectorAll(s)],
    text:s=>((s?document.querySelector(s):document.getElementById("root"))||{textContent:""}).textContent,
    byText(txt,sel){const re=txt instanceof RegExp?txt:null;return [...document.querySelectorAll(sel||"body *")].filter(e=>{const s=e.textContent.trim();return re?re.test(s):s===txt;}).pop()||null;},
    button(label){const re=label instanceof RegExp?new RegExp(label.source,label.flags.replace("i","")+"i"):new RegExp(label,"i");return [...document.querySelectorAll("button,a,[role=button],input[type=submit]")].find(b=>re.test((b.textContent||b.value||"").trim()))||null;},
    sleep,
    async waitFor(fn,ms=4000){const t0=Date.now();let last;while(Date.now()-t0<ms){try{const v=await fn();if(v)return v;}catch(e){last=e;}await sleep(40);}throw last||new Error("Timed out waiting ("+ms/1000+"s).");},
    async click(x){pick(x).click();await sleep(30);},
    async type(x,value){const el=pick(x);const P=el.tagName==="TEXTAREA"?HTMLTextAreaElement:el.tagName==="SELECT"?HTMLSelectElement:HTMLInputElement;
      Object.getOwnPropertyDescriptor(P.prototype,"value").set.call(el,value);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));await sleep(30);},
    assert(c,msg){if(!c)throw new Error(msg||"Check failed.");},
    eq(a,b,msg){const A=JSON.stringify(a),B=JSON.stringify(b);if(A!==B)throw new Error((msg?msg+" ":"")+"Expected "+B+" but got "+A+".");},
    get mod(){return mod;},fetchLog,logs,
    mockFetch(fn){fetchImpl=fn;},
    json(data,o){o=o||{};return sleep(o.delay||0).then(()=>new Response(JSON.stringify(data),{status:o.status||200,headers:{"Content-Type":"application/json"}}));},
    async remount(){fetchLog.length=0;mount();await sleep(20);}
  };
  async function runTests(tests){const out=[];
    for(const x of tests){fetchImpl=null;fetchLog.length=0;let ok=true,err="";
      try{if(mode==="app")mount();const fn=(0,eval)("("+x.f+")");
        await Promise.race([Promise.resolve().then(()=>fn(t)),sleep(8000).then(()=>{throw new Error("Test timed out after 8s.");})]);}
      catch(e){ok=false;err=(e&&e.message)||String(e);}
      out.push({n:x.n,ok,err});}
    fetchImpl=null;if(mode==="app"){try{mount();}catch(e){}}
    send("results",out);}
  addEventListener("message",async e=>{const m=e.data;if(!m||m.__lab!==2)return;mode=m.mode||"app";
    let js;try{js=Babel.transform(m.code,{presets:[["react",{runtime:"classic"}]],plugins:["transform-modules-commonjs"],filename:"App.jsx",sourceType:"module"}).code;}
    catch(err){send("compile",{ok:false,err:String(err.message||err).replace(/^\/?App\.jsx:\s*/,"")});return;}
    const module={exports:{}};
    try{new Function("require","module","exports","React",js)(req,module,module.exports,React);mod=module.exports;
      if(mode==="app")mount();send("compile",{ok:true});}
    catch(err){send("compile",{ok:false,err:err.message||String(err)});if(m.runTests)send("results",m.tests.map(x=>({n:x.n,ok:false,err:"Your code threw before the tests could run: "+(err.message||err)})));return;}
    if(m.runTests)runTests(m.tests);});
  send("ready");
}
function srcdoc(libs){
  const urls=LIBS.base.concat(...(libs||[]).map(l=>LIBS[l]||[]));
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;margin:14px;color:#1b1d22;background:#fff}table{border-collapse:collapse}td,th{border:1px solid #d5d5d5;padding:4px 8px;text-align:left}th{background:#f3f3f3}button{font:inherit;padding:4px 10px;cursor:pointer}input,select,textarea{font:inherit;padding:4px 6px}.card{border:1px solid #ddd;border-radius:10px;padding:10px 12px;margin:6px 0}.active{font-weight:700}.done{text-decoration:line-through;color:#888}a{color:#087ea4}.error{color:#c0392b}</style>
${urls.map(u=>`<script src="${u}" onerror="parent.postMessage({__lab:1,type:'libfail',data:'${u}'},'*')"><\/script>`).join("")}
</head><body><div id="root"></div><script>(${RUNNER.toString()})();<\/script></body></html>`;
}

/* ---------- Monaco (loaded once, lazily) ---------- */
let monacoP=null;
function loadMonaco(){if(monacoP)return monacoP;
  monacoP=new Promise((res,rej)=>{const timer=setTimeout(()=>rej(new Error("timeout")),15000);
    window.MonacoEnvironment={getWorkerUrl:()=>"data:text/javascript;charset=utf-8,"+encodeURIComponent(`self.MonacoEnvironment={baseUrl:'${MONACO.replace(/vs$/,"")}'};importScripts('${MONACO}/base/worker/workerMain.js');`)};
    const s=document.createElement("script");s.src=MONACO+"/loader.js";
    s.onload=()=>{window.require.config({paths:{vs:MONACO}});window.require(["vs/editor/editor.main"],()=>{clearTimeout(timer);const m=window.monaco,ts=m.languages.typescript;
      ts.javascriptDefaults.setCompilerOptions({jsx:ts.JsxEmit.React,allowJs:true,allowNonTsExtensions:true,target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.NodeJs});
      ts.javascriptDefaults.setDiagnosticsOptions({noSemanticValidation:true,noSyntaxValidation:false});
      res(m);},e=>{clearTimeout(timer);rej(e);});};
    s.onerror=()=>{clearTimeout(timer);rej(new Error("Monaco failed to load"));};document.head.appendChild(s);});
  return monacoP;}
function textareaEditor(host,onRun,onTest){host.innerHTML=`<textarea spellcheck="false" aria-label="Code editor"></textarea>`;const ta=host.querySelector("textarea");
  ta.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const a=ta.selectionStart,b=ta.selectionEnd;ta.value=ta.value.slice(0,a)+"  "+ta.value.slice(b);ta.selectionStart=ta.selectionEnd=a+2;ta.dispatchEvent(new Event("input"));}
    if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();e.shiftKey?onTest():onRun();}});
  return {get:()=>ta.value,set:v=>{ta.value=v;},onChange:f=>ta.addEventListener("input",f),fallback:true};}

/* ---------- one lab chapter ---------- */
function mount(c,el,code){
  const KEY="rbible-"+code+"-lab-v1";let store={};try{store=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}};
  const CH=c.challenges;let cur=0,ed=null,frame=null,results={},hintN=0,saveT=0,shown=null;
  el.classList.add("codelab");
  el.innerHTML=`<div class="ltabs" role="tablist"></div><div class="lbrief"></div>
  <div class="lgrid"><div class="ledit"><div class="lload">Loading editor…</div></div>
  <div class="lout"><div class="lotabs" role="tablist"><button type="button" data-p="prev" aria-selected="true">Preview</button><button type="button" data-p="cons" aria-selected="false">Console<span class="cnt">0</span></button><button type="button" data-p="res" aria-selected="false">Tests</button></div>
  <div class="lpane"><div data-v="prev"></div><div data-v="cons" class="lcons" hidden></div><div data-v="res" class="lres" hidden><p class="lstatus">Click <b>Run tests</b> to check your code.</p></div></div></div></div>
  <div class="lbar"><button type="button" class="btn pri lrun">▶ Run</button><button type="button" class="btn ltest">✓ Run tests</button><button type="button" class="btn lhintb">💡 Hint</button><button type="button" class="btn lsol">👀 Solution</button><span class="sp"></span><span class="lstatus lst"></span><button type="button" class="btn lreset">Reset code</button></div>
  <div class="lhint"></div><p class="src" style="margin-top:8px"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> runs the tests · your code saves in this browser · the preview runs React 18 in a sandbox; <code>fetch</code> calls really go out (e.g. to jsonplaceholder.typicode.com).</p>`;
  const q=s=>el.querySelector(s);
  function tabs(){q(".ltabs").innerHTML=CH.map((h,i)=>`<button type="button" role="tab" class="btn ltab" aria-selected="${i===cur}" data-i="${i}">${i+1}. ${esc(h.title)} ${store[h.id]&&store[h.id].pass?'<span class="ok">✓</span>':""}</button>`).join("");
    q(".ltabs").querySelectorAll(".ltab").forEach(b=>b.onclick=()=>select(+b.dataset.i));}
  function brief(){const h=CH[cur],r=results[h.id];
    q(".lbrief").innerHTML=`<div class="lv">${esc(h.level||"Challenge")} · ${h.mode==="js"?"plain JavaScript":"React component"}${(h.libs||[]).includes("router")?" · react-router-dom v6":""}</div><h3>${esc(h.title)}</h3>${h.brief}
    <ul class="req">${h.tests.map((x,i)=>{const s=r&&r[i];return `<li class="${s?(s.ok?"pass":"fail"):""}"><i>${s?(s.ok?"✓":"✗"):"○"}</i><span>${esc(x.n)}${s&&!s.ok?`<span class="err">${esc(s.err)}</span>`:""}</span></li>`;}).join("")}</ul>`;}
  function pane(p){el.querySelectorAll(".lotabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===p));el.querySelectorAll("[data-v]").forEach(v=>v.hidden=v.dataset.v!==p);}
  el.querySelectorAll(".lotabs button").forEach(b=>b.onclick=()=>pane(b.dataset.p));
  let nCons=0;
  function log(level,text){const box=q(".lcons");const d=document.createElement("div");d.className=level;d.textContent=(level==="error"?"✗ ":level==="warn"?"⚠ ":"› ")+text;box.appendChild(d);box.scrollTop=box.scrollHeight;nCons++;q(".lotabs .cnt").textContent=nCons;}
  function status(s){q(".lst").textContent=s||"";}
  function codeNow(){return ed?ed.get():(store[CH[cur].id]&&store[CH[cur].id].code)||CH[cur].starter;}
  /* run: fresh iframe each time */
  let token=0;
  function run(withTests){const h=CH[cur],my=++token,src=codeNow();
    q(".lcons").innerHTML="";nCons=0;q(".lotabs .cnt").textContent="0";
    if(frame)frame.remove();frame=document.createElement("iframe");frame.setAttribute("sandbox","allow-scripts allow-modals allow-forms");frame.title="Live preview";
    let loads=0;frame.addEventListener("load",()=>{if(++loads>1&&my===token)log("warn","The preview page reloaded. A <form> submitted without e.preventDefault()?");});
    const fw=frame;
    function onMsg(e){if(e.source!==fw.contentWindow||!e.data||e.data.__lab!==1)return;if(my!==token){removeEventListener("message",onMsg);return;}const {type,data}=e.data;
      if(type==="ready"){fw.contentWindow.postMessage({__lab:2,code:src,mode:h.mode||"app",runTests:!!withTests,tests:h.tests.map(x=>({n:x.n,f:x.f.toString()}))},"*");}
      else if(type==="console")log(data.level,data.text);
      else if(type==="libfail"){status("Couldn't load "+data.split("/npm/")[1]+". Check your connection.");log("error","Failed to load "+data);}
      else if(type==="compile"){if(!data.ok){log("error",data.err);pane("cons");status("Error: see Console");}else status(withTests?"Running tests…":(h.mode==="js"?"Ran ✓ (see Console)":"Rendered ✓"));
        if(data.ok&&h.mode==="js"&&!withTests)pane("cons");}
      else if(type==="results"){results[h.id]=data;const ok=data.filter(x=>x.ok).length,all=ok===data.length;
        const st=store[h.id]||(store[h.id]={});if(all)st.pass=true;st.code=src;save();
        q(".lres").innerHTML=`<div class="sum ${all?"ok":"bad"}">${all?"✓ All "+data.length+" tests pass":ok+" / "+data.length+" tests pass"}</div>${all?`<p>Nice. ${cur<CH.length-1?"On to the next challenge when you're ready.":"That's the last challenge in this lab."}</p>`:"<p>Fix the ✗ ones below, then run the tests again. Stuck? Try 💡 Hint.</p>"}<ul class="req" style="list-style:none;padding:0">${data.map(x=>`<li style="margin:6px 0">${x.ok?"✅":"❌"} ${esc(x.n)}${x.ok?"":`<div style="font:12px var(--mono);color:var(--bad);margin:2px 0 0 26px">${esc(x.err)}</div>`}</li>`).join("")}</ul>`;
        pane("res");status(all?"Passed ✓":"Some tests failed");brief();tabs();removeEventListener("message",onMsg);}}
    addEventListener("message",onMsg);
    frame.srcdoc=srcdoc(h.libs);q("[data-v=prev]").appendChild(frame);
    if(h.mode!=="js"){pane("prev");if(withTests){const r=q(".lout").getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)q(".lout").scrollIntoView({block:"nearest"});}} /* keep the iframe on screen while tests run: Chrome throttles timers in hidden or off-screen cross-origin frames */status(withTests?"Running tests…":"Running…");}
  function select(i){flush();cur=i;hintN=0;q(".lhint").innerHTML="";
    const h=CH[cur];tabs();brief();setCode((store[h.id]&&store[h.id].code)||h.starter);
    q(".lres").innerHTML=`<p class="lstatus">Click <b>Run tests</b> to check your code.</p>`;
    run(false);}
  function flush(){const h=CH[cur];if(!ed||shown!==h.id)return;const v=ed.get();if(v===h.starter&&!(store[h.id]&&store[h.id].code))return;const st=store[h.id]||(store[h.id]={});st.code=v;save();}
  function setCode(v){const h=CH[cur];if(!ed){(store[h.id]||(store[h.id]={})).code=v;save();return;}ed.set(v,h.id);shown=h.id;}
  q(".lrun").onclick=()=>{flush();run(false);};
  q(".ltest").onclick=()=>{flush();run(true);};
  q(".lreset").onclick=()=>{if(!confirm("Replace your code for this challenge with the starter code?"))return;const h=CH[cur];if(store[h.id])delete store[h.id].code;save();setCode(h.starter);run(false);};
  q(".lhintb").onclick=()=>{const H=CH[cur].hints||[];if(!H.length){q(".lhint").innerHTML=`<div class="callout">No hints for this one. Read the checklist above: each line is one test.</div>`;return;}
    hintN=Math.min(hintN+1,H.length);q(".lhint").innerHTML=H.slice(0,hintN).map((x,i)=>`<div class="callout"><b>Hint ${i+1}/${H.length}:</b> ${x}</div>`).join("");};
  q(".lsol").onclick=()=>{const h=CH[cur];q(".lhint").innerHTML=`<div class="callout"><b>One good solution</b> (try the hints first!)<pre>${esc(h.solution)}</pre><div class="row"><button type="button" class="btn lload2">Load it into the editor</button></div>${h.explain?`<p style="margin:8px 0 0">${h.explain}</p>`:""}</div>`;
    q(".lload2").onclick=()=>{if(!confirm("Replace your code with the solution? (Your current code will be lost.)"))return;setCode(h.solution);flush();run(true);};};
  /* boot the editor when the lab gets near the screen */
  let booted=false;
  function boot(){if(booted)return;booted=true;const host=q(".ledit");
    const onRun=()=>{flush();run(false);},onTest=()=>{flush();run(true);};
    const after=()=>{select(0);};
    loadMonaco().then(m=>{host.innerHTML="";const e=m.editor.create(host,{value:"",language:"javascript",theme:dark()?"vs-dark":"vs",minimap:{enabled:false},fontSize:13,tabSize:2,automaticLayout:true,scrollBeyondLastLine:false,wordWrap:"on",lineNumbersMinChars:3,padding:{top:10},fixedOverflowWidgets:true});
      e.addCommand(m.KeyMod.CtrlCmd|m.KeyCode.Enter,onRun);e.addCommand(m.KeyMod.CtrlCmd|m.KeyMod.Shift|m.KeyCode.Enter,onTest);
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>m.editor.setTheme(dark()?"vs-dark":"vs"));
      ed={get:()=>e.getValue(),set:(v,id)=>{const uri=m.Uri.parse(`file:///${code}/${id||"x"}.jsx`);let md=m.editor.getModel(uri);if(!md)md=m.editor.createModel(v,"javascript",uri);else md.setValue(v);e.setModel(md);}};
      e.onDidChangeModelContent(()=>{clearTimeout(saveT);saveT=setTimeout(flush,600);});after();})
    .catch(()=>{const t=textareaEditor(host,onRun,onTest);ed={get:t.get,set:v=>t.set(v)};t.onChange(()=>{clearTimeout(saveT);saveT=setTimeout(flush,600);});
      log("warn","The Monaco editor couldn't load (offline?), so this is a plain editor. Everything else works.");after();});}
  tabs();brief();
  new IntersectionObserver((es,o)=>{if(es.some(x=>x.isIntersecting)){o.disconnect();boot();}},{rootMargin:"600px 0px"}).observe(el);
  setTimeout(boot,4000); /* fallback: start anyway shortly after load */
}
window.Lab={mount};
})();
