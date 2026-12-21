// כותרת ועבר: האתר הציבורי. כל הנתונים מגיעים מהשרת (Supabase).
{
const SB_URL="https://obaujhwijeqvrxetydor.supabase.co";
const SB_KEY="sb_publishable_p00rCetjBW0biHGS-NlFTw_9lyNGW9l"; // מפתח ציבורי. ההרשאות נאכפות בשרת
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});

const DOM=["תנ״ך ומפרשיו","משנה ותלמוד","הלכה","מחשבת ישראל ומוסר","חסידות","היסטוריה יהודית קדומה","היסטוריה יהודית חדשה"];
const CATS=["פוליטיקה","ביטחון","חדשות הארץ","עולם","כלכלה","מדע וטכנולוגיה","תרבות","ספורט"];
const SRC=["ynet","וואלה","ישראל היום","ערוץ 7"];
const MIX="mix";
const LV=[null,["מתחיל",10],["בינוני",20],["קשה",30]];
const LVN={"מתחיל":1,"בינוני":2,"קשה":3};
const RANKS=[[0,"מתחיל"],[60,"חובב"],[180,"בקיא"],[400,"מומחה"],[800,"חכם"]];
const GOAL=5,GOALS=[0,3,5,10,20],bonusOf=g=>Math.min(10+g*4,90);
const BADGES=[["צעד ראשון","תשובה נכונה ראשונה"],["חמש ברצף","5 תשובות נכונות ברצף"],["עמדת ביעד","השלמת יעד יומי"],["רב-תחומי","נקודות ב-4 תחומים"],["שבוע רצוף","רצף של 7 ימים"],["בקי בארון הספרים","דרגת בקיא בכל שבעת התחומים"]];
const RULES=[
 ["השאלה","בכל ידיעה יש שאלה אחת מן התחום שבחרת, או מעורבב מהכול. השאלות נכתבות לכל ידיעה כשהיא נכנסת, מתוך מקור אמיתי מארון הספרים או מן ההיסטוריה. אם אין שאלה כזו, השאלה מגיעה ממאגר השאלות לפי נושא הידיעה."],
 ["10–30","על תשובה נכונה: מתחיל 10, בינוני 20, קשה 30."],
 ["×1.5","מהתשובה הנכונה השלישית ברצף. מהשישית ×2. טעות מאפסת את הרצף."],
 ["יעד","יעד יומי שאתה קובע בהגדרות. כשמגיעים אליו מקבלים בונוס: 3 שאלות 22+, 5 שאלות 30+, 10 שאלות 50+, 20 שאלות 90+."],
 ["ימים","רצף ימים: עונים לפחות על שאלה אחת ביום. יום פספוס אחד בשבוע נסלח."],
 ["השבוע","הדירוג השבועי מתאפס בכל יום ראשון."],
 ["נענו","ידיעה שענית עליה יוצאת מן הפיד ומחכה בלשונית \"נענו\", עם התשובה והמקור."],
 ["דיווח","אחרי התשובה אפשר לדווח על שאלה. כל דיווח נבדק מול המקור."],
 ["דרגות","בכל תחום בנפרד: מתחיל, חובב (60), בקיא (180), מומחה (400), חכם (800)."]
];
const TRAG=/^מתה? |תקיפה מינית|אונס|מירי |הרוג|נהרג|נפצע|פצוע|נרצח|רצח|מותו|מותה|גופ[הת] |חטופ|נכוו|אסון|פיגוע|טבח|נעדר/;

const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const https=u=>/^https:\/\//.test(u||"")?u:"";
const dk=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const KEY="kotert.site.v1";
let P={dev:false,doms:DOM.slice(),lv:0,cats:CATS.slice(),srcs:SRC.slice()};
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
if(P.dom){if(DOM.includes(P.dom))P.doms=[P.dom];delete P.dom}
P.doms=(P.doms||[]).filter(d=>DOM.includes(d));if(!P.doms.length)P.doms=DOM.slice();
const saveP=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};

let uid=null,items=[],Q={},ANS={},DOMS={},stats=null,lb=null,JOKES=[],open={},ext={},asking={},askErr={},cat="",tab="news",bMode="week",allShelf=false,lastUpd=null;

