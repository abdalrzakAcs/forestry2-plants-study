(()=>{
const P=window.PLANTS, $=s=>document.querySelector(s), img=n=>`img/${n}.jpg`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const statusTxt=p=>p.status==="سوري"?"طبيعي بسوريا":p.status==="مدخل"?"مدخل":"";

/* ---------- tabs ---------- */
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===b));
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id===b.dataset.v));
  scrollTo(0,0);
});

/* ---------- study ---------- */
let filt="all";
function norm(s){return (s||"").toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي")}
function renderGrid(){
  const q=norm($("#q").value.trim());
  const list=P.filter(p=>{
    if(filt==="floor"&&!p.floor)return false;
    if(filt!=="all"&&filt!=="floor"&&p.status!==filt)return false;
    if(!q)return true;
    return norm([p.ar,p.lat,p.latFile,p.fam,p.ord,p.origin].join(" ")).includes(q);
  });
  $("#grid").innerHTML=list.length?list.map(p=>`<button class="pc" data-id="${p.id}">
    <div class="ph" style="background-image:url(${img(p.imgs[0])})"><span class="n">${p.imgs.length} صور</span></div>
    <div class="t"><b>${esc(p.ar)}</b><span class="lat">${esc(p.lat)}</span><br>
    ${p.status?`<span class="tag ${p.status==="سوري"?"sy":"in"}">${statusTxt(p)}</span>`:""}</div></button>`).join("")
    :`<div class="empty">ما في نبات بهالبحث</div>`;
}
$("#q").oninput=renderGrid;
$("#filters").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;filt=b.dataset.f;
  document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b));renderGrid()};
$("#grid").onclick=e=>{const b=e.target.closest(".pc");if(b)openPlant(b.dataset.id)};

function openPlant(id){
  const p=P.find(x=>x.id===id);
  const row=(k,v,note)=>v?`<dt>${k}</dt><dd>${esc(v)}${note?`<small>${esc(note)}</small>`:""}</dd>`:"";
  $("#sheet").innerHTML=`<button class="close" id="cl" aria-label="سكّر">×</button>
  <div class="gal">${p.imgs.map(n=>`<button data-z="${n}"><img src="${img(n)}" alt="${esc(p.ar)}" loading="lazy"></button>`).join("")}</div>
  <div class="sh">
    <h3>${esc(p.ar)}</h3>
    <div class="lat">${esc(p.lat)}</div>
    ${p.latFile?`<div class="ff">بالملف: <span class="lat">${esc(p.latFile)}</span></div>`:""}
    <dl class="kv">
      ${row("الفصيلة",p.fam,p.famFile?`بالملف: ${p.famFile}`:p.famNote)}
      ${row("الرتبة",p.ord)}
      ${row("الموطن الأصلي",p.origin||"الملف ما بيذكرو")}
      ${row("بسوريا",statusTxt(p),p.statusNote)}
      ${row("الطابق البيومناخي",p.floor||(p.status==="مدخل"?"— (مدخل، الملف ما بيعطيه طابق)":"الملف ما بيذكرو"),p.floorFile?`نص الملف: ${p.floorFile}`:"")}
      ${row("الأوراق",p.leaves)}
      ${p.extra.map(([k,v])=>row(k,v)).join("")}
    </dl>
    <p class="muted">صفحة ${esc(p.page)} بالملف</p>
  </div>`;
  $("#cl").onclick=()=>$("#dlg").close();
  $("#sheet").querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>zoom(img(b.dataset.z)));
  $("#dlg").showModal(); $("#sheet").scrollTop=0;
}
$("#dlg").addEventListener("click",e=>{if(e.target.id==="dlg")$("#dlg").close()});
function zoom(src){$("#zImg").src=src;$("#zoom").showModal()}
$("#zX").onclick=()=>$("#zoom").close();
$("#zoom").onclick=e=>{if(e.target.id==="zoom"||e.target.id==="zImg")$("#zoom").close()};