$("today").textContent=new Date().toLocaleDateString("he-IL",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
$("rules").innerHTML=RULES.map(r=>`<div class="rule"><b>${r[0]}</b><span>${r[1]}</span></div>`).join("");
let toastT;
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("show"),2600)}
const rankOf=p=>{let i=RANKS.length-1;while(p<RANKS[i][0])i--;return i};
function ago(ts){const m=Math.round((Date.now()-new Date(ts))/60000);if(isNaN(m))return"";if(m<60)return"לפני "+Math.max(m,1)+" דק׳";const h=Math.round(m/60);if(h===1)return"לפני שעה";if(h===2)return"לפני שעתיים";if(h<24)return"לפני "+h+" שעות";return new Date(ts).toLocaleDateString("he-IL",{day:"numeric",month:"long"})}
const tragic=it=>it.tragedy||TRAG.test(it.headline+" "+it.summary);
const ERR={not_signed_in:"החיבור לשרת לא הושלם. רענן את הדף",already_answered:"כבר ענית על השאלה הזו",answer_first:"אפשר לדווח רק אחרי שעונים"};
const errMsg=e=>{const m=e?.message||"";for(const k in ERR)if(m.includes(k))return ERR[k];return"משהו השתבש. נסה שוב"};
async function rpc(fn,args){const{data,error}=await sb.rpc(fn,args||{});if(error)throw error;return data}

// ---- כותרת עליונה
function renderTop(){
  $("hWeek").textContent=stats?.week_points??0;
  $("hRank").textContent=lb?.me?.place??"–";$("hRankOf").textContent=lb?.me?"מקום מתוך "+lb.total:"מקום השבוע";
  $("hDays").textContent=stats?.day_streak??0;
  const n=stats?.answered_today??0,g=stats?.daily_goal??P.goal??GOAL;
  if(!g){$("goalTxt").textContent=n?"היום ענית על "+n+(n===1?" שאלה":" שאלות"):"עוד לא ענית היום";$("goalBar").parentElement.hidden=true;$("goalBonus").textContent="";}
  else{$("goalBar").parentElement.hidden=false;
    $("goalTxt").textContent=n>=g?"עמדת ביעד היומי: "+n+" שאלות":"יעד יומי: "+n+" מתוך "+g;
    $("goalBar").style.width=Math.min(n/g,1)*100+"%";
    $("goalBonus").textContent=n>=g?"כל הכבוד!":bonusOf(g)+"+ בסיום";}
  renderPicks();
}
async function loadStats(){
  if(!uid)return;
  try{[stats,lb]=await Promise.all([rpc("get_my_stats"),rpc("get_leaderboard",{p_scope:"week",p_domain:null})])}catch(e){}
  renderTop();if(tab==="me")renderMe();
}

// ---- בחירות: אילו חדשות, מקורות, תחום, רמה
const PICKS={cats:["אילו חדשות","אפשר לסמן כמה קטגוריות. זה קובע רק אילו ידיעות יופיעו."],srcs:["מקורות החדשות","מאילו אתרים יגיעו הידיעות."],dom:["תחום השאלות","אפשר לסמן כמה תחומים. השאלה בכל ידיעה תגיע מאחד מהם. זה לא משנה את החדשות."],lv:["רמת השאלות","כמה קשות יהיו השאלות."],goal:["יעד יומי","כמה שאלות ביום תרצה לענות. בסיום היעד מקבלים בונוס, וככל שהיעד גדול יותר הבונוס גדל."]};
const allCats=()=>P.cats.length===CATS.length,allSrc=()=>SRC.every(x=>P.srcs.includes(x)),allDom=()=>DOM.every(x=>P.doms.includes(x));
const domName=()=>allDom()?"מעורבב":P.doms.length===1?P.doms[0]:P.doms.length+" תחומים";
const pickVal=k=>k==="cats"?(allCats()?"הכול":P.cats.length===1?P.cats[0]:P.cats.length+" קטגוריות"):k==="srcs"?(allSrc()?"הכול":P.srcs.length===1?P.srcs[0]:P.srcs.length+" מקורות"):k==="dom"?domName():P.lv?LV[P.lv][0]:"מעורבב";
function pickOpts(k){
  if(k==="cats")return[["*","הכול",allCats()],...CATS.map(c=>[c,c,!allCats()&&P.cats.includes(c)])];
  if(k==="srcs")return[["*","הכול",allSrc()],...SRC.map(c=>[c,c,!allSrc()&&P.srcs.includes(c)])];
  if(k==="dom")return[["*","מעורבב מהכול",allDom()],...DOM.map(d=>[d,d,!allDom()&&P.doms.includes(d)])];
  if(k==="goal"){const g=stats?.daily_goal??P.goal??GOAL;return GOALS.map(x=>[x,x?x+" שאלות · "+bonusOf(x)+"+ נק׳":"בלי יעד",g===x])}
  return[0,1,2,3].map(l=>[l,l?LV[l][0]+" · "+LV[l][1]+" נק׳":"מעורבב מהכול",P.lv===l]);
}
const toggle=(cur,c,all)=>{if(c==="*")return all.slice();if(cur.length===all.length)return[c];const n=all.filter(x=>x===c?!cur.includes(c):cur.includes(x));return n.length?n:all.slice()};
async function setPick(k,v){
  if(k==="goal"){P.goal=+v;saveP();if(stats)stats.daily_goal=+v;renderTop();if(uid)await sb.from("profiles").update({daily_goal:+v}).eq("id",uid);return}
  if(k==="cats")P.cats=toggle(P.cats,v,CATS);else if(k==="srcs")P.srcs=toggle(P.srcs,v,SRC);else if(k==="dom")P.doms=toggle(P.doms,v,DOM);else P.lv=+v;
  saveP();if(k==="dom"||k==="lv")await syncProfile();
}
// התחום והרמה נשמרים גם בשרת, כי שם נבחרת השאלה
async function syncProfile(){
  if(!uid)return;
  const up={preferred_level:P.lv?LV[P.lv][0]:"בינוני"};
  if(P.doms.length===1)up.default_domain=P.doms[0];
  await sb.from("profiles").update(up).eq("id",uid);
}
// כל הבחירות בלשונית "הגדרות": כל קבוצה פתוחה, עם הכפתורים שלה
function renderPicks(){
  $("settings").innerHTML=`<div class="panel" data-group="dev"><h3>מצב פיתוח</h3><p class="small">מציג מעל כל שאלה את הקשר שנמצא בין הידיעה למקור.</p><div class="seg"><button data-v="1" aria-pressed="${!!P.dev}">מוצג</button><button data-v="0" aria-pressed="${!P.dev}">מוסתר</button></div></div>`+Object.entries(PICKS).map(([k,x])=>`<div class="panel" data-group="${k}"><h3>${x[0]}</h3><p class="small">${x[1]}</p><div class="seg">${pickOpts(k).map(o=>`<button data-v="${esc(o[0])}" aria-pressed="${o[2]}">${esc(o[1])}</button>`).join("")}</div></div>`).join("");
}
$("settings").addEventListener("click",async e=>{
  const b=e.target.closest("[data-v]");if(!b)return;const k=b.closest("[data-group]").dataset.group,v=b.dataset.v;
  if(k==="dev"){P.dev=v==="1";saveP()}else{await setPick(k,v);cat="";open={}}
  renderPicks();renderFeed();
  [...document.querySelectorAll(`#settings [data-group=${k}] [data-v]`)].find(x=>x.dataset.v===v)?.focus();
});