/* ---------- quiz ---------- */
const N=8;
const strip=s=>norm(s).replace(/الطابق|طابق|نبتي|مدخله|مدخل|نوع|يعيش في|بري في|موجود في|من |[()،,]/g," ").replace(/سوريه/g,"سوريا").replace(/\s+/g," ").trim();
const clash=(a,b)=>{a=strip(a);b=strip(b);return a===b||a.includes(b)||b.includes(a)};
function opts(correct,pool,n=4){
  const out=[correct];
  for(const v of shuf([...new Set(pool)])){ if(out.length>=n)break; if(v&&!out.some(o=>clash(o,v)))out.push(v) }
  return shuf(out);
}
function makeQs(p){
  const qs=[];
  // 1) الاسم
  if(Math.random()<.5) qs.push({t:"شو الاسم العلمي لهالعينة؟",a:p.lat,o:opts(p.lat,P.map(x=>x.lat)),lat:1});
  else qs.push({t:"شو الاسم العربي لهالعينة؟",a:p.ar,o:opts(p.ar,P.map(x=>x.ar))});
  // 2) الموطن، أو طبيعي/مدخل، أو الفصيلة
  let used2="";
  if(p.origin){qs.push({t:"شو موطنها الأصلي حسب الملف؟",a:p.origin,o:opts(p.origin,P.map(x=>x.origin))});}
  else if(p.status){qs.push({t:"هالنبات بسوريا…",a:statusTxt(p),o:["طبيعي بسوريا","مدخل"]});}
  else {qs.push({t:"لأي فصيلة بتنتمي؟",a:p.fam,o:opts(p.fam,P.map(x=>x.fam)),lat:1});used2="fam";}
  // 3) الطابق، أو الفصيلة/الرتبة/الأوراق
  if(p.floor) qs.push({t:"لأي طابق بيومناخي بيتبع؟",a:p.floor,o:opts(p.floor,P.map(x=>x.floor))});
  else{
    const c=[];
    if(used2!=="fam")c.push("fam");
    c.push("ord"); if(p.leaves)c.push("lv");
    const k=pick(c);
    if(k==="fam")qs.push({t:"لأي فصيلة بتنتمي؟",a:p.fam,o:opts(p.fam,P.map(x=>x.fam)),lat:1});
    else if(k==="ord")qs.push({t:"لأي رتبة بتنتمي؟",a:p.ord,o:opts(p.ord,P.map(x=>x.ord)),lat:1});
    else qs.push({t:"أوراقها…",a:p.leaves,o:["متساقط الأوراق","دائم الخضرة"]});
  }
  return qs;
}
let R=null;
function start(){
  const sample=shuf(P).slice(0,N).map(p=>{
    const pool=p.quizImgs||p.imgs.filter(n=>!(p.noQuiz||[]).includes(n));
    return {p,im:pick(pool),qs:makeQs(p),ans:[]};
  });
  R={i:0,s:sample,score:0};
  $("#qStart").hidden=true;$("#qEnd").hidden=true;$("#qRun").hidden=false;show();
}
function show(){
  const it=R.s[R.i];
  $("#pTxt").textContent=`عينة ${R.i+1} من ${N}`;
  $("#pBar").style.width=`${R.i/N*100}%`;
  $("#sTxt").textContent=`${R.score}/${N*3}`;
  $("#qImg").src=img(it.im);
  $("#qs").innerHTML=it.qs.map((q,qi)=>`<div class="qq" data-q="${qi}"><h4><span>${qi+1}.</span> ${q.t}</h4>
    <div class="opts">${q.o.map(o=>`<button class="opt${q.lat&&/^[A-Z]/.test(o)?" lat":""}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>`).join("");
  $("#next").disabled=true;$("#next").textContent=R.i===N-1?"شوف النتيجة":"العينة التالية";
  scrollTo({top:0,behavior:"smooth"});
}
$("#qs").onclick=e=>{
  const b=e.target.closest(".opt");if(!b||b.disabled)return;
  const box=b.closest(".qq"),qi=+box.dataset.q,it=R.s[R.i],q=it.qs[qi];
  const ok=b.dataset.v===q.a; it.ans[qi]=b.dataset.v; if(ok)R.score++;
  box.querySelectorAll(".opt").forEach(o=>{o.disabled=true;if(o.dataset.v===q.a)o.classList.add("ok")});
  if(!ok)b.classList.add("bad");
  $("#sTxt").textContent=`${R.score}/${N*3}`;
  if(it.ans.filter(x=>x!==undefined).length===it.qs.length){
    const p=it.p;
    $("#qs").insertAdjacentHTML("beforeend",`<div class="reveal"><b>${esc(p.ar)}</b> · <span class="lat">${esc(p.lat)}</span><br>
      ${esc(p.fam)} · ${esc(p.ord)}${p.origin?` · ${esc(p.origin)}`:""}${p.floor?` · ${esc(p.floor)}`:""}</div>`);
    $("#next").disabled=false;
  }
};
$("#next").onclick=()=>{ if(R.i<N-1){R.i++;show()} else end() };
$("#qImgBtn").onclick=()=>zoom($("#qImg").src);
function end(){
  $("#qRun").hidden=true;const T=N*3,pc=Math.round(R.score/T*100);
  const wrong=R.s.filter(it=>it.qs.some((q,i)=>it.ans[i]!==q.a));
  try{const h=JSON.parse(localStorage.getItem("hraj_hist")||"[]");h.unshift({d:Date.now(),s:R.score,t:T});localStorage.setItem("hraj_hist",JSON.stringify(h.slice(0,20)))}catch{}
  $("#qEnd").innerHTML=`<div class="score">${R.score}<small style="font-size:20px;color:var(--muted)"> / ${T}</small></div>
    <p>${pc>=85?"ممتاز، جاهز للعملي 👌":pc>=60?"منيح، راجع اللي غلطت فيهم وعيد":"بدها مراجعة، افتح تبويب الدراسة وارجع جرّب"}</p>
    ${wrong.length?`<h4 style="margin:14px 0 4px">العينات اللي غلطت فيها</h4>`+wrong.map(it=>`<div class="rv"><img src="${img(it.im)}" alt=""><div>
      <b>${esc(it.p.ar)}</b> · <span class="lat">${esc(it.p.lat)}</span>
      ${it.qs.map((q,i)=>it.ans[i]!==q.a?`<div><span class="w">✗ ${esc(it.ans[i])}</span><br>✓ ${esc(q.a)}</div>`:"").join("")}</div></div>`).join(""):"<p>ولا غلطة 🎯</p>"}
    <button class="btn" id="again">جولة جديدة (8 عينات تانية)</button>
    <button class="btn ghost" id="toStudy">ارجع للدراسة</button>`;
  $("#qEnd").hidden=false;scrollTo(0,0);
  $("#again").onclick=start;
  $("#toStudy").onclick=()=>document.querySelector('.tab[data-v="study"]').click();
  hist();
}
function hist(){
  try{const h=JSON.parse(localStorage.getItem("hraj_hist")||"[]");
    $("#hist").innerHTML=h.length?"آخر جولاتك: "+h.slice(0,5).map(x=>`${x.s}/${x.t}`).join(" · "):"";}catch{}
}
$("#go").onclick=start;
renderGrid();hist();
window.__quizSelfTest=()=>P.map(p=>{const q=makeQs(p);return {id:p.id,ok:q.length===3&&q.every(x=>x.o.includes(x.a)&&x.o.length>=2&&new Set(x.o).size===x.o.length),n:q.map(x=>x.o.length)}});
})();