// ---- הפיד
const DONE="נענו";
const doneItems=()=>items.filter(x=>ANS[x.id]);
function renderCats(){
  const n=doneItems().length;
  $("cats").innerHTML=(n||cat===DONE?["",DONE]:[]).map(c=>`<button data-c="${c}" aria-pressed="${c===cat}">${c?c+" · "+n:"ידיעות חדשות"}</button>`).join("");$("cats").hidden=!n&&cat!==DONE;
}
const inCat=x=>(allCats()||P.cats.includes(x.cat))&&(allSrc()||P.srcs.includes(x.src));
const visible=()=>cat===DONE?doneItems():items.filter(x=>(!ANS[x.id]||open[x.id])&&inCat(x));
const isSef=u=>/^https:\/\/(www\.)?sefaria\.org(\.il)?\//.test(u);
const srcUrl=u=>isSef(u)?u.replace(/sefaria\.org\//,"sefaria.org.il/")+(u.includes("?")?"&":"?")+"lang=he":u;
function readMore(q){
  const u=https(q.source_url);
  return `<p>${esc(q.source)}</p>${u?`<div class="lk"><a href="${esc(srcUrl(u))}" target="_blank" rel="noopener">${isSef(u)?"לקרוא בספריא":u.includes("he.wikipedia")?"לקרוא בוויקיפדיה":"לקרוא במקור"}</a></div>`:""}`;
}

// ---- רגע של חיוך: אחרי כל ארבע ידיעות רגועות
const EVERY=4,JKEY="kotert.jokes";
let JK={};try{JK=JSON.parse(localStorage.getItem(JKEY))||{}}catch(e){}
const words=x=>(x.match(/[א-ת]{4,}/g)||[]).filter(w=>!["אקטואלי","קשה","בלבד"].includes(w));
const calm=it=>!it||!tragic(it)&&it.cat!=="ביטחון"&&!["מלחמה וביטחון","שבויים וחטופים","שריפות ונזקי אש"].includes(it.topic);
const rnd=c=>c[Math.floor(Math.random()*c.length)];
function pickJoke(it,next){
  const x=[it,next].map(i=>i?i.headline+" "+i.summary:"").join(" "),used=new Set(Object.values(JK));
  const safe=JOKES.filter(j=>!words(j.a).some(w=>x.includes(w))),fresh=safe.filter(j=>!used.has(j.id)),ok=fresh.length?fresh:safe;
  const own=ok.filter(j=>j.t===it.topic),hit=own.filter(j=>words(j.f).some(w=>x.includes(w)));
  return rnd(hit.length?hit:own.length?own:ok.filter(j=>j.t==="כללי"))?.id;
}
function placeJokes(L){
  if(!JOKES.length)return;let last=-1,ch=false;
  for(let i=0;i<L.length;i++){
    if(JK[L[i].id]){last=i;continue}
    if(i-last<EVERY||!calm(L[i])||!calm(L[i+1])||L.slice(i+1,i+EVERY).some(x=>JK[x.id]))continue;
    const j=pickJoke(L[i],L[i+1]);if(j){JK[L[i].id]=j;last=i;ch=true}
  }
  if(ch)try{localStorage.setItem(JKEY,JSON.stringify(Object.fromEntries(Object.entries(JK).slice(-300))))}catch(e){}
}
const jokeCard=id=>{const j=JOKES.find(x=>x.id===id);return j?`<aside class="card joke"><b>רגע של חיוך</b><p>${esc(j.j)}</p></aside>`:""};
function feedHtml(v){
  if(cat===DONE)return v.map(renderCard).join("");
  const L=items.filter(inCat),out=[];let n=0,wasJoke=true;placeJokes(L);
  const left=x=>x&&(!ANS[x.id]||open[x.id]);
  L.forEach((it,i)=>{
    if(v.includes(it)){out.push(renderCard(it,n++));wasJoke=false}
    if(JK[it.id]&&!wasJoke&&(left(it)||left(L[i+1]))){const c=jokeCard(JK[it.id]);if(c){out.push(c);wasJoke=true}}
  });
  return out.join("");
}

// ---- כרטיס ושאלה
const REP={easy:"קלה מדי לרמה",hard:"קשה מדי לרמה",wrong:"התשובה לא נכונה",confusing:"השאלה מבלבלת",source:"המקור לא מתאים"};
const repOpen={},repSent={};
function panel(it,q){
  const x=ext[it.id];
  if(x==="src")return `<div class="xp">${readMore(q)}</div>`;
  if(x==="link"&&q.link_note)return `<div class="xp"><p>${esc(linkText(q.link_note))}</p></div>`;
  if(x!=="rep")return "";
  if(repSent[it.id])return `<div class="xp"><p>תודה. הדיווח יבדק מול המקור.</p></div>`;
  const st=repOpen[it.id];
  return `<div class="xp rep"><p><b>מה לא בסדר בשאלה?</b></p><div class="acts">${Object.entries(REP).map(([z,t])=>`<button class="btn quiet" data-rep="${z}" data-id="${esc(it.id)}" aria-pressed="${st===z}">${t}</button>`).join("")}</div>${st?`<label class="f" for="rt-${esc(it.id)}">רוצה לפרט? (לא חובה)<textarea id="rt-${esc(it.id)}" maxlength="500" rows="2"></textarea></label><button class="btn" data-send="${esc(it.id)}">שלח דיווח</button>`:""}</div>`;
}
function qBlock(it,q){
  const a=q.answered,lv=LVN[q.level]||2;
  const opts=q.options.map((o,i)=>{const n=i+1;if(a&&n!==q.correct_index&&n!==q.chosen_index)return"";return `<button data-ans="${esc(it.id)}" data-i="${n}" class="${a?(n===q.correct_index?"right":"wrong"):""}"${a?" disabled":""}>${esc(o)}</button>`}).join("");
  const dev=P.dev&&(q.link_note||q.source_ref)?`<p class="dev"><b>מצב פיתוח:</b> ${q.link_note?esc(linkText(q.link_note)):""}${q.source_ref?`${q.link_note?" · ":""}מקור: ${esc(q.source_ref)}`:""}</p>`:"";
  let h=dev+`<div class="qh"><span>${esc(q.domain)}${q.is_live?" · נכתבה לידיעה הזו":""}</span><b>${esc(q.level)} · ${LV[lv][1]} נק׳</b></div><h3>${esc(q.question)}</h3><div class="opts">${opts}</div>`;
  if(!a)return h;
  h+=`<div class="exp ${q.is_correct?"ok":"no"}"><b>${q.is_correct?"נכון! "+q.points+"+ נקודות":"לא הפעם. התשובה הנכונה מסומנת."}</b>${esc(q.explanation)}</div>`;
  const id=esc(it.id),x=ext[it.id];
  return h+`<div class="xt">${[...(q.link_note?[["link","הקשר לחדשות"]]:[]),["src","מקור"],["rep","דיווח"]].map(([k,t])=>`<button data-x="${k}" data-id="${id}" aria-expanded="${x===k}">${t}</button>`).join("")}<button class="next" data-close="${id}">${cat===DONE?"סגור":"הבא"}</button></div>`+panel(it,q);
}
const linkText=t=>String(t).replace(/^\(שחזור\)\s*/,"").replace(/^הקשר (ש)?(העורך )?(מצא|שמצא העורך|שהעורך מצא) הוא /,"");
const srcLink=it=>https(it.url)?`<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.src)}</a>`:esc(it.src);
// התחום שיופיע על הכפתור: התחום שבחרת אם נכתבה בו שאלה לידיעה, אחרת "שאלה"
const domLabel=it=>{const d=(DOMS[it.id]||[]).filter(x=>P.doms.includes(x));return d.length===1?d[0]:d.length?d.length+" תחומים":""};
function renderCard(it,n){
  const a=ANS[it.id],q=Q[it.id],lead=n===0&&cat!==DONE?" lead":"";
  const head=`<div class="meta"><span class="tag">${esc(it.cat)}</span><span>${srcLink(it)}</span><span data-ago="${esc(it.ts)}">${esc(ago(it.ts))}</span></div><h2>${esc(it.headline)}</h2>`;
  if(a&&!open[it.id])return `<article class="card done${lead}" data-card="${esc(it.id)}">${head}<div class="closed"><span>${esc(a.domain)}: ${a.is_correct?`<span class="c">ענית נכון · ${a.points}+</span>`:'<span class="w">לא הפעם</span>'}</span><button class="link" data-open="${esc(it.id)}">פתח</button></div></article>`;
  let b;
  if(q)b=qBlock(it,q);
  else if(asking[it.id])b='<p class="small" role="status">טוען שאלה…</p>';
  else if(askErr[it.id]==="none")b='<p class="small">עוד אין שאלה לידיעה הזו. היא תיכתב בדקות הקרובות.</p>';
  else{b=askErr[it.id]?`<button class="btn" data-ask="${esc(it.id)}">השאלה לא נטענה. נסה שוב</button>`
    :`<button class="btn ${tragic(it)?"quiet":"ask"}" data-ask="${esc(it.id)}">${tragic(it)?"ללימוד בנושא":"שאלה על החדשות"}</button>`}
  return `<article class="card${lead}" data-card="${esc(it.id)}">${head}${a?"":`<p class="sum" data-sum>${esc(it.summary)}</p>`}<div class="q">${b}</div></article>`;
}
function emptyFeed(){
  if(cat===DONE)return '<p class="empty">עוד לא ענית על ידיעות.</p>';
  if(!items.some(inCat))return '<p class="empty">אין כרגע ידיעות לפי הבחירה שלך.</p>';
  const left=items.filter(x=>!ANS[x.id]).length;
  return `<div class="empty"><b>סיימת את כל הידיעות ${allCats()&&allSrc()?"כרגע":"לפי הבחירה שלך"}.</b><p>${left?"נשארו עוד "+left+" ידיעות מחוץ לבחירה שלך.":"ידיעות חדשות יופיעו כאן בעדכון הבא."}</p><div class="acts">${left?'<button class="btn" data-goto="*">לכל הידיעות</button>':""}<button class="btn quiet" data-goto="${DONE}">למה שכבר עניתי</button></div></div>`;
}
function renderFeed(){
  if(!items.length)return;
  const v=visible();
  $("feed").classList.toggle("list",cat===DONE);
  $("feed").innerHTML=v.length?feedHtml(v):emptyFeed();
  renderCats();renderUpd();
}
function rerender(id){
  const el=document.querySelector(`[data-card="${CSS.escape(id)}"]`),v=visible(),n=v.findIndex(x=>x.id===id);
  if(el&&n>=0){const t=document.createElement("div");t.innerHTML=renderCard(v[n],n);el.replaceWith(t.firstElementChild)}
}
function closeCard(id){
  const a=[...document.querySelectorAll("#feed [data-card]")],i=a.findIndex(x=>x.dataset.card===id),next=a[i+1]?.dataset.card;
  delete open[id];if(cat===DONE){rerender(id);return}
  renderFeed();
  const el=next&&document.querySelector(`[data-card="${CSS.escape(next)}"]`);
  if(el){el.scrollIntoView({block:"nearest"});el.querySelector("button")?.focus({preventScroll:true})}
}
function renderUpd(){
  if(!lastUpd)return;
  const u=new Date(lastUpd),t=u.toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"}),n=items.filter(x=>!ANS[x.id]).length;
  $("upd").innerHTML=`<i></i><span>עודכן לאחרונה ${dk(u)===dk()?"היום":u.toLocaleDateString("he-IL",{day:"numeric",month:"long"})} ב-${t} · ${n===0?"אין ידיעות חדשות":n===1?"ידיעה אחת מחכה לך":n+" ידיעות מחכות לך"}</span><button class="link" id="refresh" type="button">רענן</button>`;
}

// ---- שאלה ותשובה, דרך השרת
async function ask(it){
  if(Q[it.id]||asking[it.id])return;
  if(!uid){toast(ERR.not_signed_in);return}
  delete askErr[it.id];asking[it.id]=1;rerender(it.id);
  try{
    let r=await rpc("get_question",{p_news_id:it.id,p_any_domain:allDom(),p_domains:allDom()?null:P.doms});
    if(r?.needs_live)r=await rpc("get_question",{p_news_id:it.id,p_any_domain:true,p_domains:null});
    if(r&&r.question)Q[it.id]=r;else askErr[it.id]="none";
  }catch(e){askErr[it.id]=1;toast(errMsg(e))}
  delete asking[it.id];rerender(it.id);
  document.querySelector(`[data-card="${CSS.escape(it.id)}"] .opts button`)?.focus({preventScroll:true});
}
const busy={};
async function answer(it,n){
  const q=Q[it.id];if(!q||q.answered||busy[it.id])return;busy[it.id]=1;
  try{
    const r=await rpc("submit_answer",{p_news_id:it.id,p_choice:n});
    Q[it.id]=r;ANS[it.id]={domain:r.domain,is_correct:r.is_correct,points:r.points};open[it.id]=1;
    if(!tragic(it))toast(r.is_correct?r.points+"+ · "+r.domain:"לא הפעם. הרצף התאפס");
    if(r.goal_bonus)setTimeout(()=>toast("יעד יומי הושלם! "+r.goal_bonus+"+"),1300);
    (r.new_badges||[]).forEach((b,i)=>setTimeout(()=>toast("תג חדש: "+b),1600+i*1500));
  }catch(e){toast(errMsg(e))}
  delete busy[it.id];rerender(it.id);renderCats();renderUpd();loadStats();
}
async function sendRep(id,k,text){
  try{await rpc("report_question",{p_news_id:id,p_message:REP[k]+(text?": "+text.slice(0,500):"")});repSent[id]=1;delete repOpen[id];rerender(id)}catch(e){toast(errMsg(e))}
}

// ---- הפרופיל
async function renderMe(){
  if(!stats){$("kpis").innerHTML='<p class="small">טוען…</p>';return}
  const s=stats,k=[[s.total_points,"נקודות בסך הכול"],[s.week_points,"נקודות השבוע"],[lb?.me?lb.me.place+" / "+lb.total:"–","מקום השבוע"],[s.day_streak,"ימים ברצף"],[s.accuracy!=null?s.accuracy+"%":"–","דיוק"],[s.answered,"שאלות שענית"],[s.best_correct_streak,"הרצף הכי ארוך"]];
  $("kpis").innerHTML=k.map(x=>`<div class="kpi"><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join("");
  $("map").innerHTML=(s.domains||[]).map(d=>`<div class="prow"><div><b>${esc(d.domain)}</b><span class="small">${esc(d.rank)}</span></div><div class="track"><i style="width:${Math.min(d.points/800,1)*100}%"></i></div><div class="pt">${+d.points||0}</div></div>`).join("");
  const have=s.badges||[];
  $("badges").innerHTML=BADGES.map(b=>`<div class="badge ${have.includes(b[0])?"":"off"}"><b>${b[0]}</b><span class="small">${b[1]}</span></div>`).join("");
  try{
    const sh=await rpc("get_my_shelf");
    $("shelf").innerHTML=sh.length?(allShelf?sh:sh.slice(0,8)).map(q=>`<li>${https(q.source_url)?`<a href="${esc(srcUrl(q.source_url))}" target="_blank" rel="noopener">${esc(q.source)}</a>`:`<b>${esc(q.source)}</b>`}<span>${esc(q.domain)} · ${esc(q.question)}</span></li>`).join(""):'<li class="small">המדף עוד ריק. אחרי השאלה הראשונה המקור שלה יחכה לך כאן.</li>';
    $("shelfMore").hidden=allShelf||sh.length<=8;
  }catch(e){}
  try{const{data}=await sb.from("profiles").select("nickname").eq("id",uid).single();$("nick").value=data?.nickname||""}catch(e){}
}
$("shelfMore").addEventListener("click",()=>{allShelf=true;renderMe()});
$("nickForm").addEventListener("submit",async e=>{
  e.preventDefault();const v=$("nick").value.trim().slice(0,30);if(!v)return;
  const{error}=await sb.from("profiles").update({nickname:v}).eq("id",uid);
  toast(error?"השם לא נשמר":"השם נשמר");if(!error)loadStats();
});

// ---- דירוג
$("bDom").innerHTML='<option value="">כל התחומים</option>'+DOM.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join("");
$("bMode").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;bMode=b.dataset.m;document.querySelectorAll("#bMode button").forEach(x=>x.setAttribute("aria-pressed",x===b));$("bDomL").hidden=bMode==="week";renderBoard()});
$("bDom").addEventListener("change",renderBoard);
async function renderBoard(){
  try{
    const r=await rpc("get_leaderboard",{p_scope:bMode,p_domain:bMode==="all"&&$("bDom").value||null});
    $("myRank").textContent=r.me?`אתה במקום ${r.me.place} מתוך ${r.total}`:"עוד אין לך נקודות בדירוג הזה";
    $("boardWrap").innerHTML=r.top.length?`<table><thead><tr><th>#</th><th>שחקן</th><th>נקודות</th></tr></thead><tbody>${r.top.map(x=>`<tr class="${x.is_me?"me":""}"><td>${+x.place}</td><td>${esc(x.nickname)}${x.is_me?" (אני)":""}</td><td>${+x.points}</td></tr>`).join("")}</tbody></table>`:'<p class="empty">עוד אין נקודות בדירוג הזה. היה הראשון!</p>';
  }catch(e){$("boardWrap").innerHTML='<p class="empty">הדירוג לא נטען. נסה שוב.</p>'}
}

// ---- אירועים
function setTab(t){
  tab=t;document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===t));
  for(const s of["news","board","me","settings","rules"])$("tab-"+s).hidden=s!==t;
  if(t==="me")renderMe();if(t==="board")renderBoard();
  scrollTo({top:0});
}
document.querySelector("nav").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setTab(b.dataset.tab)});
$("cats").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;open={};renderFeed()});
$("feed").addEventListener("click",async e=>{
  if(e.target.matches("[data-sum]")){e.target.classList.toggle("all");return}
  const t=e.target.closest("button");if(!t)return;const d=t.dataset,find=id=>items.find(x=>x.id===id);
  if(d.ask)ask(find(d.ask));
  else if(d.ans)answer(find(d.ans),+d.i);
  else if(d.open){open[d.open]=1;if(!Q[d.open])try{Q[d.open]=await rpc("get_question",{p_news_id:d.open,p_any_domain:true,p_domains:null})}catch(e){}rerender(d.open)}
  else if(d.close){delete ext[d.close];closeCard(d.close)}
  else if(d.goto){if(d.goto==="*"){cat="";P.cats=CATS.slice();P.srcs=SRC.slice();saveP();renderPicks()}else cat=d.goto;renderFeed();scrollTo({top:0})}
  else if(d.x){if(ext[d.id]===d.x)delete ext[d.id];else ext[d.id]=d.x;rerender(d.id);document.querySelector(`[data-card="${CSS.escape(d.id)}"] [data-x=${d.x}]`)?.focus({preventScroll:true})}
  else if(d.rep){repOpen[d.id]=d.rep;rerender(d.id);$("rt-"+d.id)?.focus()}
  else if(d.send)sendRep(d.send,repOpen[d.send],$("rt-"+d.send)?.value.trim());
});
$("upd").addEventListener("click",async e=>{if(!e.target.closest("#refresh"))return;e.target.disabled=true;e.target.textContent="מרענן…";await Promise.all([loadItems(),loadStats()]);renderUpd();toast("הידיעות עודכנו")});
setInterval(()=>{renderUpd();document.querySelectorAll("[data-ago]").forEach(el=>el.textContent=ago(el.dataset.ago))},60000);

// ---- טעינה מהשרת
async function loadItems(){
  const{data,error}=await sb.from("news_items").select("id,title,summary,source,url,category,published_at,created_at,quiz_topic,is_tragedy").eq("prewrite_status","done").order("created_at",{ascending:false}).limit(90);
  if(error){if(!items.length)$("feed").innerHTML='<p class="empty">לא הצלחנו לטעון ידיעות. נסה לרענן.</p>';return}
  items=data.filter(x=>x.title).map(x=>({id:x.id,headline:x.title,summary:x.summary||"",src:x.source,url:x.url,cat:x.category,ts:x.published_at||x.created_at,topic:x.quiz_topic,tragedy:x.is_tragedy}));
  lastUpd=data[0]?.created_at; // ידיעה מופיעה רק אחרי שנכתבו לה כל 21 השאלות
  try{(await rpc("news_domains",{p_ids:items.map(x=>x.id)})).forEach(r=>(DOMS[r.news_id]??=[]).includes(r.domain)||DOMS[r.news_id].push(r.domain))}catch(e){}
  if(!items.length){$("feed").innerHTML='<p class="empty">עוד אין ידיעות. העדכון הבא יגיע בקרוב.</p>';return}
  renderFeed();
}
async function loadAnswers(){
  if(!uid)return;
  const{data}=await sb.from("answers").select("news_id,domain,is_correct,points").eq("user_id",uid);
  ANS={};(data||[]).forEach(a=>ANS[a.news_id]=a);
}
fetch("jokes.json").then(r=>r.ok?r.json():[]).then(j=>{JOKES=j;renderFeed()}).catch(()=>{});
renderTop();renderCats();
(async()=>{
  try{
    let{data:{session}}=await sb.auth.getSession();
    if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
    uid=session.user.id;
  }catch(e){toast("לא הצלחנו להתחבר לשרת. אפשר לקרוא חדשות, אבל לא לענות על שאלות");console.warn(e)}
  if(uid){await syncProfile().catch(()=>{});await loadAnswers()}
  await loadItems();loadStats();
  setInterval(loadItems,5*60000);
})();
}
