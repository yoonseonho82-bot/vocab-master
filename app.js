{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LV=['','중학 기본','중학 심화','고등 기본','수능 필수','수능 고난도','토익·공무원','토플·텝스·편입','GRE·최상급','초등 기초'], POS={n:'명사',v:'동사',adj:'형용사',adv:'부사',prep:'전치사',conj:'접속사',pron:'대명사',det:'한정사',int:'감탄사'};
const ORD=[9,1,2,3,4,5,6,7,8]; /* 초등 기초가 맨 앞 */
const PER=50, GAP=[0,1,2,4,7,15,30,60,120];
let W=[], P={w:{},m:{},r:{}}, FAM={}, byW=new Map(), S={}, meta={goal:50,log:{}}, ses=null, lastQ='';

const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); /* 사용자의 현지 날짜 */
const store={get(k){try{return JSON.parse(localStorage.getItem('vm.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('vm.'+k,JSON.stringify(v))}catch{}}};
const save=()=>{store.set('state',S);store.set('meta',meta)};

/* 간격 반복. S[단어]={b:단계,d:다시 볼 날,r:맞힘,x:틀림,m:남은 틀림 표시,t:시각} */
const today=()=>meta.log[dayNo()]||(meta.log[dayNo()]={n:0,r:0});
function grade(w,ok){
  const t=dayNo(), s=S[w]||{b:0,d:t,r:0,x:0,m:0};
  if(ok){s.r++;if(s.d<=t){s.b=Math.min(s.b+1,GAP.length-1);s.d=t+GAP[s.b]}if(s.m)s.m--}
  else{s.x++;s.b=1;s.d=t+1;s.m=2}
  s.t=Date.now();S[w]=s;const l=today();l.n++;if(ok)l.r++;save();
}
/* 처음 본 단어: 알던 것은 4일 뒤, 새로 배운 것은 내일. 처음 봐서 모르는 것은 틀린 것으로 세지 않는다 */
function meet(w,knew){const b=knew?3:1;S[w]={b,d:dayNo()+GAP[b],r:0,x:0,m:0,t:Date.now()};today();save()}
const due=()=>W.filter(x=>S[x.w]&&S[x.w].d<=dayNo()), wrongs=()=>W.filter(x=>S[x.w]?.m>0), seen=L=>L.filter(x=>S[x.w]).length;
const sets=()=>Math.ceil(W.length/PER), setOf=n=>W.slice((n-1)*PER,n*PER), many=()=>meta.nw||10;
/* 고른 단계부터 아직 안 본 단어 */
const level=()=>meta.lv||ORD[0], fresh=()=>{const i=Math.max(0,W.findIndex(x=>x.lv===level()));return W.slice(i).filter(x=>!S[x.w])};
const rootOf=w=>{const p=P.w[w];return p?p[2]??p[0][p[1]][0]:undefined}, name=r=>r.replace(/_.*/,''), family=r=>(FAM[r]||[]).map(w=>byW.get(w));
/* 오늘 새로 볼 단어: 같은 뿌리를 많게는 다섯 개 묶어 앞에 두고, 나머지는 순서대로 */
function plan(){
  const F=fresh(),n=many();if(!F.length)return{root:'',g:[],rest:[]};
  const lv=F[0].lv,top=ORD.indexOf(lv)+(lv===ORD[0]?0:1),near=F.filter(x=>x.lv===lv);let root='',g=[];
  for(const x of near){const r=rootOf(x.w);if(!P.r[r])continue;const c=family(r).filter(y=>!S[y.w]&&ORD.indexOf(y.lv)<=top);if(c.length>=3){root=r;g=c.slice(0,Math.min(5,n));break}}
  return{root,g,rest:F.filter(x=>!g.includes(x)).slice(0,n-g.length)};
}
function streak(){let t=dayNo(),n=0;if(!meta.log[t])t--;while(meta.log[t]){n++;t--}return n}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(a,b)=>b?Math.round(a/b*100):0, num=n=>n.toLocaleString();

const voices=()=>window.speechSynthesis?.getVoices().filter(v=>/^en/i.test(v.lang))||[];
function say(t){const y=window.speechSynthesis;if(!y)return;const v=voices();y.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v.find(x=>/en.US/.test(x.lang))||v[0]||null;u.lang=u.voice?.lang||'en-US';u.rate=.9;y.speak(u)}
voices();
const spk=(t,l='듣기')=>`<button class="link" type="button" data-say="${esc(t)}" aria-label="${esc(t)} 듣기">${l}</button>`;
const mark=([e,,a,b])=>esc(e.slice(0,a))+'<b>'+esc(e.slice(a,b))+'</b>'+esc(e.slice(b));
const gap=([e,,a,b])=>esc(e.slice(0,a))+'<span class="gap" aria-label="빈칸">&nbsp;</span>'+esc(e.slice(b));
const ex=e=>`<div class="ex"><p class="en" lang="en">${mark(e)} ${spk(e[0])}</p><p class="sub">${esc(e[1])}</p></div>`;
/* 목록에서는 뿌리만 빨갛게 */
const tint=w=>P.w[w]&&P.r[rootOf(w)]?P.w[w][0].map(([s],i)=>i===P.w[w][1]?`<b>${esc(s)}</b>`:esc(s)).join(''):esc(w);
const item=x=>`<li><a href="#word-${esc(x.w)}"><span class="en" lang="en">${tint(x.w)}</span><span class="k">${esc(x.k)}</span></a></li>`;
const line=(a,b)=>`<div class="line" role="img" aria-label="${pct(a,b)}%"><i style="width:${pct(a,b)}%"></i></div>`;

/* 단어 얼굴. 뿌리 단어는 노랑과 빨강, 소리 단어는 파랑, 나머지는 남색. open이면 뜻을 본 뒤라 그림이 나온다 */
const seg=(L,one)=>L.map(([s,m])=>`<span class="${L.length===1||one?'one':''}"><u>${esc(s)}</u>${m?`<small>${esc(m)}</small>`:''}</span>`).join('');
function face(x,open){
  const w=x.w,p=P.w[w],m=P.m[w],pic=open&&SCENE[w]?`<svg class="scene" viewBox="0 0 390 430" aria-hidden="true">${SCENE[w]}</svg>`:'',c=`face ${open?'open':''} ${pic?'pic':''}`;
  if(p){const [L,r]=p,a=L.slice(0,r),z=L.slice(r+1);
    return`<div class="${c} root ${a.length?'hasa':''} ${z.length?'hasz':''} ${L[r][0]==='rupt'&&!z.length?'crack':''}" aria-label="${esc(w)}">${pic}<div class="word" lang="en">${a.length?`<div class="a">${seg(a)}</div>`:''}<div class="r">${seg([L[r]])}</div>${z.length?`<div class="z">${seg(z)}</div>`:''}</div></div>`}
  const sky=pic&&SKY[w]?` style="background:${SKY[w]}"`:'',h=Array.isArray(m)?esc(w.slice(0,m[0]))+`<mark>${esc(w.slice(m[0],m[1]))}</mark>`+esc(w.slice(m[1])):esc(w);
  return`<div class="${c} ${m?'blue':'navy'} ${pic&&DARK.includes(w)?'day':''}"${sky}>${pic}<div class="solo"><p class="big" lang="en">${h}</p>${pic?'':Array.isArray(m)?`<p class="hid"><mark>${esc(w.slice(m[0],m[1]))}</mark> ${esc(m[2])}</p>`:m?`<p class="snd" style="--n:${Math.max(1.35,[...m].length)}">${esc(m)}</p>`:open?'':`<p class="sen" lang="en">${mark(x.x[0])}</p>`}</div></div>`;
}
/* 글자가 화면 너비를 넘으면 들어올 때까지 줄인다 */
function fit(){$$('.word,.big,.cols').forEach(e=>{e.style.fontSize='';const room=e.parentElement.clientWidth-(e.matches('.big')?40:0);let f=parseFloat(getComputedStyle(e).fontSize),n=0;while(e.scrollWidth>room+1&&f>20&&n++<30){f*=.94;e.style.fontSize=f+'px'}})}
addEventListener('resize',fit);
/* 연상 풀이에서 소리를 크게 */
const tip=x=>{const m=P.m[x.w],t=P.w[x.w]||!x.m||x.w==='believe'?x.t:x.m;let h=esc(t);if(typeof m==='string'){const i=h.indexOf(esc(m));if(i>=0)h=h.slice(0,i)+`<b>${esc(m)}</b>`+h.slice(i+esc(m).length)}return`<p class="tip">${h}</p>`};
const text=x=>`<p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p><p class="mean">${esc(x.k)}</p>${tip(x)}${ex(x.x[0])}`;
const rest=(x,link)=>`${x.x.slice(1).map(ex).join('')}<dl>${x.m&&P.m[x.w]?`<dt>알아 두기</dt><dd>${esc(x.t)}</dd>`:''}<dt>함께 쓰는 말</dt><dd>${x.c.map(c=>`<span class="en">${esc(c[0])}</span> <span class="sub">${esc(c[1])}</span>`).join('<br>')}</dd>${x.s.length?`<dt>비슷한 말</dt><dd class="en">${x.s.map(s=>link&&byW.has(s)?`<a href="#word-${esc(s)}">${esc(s)}</a>`:esc(s)).join(', ')}</dd>`:''}${x.f?`<dt>헷갈리기 쉬운 말</dt><dd>${esc(x.f)}</dd>`:''}</dl>`;
const more=x=>`<details><summary>더 보기</summary>${rest(x)}</details>`;

/* 가운데 빨간 기둥에 뿌리를 맞춘 단어 줄 */
const cols=(L,r,k)=>`<div class="cols" lang="en"><p class="rm" lang="ko">${esc(P.r[r])}</p>${L.map(x=>{const [g,i]=P.w[x.w],j=s=>esc(s.map(y=>y[0]).join('')),z=j(g.slice(i+1));return`<a href="#word-${esc(x.w)}"><i>${j(g.slice(0,i))}</i><u>${esc(name(r))}</u><i>${z||(k?`<small>${esc(x.k.split(/[,;]/)[0])}</small>`:'')}</i></a>`}).join('')}</div>`;

/* 화면 */
const V={
home(){
  const {root,g,rest}=plan(), N=g.length+rest.length, d=Math.min(20,due().length), lv=(g[0]||rest[0])?.lv||level(), L=W.filter(y=>y.lv===lv), f=rest[0], show=root?g:rest.slice(0,5);
  main.innerHTML=`<section class="home ${root?'pillar':'blue'}"><div class="htop"><select id="from" aria-label="공부할 단계">${ORD.map(v=>`<option value="${v}" ${v===lv?'selected':''}>${LV[v]}</option>`).join('')}</select><a href="#stats">기록</a></div>
  ${root?cols(g,root):show.length?`<div class="five" lang="en">${show.map(x=>{const m=P.m[x.w];return`<p>${Array.isArray(m)?esc(x.w.slice(0,m[0]))+`<mark>${esc(x.w.slice(m[0],m[1]))}</mark>`+esc(x.w.slice(m[1])):esc(x.w)}</p>`}).join('')}</div>`:`<div class="five"><p>${d?'복습할 시간':'모두 외웠어요'}</p></div>`}
  <div class="go">${N||d?`<button class="main" data-go="today">시작하기<small>${[d&&`복습 ${d}개`,N&&`새 단어 ${N}개`].filter(Boolean).join(', ')}</small></button>`:''}</div></section>`;
  $('#from').onchange=e=>{meta.lv=+e.target.value;meta.gt=Date.now();save();V.home()};
},
roots(){
  const R=Object.keys(P.r).map(r=>{const L=family(r);return[r,L.length,seen(L)]}).sort((a,b)=>b[1]-a[1]);
  main.innerHTML=`<div class="wrap flat"><h1>뿌리</h1></div><div class="bands">${R.map(([r,n,s])=>{const t=`<b lang="en">${esc(name(r))}</b>`;return`<a href="#root-${esc(r)}" aria-label="${esc(name(r))}, ${esc(P.r[r])}, ${n}개 가운데 ${s}개 봤어요">${t}<span>${esc(P.r[r])}<small>${s?`${s} / `:''}${n}개</small></span><i style="clip-path:inset(0 ${100-pct(s,n)}% 0 0)">${t}<span>${esc(P.r[r])}<small>${s?`${s} / `:''}${n}개</small></span></i></a>`}).join('')}</div>`;
},
root(r){
  if(!P.r[r])return V.roots();const L=family(r);
  main.innerHTML=`<section class="home pillar tall"><div class="htop"><a href="#roots">뒤로</a></div>${cols(L,r,1)}<div class="go stick"><button class="main" data-go="root" data-n="${esc(r)}">${L.some(x=>!S[x.w])?'이 단어들 외우기':'퀴즈로 확인하기'}</button></div></section>`;
},
book(){
  const bad=wrongs().length,now=fresh()[0],cur=now?(W.indexOf(now)/PER|0)+1:0;
  main.innerHTML=`<div class="wrap"><h1>단어장</h1><input id="find" aria-label="단어나 뜻 찾기" placeholder="단어나 뜻 찾기" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><p id="cnt" class="sub" role="status"></p><ul class="list" id="res"></ul>
  <div id="all">${bad?`<a class="rowl" href="#wrong"><span>틀린 단어</span><span class="sub">${num(bad)}개</span></a>`:''}${ORD.map(v=>{const L=W.filter(x=>x.lv===v),D=[];for(let i=1;i<=sets();i++)if(setOf(i)[0].lv===v)D.push(i);
    return`<details class="lv" ${D.includes(cur)&&seen(L)?'open':''}><summary><span>${LV[v]}</span><span class="sub">${num(seen(L))} / ${num(L.length)}</span>${line(seen(L),L.length)}</summary>${D.map((i,j)=>{const Q=setOf(i);return`<a class="rowl" href="#set-${i}"><span>${j*PER+1}–${j*PER+Q.length}</span><span class="en sub" lang="en">${esc(Q[0].w)}, ${esc(Q[1].w)}</span>${line(seen(Q),Q.length)}</a>`}).join('')}</details>`}).join('')}</div></div>`;
  const f=$('#find');f.value=lastQ;f.oninput=()=>{lastQ=f.value;const q=f.value.trim().toLowerCase();
    const R=!q?[]:/[가-힣]/.test(q)?W.filter(x=>x.k.includes(q)):W.filter(x=>x.w.includes(q)).sort((a,b)=>!a.w.startsWith(q)-!b.w.startsWith(q)||a.w.length-b.w.length);
    $('#all').hidden=!!q;$('#cnt').textContent=q?(R.length?`${num(R.length)}개${R.length>60?' 가운데 60개':''}`:'찾는 단어가 없어요. 철자를 확인해 보세요.'):'';$('#res').innerHTML=R.slice(0,60).map(item).join('')};f.oninput();
},
set(n){
  n=Math.max(1,Math.min(sets(),+n||1));const L=setOf(n),k=L.length-seen(L),j=(n*PER-PER)-W.findIndex(x=>x.lv===L[0].lv);
  main.innerHTML=`<div class="wrap"><p><a class="back" href="#book">뒤로</a></p><h1>${LV[L[0].lv]} ${j+1}–${j+L.length}</h1><p class="tools">${k?`<button class="link" data-go="cards" data-n="${n}">외우기</button>`:''}<button class="link" data-go="quiz" data-n="${n}">퀴즈</button><button class="link" data-go="spell" data-n="${n}">철자 쓰기</button><button class="link" data-hide aria-pressed="false">뜻 가리기</button></p><ul class="list">${L.map(item).join('')}</ul></div>`;
},
wrong(){
  const L=wrongs();
  main.innerHTML=`<div class="wrap"><p><a class="back" href="#book">뒤로</a></p><h1>틀린 단어</h1>${L.length?`<p class="sub">두 번 맞히면 여기서 빠져요.</p><p class="tools"><button class="link" data-go="wrong">다시 풀기</button><button class="link" data-hide aria-pressed="false">뜻 가리기</button></p><ul class="list">${L.slice(0,300).map(item).join('')}</ul>`:'<p>틀린 단어가 없어요.</p>'}</div>`;
},
word(w){
  const x=byW.get(w);if(!x)return V.book();const s=S[w],r=rootOf(w);
  main.innerHTML=`<div class="study view"><div class="top"><a class="link" href="#set-${(W.indexOf(x)/PER|0)+1}" data-back>뒤로</a></div>${face(x,1)}<div class="text">${text(x)}${P.r[r]?`<p class="kin"><a href="#root-${esc(r)}">${esc(name(r))}에서 나온 단어 ${FAM[r].length}개</a></p>`:''}${rest(x,1)}<p class="sub">${s?(s.d<=dayNo()?'지금 복습할 때예요.':`${s.d-dayNo()}일 뒤에 다시 나와요.`):'아직 보지 않은 단어예요.'}</p></div></div>`;
},
stats(){
  const t=dayNo(), D=[...Array(7)].map((_,i)=>t-6+i), mx=Math.max(1,...D.map(d=>meta.log[d]?.n||0)), done=Object.keys(P.r).filter(r=>family(r).every(x=>S[x.w])).length;
  main.innerHTML=`<section class="total"><div><a href="#home">뒤로</a><b>${num(seen(W))}</b><p>지금까지 본 단어</p></div></section><div class="wrap flat"><div class="nums"><div><b>${num(W.filter(x=>S[x.w]?.b>=6).length)}</b>오래 외운 단어</div><div><b>${done}</b>모두 본 뿌리</div><div><b>${streak()}일</b>이어서 공부</div></div>
  <h2>최근 7일</h2><div class="week">${D.map(d=>{const n=meta.log[d]?.n||0;return`<div>${n||''}<i style="height:${n/mx*70}%"></i>${'목금토일월화수'[d%7]}</div>`}).join('')}</div>
  <h2>하루 새 단어</h2><select id="nw" aria-label="하루 새 단어 수">${[5,10,20,30,50].map(n=>`<option value="${n}" ${n===many()?'selected':''}>${n}개</option>`).join('')}</select>
  <details class="move"><summary>다른 기기로 기록 옮기기</summary><p class="sub">복사한 기록을 다른 기기의 이 자리에 붙여 넣으세요. 원래 기록과 합쳐져요.</p><textarea id="rec" aria-label="기록 코드" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><div class="two"><button id="copy">복사하기</button><button id="paste">가져오기</button></div><p id="recmsg" role="status"></p></details></div>`;
  $('#nw').onchange=e=>{meta.nw=+e.target.value;save()};
  const R=$('#rec'),tell=t=>$('#recmsg').textContent=t;
  $('#copy').onclick=async()=>{const n=Object.keys(S).length;if(!n&&!Object.keys(meta.log).length)return tell('아직 옮길 기록이 없어요.');
    R.value=JSON.stringify({vm:1,S,meta});R.focus();R.select();let ok=false;try{await navigator.clipboard.writeText(R.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    tell(ok?`단어 ${num(n)}개의 기록을 복사했어요.`:'자동으로 복사하지 못했어요. 위 칸의 글자를 모두 골라 복사하세요.')};
  $('#paste').onclick=()=>{let n;try{n=mergeIn(JSON.parse(R.value))}catch{return tell('기록 코드가 아니에요. 복사한 내용을 처음부터 끝까지 붙여 넣으세요.')}
    V.stats();$('.move').open=true;$('#recmsg').textContent=n?`단어 ${num(n)}개의 기록을 가져왔어요.`:'이미 모두 들어 있는 기록이에요.'};
}};
/* 옮겨 온 기록 합치기: 단어마다 더 최근 기록을 남긴다 */
function mergeIn(o){
  if(o?.vm!==1||typeof o.S!=='object'||typeof o.meta?.log!=='object')throw 0;let n=0;const fin=(...a)=>a.every(Number.isFinite);
  for(const[w,s]of Object.entries(o.S))if(byW.has(w)&&s&&fin(s.b,s.d,s.r,s.x,s.m,s.t)&&s.b>=0&&s.b<GAP.length&&!(S[w]?.t>=s.t)){S[w]={b:s.b,d:s.d,r:s.r,x:s.x,m:s.m,t:s.t};n++}
  for(const[k,l]of Object.entries(o.meta.log))if(/^\d+$/.test(k)&&l&&fin(l.n,l.r)&&!(meta.log[k]?.n>=l.n))meta.log[k]={n:l.n,r:l.r};
  if(fin(o.meta.gt,o.meta.goal)&&o.meta.gt>(meta.gt||0)){meta.goal=o.meta.goal;meta.lv=ORD.includes(o.meta.lv)?o.meta.lv:0;meta.gt=o.meta.gt}
  save();return n;
}

/* 공부: 카드는 보고 떠올리고 뒤집는다. 몰랐던 단어는 끝에 한 번 더 나온다 */
const KIND=x=>{const r=rootOf(x.w),p=P.w[x.w];return P.r[r]&&p[1]===p[0].length-1&&p[1]>0&&Math.random()<.7?'join':['ko','en','cloze'][Math.random()*3|0]};
function start(L,mode,root){if(!L.length)return;ses={back:location.hash||'#home',mode,root:root||'',i:0,n:L.length,ok:0,bad:[],q:L.map(x=>({w:x.w,m:mode==='quiz'?KIND(x):mode}))};step()}
const keep=()=>store.set('now',ses);
function leave(){const b=ses?.back||'#home';ses=null;keep();document.body.classList.remove('busy');return b}
/* 뜻이 겹치거나 비슷한 말인 단어는 보기에서 뺀다 */
const toks=x=>x.k.split(/[;,()]/).map(s=>s.trim().replace(/[~\s]/g,'')).filter(Boolean);
function options(x){
  const a=W.indexOf(x), T=toks(x), bad=y=>y===x||x.s.includes(y.w)||y.s.includes(x.w)||x.s.some(s=>y.s.includes(s))||toks(y).some(t=>T.some(u=>u===t||(u.length>1&&t.includes(u))||(t.length>1&&u.includes(t))));
  const P=W.slice(Math.max(0,a-150),a+150).filter(y=>!bad(y)), same=P.filter(y=>y.p[0]===x.p[0]);
  return mix([x,...mix(same.length>=3?same:P).slice(0,3)]);
}
/* 앞부분 고르기: 같은 뿌리의 다른 앞부분을 보기로 쓴다 */
const front=w=>P.w[w][0].slice(0,P.w[w][1]).map(s=>s[0]).join('');
function joins(x){const r=rootOf(x.w),a=front(x.w),pool=[...family(r).filter(y=>P.w[y.w][1]>0).map(y=>front(y.w)),...mix(['re','in','ex','con','de','pro','sub','trans'])];return mix([a,...[...new Set(pool)].filter(f=>f!==a&&(!byW.has(f+name(r))||byW.get(f+name(r)).k!==x.k)).slice(0,3)])}
const top=()=>`<div class="top"><button class="link" data-quit>그만하기</button><span>${ses.i+1} / ${ses.q.length}</span></div>`;
function step(){
  const s=ses;document.body.classList.add('busy');scrollTo(0,0);if(s.i>=s.q.length)return finish();
  const c=s.q[s.i],x=byW.get(c.w);if(!x||(c.m==='join'&&!P.w[c.w])){s.i++;return step()}
  c.m==='card'?card(s,c,x):quiz(s,c,x);
}
function card(s,c,x){
  main.innerHTML=c.open?`<div class="study">${top()}${face(x,1)}<div class="text">${text(x)}${more(x)}</div><div class="two foot"><button id="no">몰랐어요</button><button class="main" id="yes">알았어요</button></div></div>`
  :`<div class="study ask1">${top()}${face(x)}<div class="foot"><button class="link" data-say="${esc(x.w)}">소리 듣기</button><button class="main" id="show">뜻 보기</button></div></div>`;keep();fit();
  if(!c.open){$('#show').onclick=()=>{c.open=1;scrollTo(0,0);card(s,c,x)};return}
  const go=ok=>{if(!c.again)S[x.w]?grade(x.w,ok):meet(x.w,ok);if(ok){if(!c.again)s.ok++}else{if(!s.bad.includes(x.w))s.bad.push(x.w);if((c.again||0)<2)s.q.push({w:x.w,m:'card',again:(c.again||0)+1})}s.i++;step()};
  $('#no').onclick=()=>go(false);$('#yes').onclick=()=>go(true);
}
function quiz(s,c,x){
  const E=c.m!=='ko',T=c.m==='spell',J=c.m==='join',r=name(rootOf(x.w)||''),e=x.x[c.e??=Math.random()*x.x.length|0];if(!c.o&&!T)c.o=J?joins(x):options(x).map(y=>y.w);
  main.innerHTML=`<div class="study quiz ${J?'join':''}">${top()}<div class="q">${{ko:()=>`<p class="big" lang="en">${esc(x.w)}</p>`,en:()=>`<p class="mean">${esc(x.k)}</p>`,join:()=>`<p class="mean">${esc(x.k)}</p>`,cloze:()=>`<p class="sent" lang="en">${gap(e)}</p><p class="sub">${esc(e[1])}</p>`,spell:()=>`<p class="mean">${esc(x.k)}</p><p class="sub">${esc(x.w[0])}로 시작하는 ${x.w.length}글자</p>`}[c.m]()}</div>
  ${T?'<form id="sp"><input id="ans" class="en" aria-label="철자 쓰기" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="main">확인</button></form>':J?`<div class="cols opts" lang="en">${c.o.map(f=>`<button data-o="${esc(f)}" aria-label="${esc(f+r)}"><i>${esc(f)}</i><u>${esc(r)}</u><i></i></button>`).join('')}</div>`:`<div class="opts">${c.o.map(w=>`<button data-o="${esc(w)}" ${E?'class="en" lang="en"':''}>${esc(E?w:byW.get(w)?.k||'')}</button>`).join('')}</div>`}<div id="fb" role="status"></div></div>`;
  const right=J?front(x.w):x.w;
  const done=(a,isNew)=>{
    const ok=a===right;if(isNew){c.a=a;grade(x.w,ok);ok?s.ok++:s.bad.push(x.w);keep()}
    $$('[data-o]').forEach(b=>{b.disabled=true;if(b.dataset.o===right)b.classList.add('yes');else if(b.dataset.o===a)b.classList.add('no')});$$('#sp *').forEach(b=>b.disabled=true);if(T)$('#ans').value=a,$('#sp button').hidden=true;
    $('#fb').innerHTML=`<p class="${ok?'good':'bad'}">${ok?'맞았어요':'틀렸어요'}</p><p><b class="en">${esc(x.w)}</b> ${esc(x.k)}</p>${ok?'':tip(x)}<button class="main" id="next">다음</button>`;
    $('#next').onclick=()=>{s.i++;step()};$('#next').focus({preventScroll:true});scrollTo(0,document.documentElement.scrollHeight);
  };
  $$('[data-o]').forEach(b=>b.onclick=()=>done(b.dataset.o,true));
  if(T){$('#sp').onsubmit=ev=>{ev.preventDefault();const v=$('#ans').value.trim().toLowerCase();if(v)done(v,true)};$('#ans').focus()}
  keep();fit();if(c.a!=null)done(c.a,false);
}
function finish(){
  const s=ses,b=[...new Set(s.bad)].map(w=>byW.get(w)).filter(Boolean),C=s.mode==='card',all=[...new Set(s.q.map(c=>c.w))].map(w=>byW.get(w)).filter(Boolean),r=C?s.root:'',G=r?all.filter(x=>rootOf(x.w)===r).slice(0,8):[],back=leave();
  main.innerHTML=`<section class="home end ${G.length?'pillar':'blue'}"><div class="say"><h1>${C?`${s.n}개를 봤어요`:`${s.n}문제 중 ${s.ok}개 맞았어요`}</h1><p class="sub">${b.length?`${C?'몰랐던':'틀린'} 단어 ${b.length}개는 내일 다시 나와요.`:C?'모두 아는 단어였어요.':'모두 맞았어요.'}</p></div>
  ${G.length?cols(G,r,1):b.length?`<ul class="list">${b.slice(0,6).map(item).join('')}</ul>`:'<div></div>'}
  <div class="go">${C||b.length?`<button class="main" id="more">${C?'퀴즈로 확인하기':'틀린 단어 다시 풀기'}</button>`:''}<a class="btn" href="#home">끝내기</a></div></section>`;document.body.classList.add('busy');fit();
  if($('#more'))$('#more').onclick=()=>{start(mix(C?all:b).slice(0,20),s.mode==='spell'?'spell':'quiz',s.root);ses.back=back};
}

main.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-back]');if(!t)return;const d=t.dataset,L=()=>setOf(+d.n);
  if(d.say)say(d.say);
  else if('back'in d){if(moved){e.preventDefault();e.stopPropagation();history.back()}}
  else if('hide'in d){const on=$('.list').classList.toggle('hide');t.setAttribute('aria-pressed',on);t.textContent=on?'뜻 보이기':'뜻 가리기'}
  else if('quit'in d){const b=leave();if(location.hash===b||(!location.hash&&b==='#home'))route();else location.hash=b}
  else if(d.go==='today'){const p=plan();start([...mix(due()).slice(0,20),...p.g,...p.rest],'card',p.root)}
  else if(d.go==='root'){const F=family(d.n),N=F.filter(x=>!S[x.w]);N.length?start(N.slice(0,10),'card',d.n):start(mix(F).slice(0,20),'quiz',d.n)}
  else if(d.go==='cards')start(L().filter(x=>!S[x.w]).slice(0,many()),'card');
  else if(d.go==='quiz')start(mix(L()).slice(0,20),'quiz');
  else if(d.go==='spell')start(mix(L()).slice(0,20),'spell');
  else if(d.go==='wrong')start(mix(wrongs()).slice(0,20),'quiz');
});
addEventListener('keydown',e=>{
  if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
  const o=$$('[data-o]:not(:disabled)')[+e.key-1];if(o)o.click();else if(e.key==='1')$('#no')?.click();else if(e.key==='2')$('#yes')?.click();else if(e.key===' '&&!e.target.matches('button,a,summary')){e.preventDefault();$('#show')?.click()}
});
let moved=false;
function route(){
  const [,v='home',a]=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[],k={days:'book',search:'book',day:'set'}[v]||(V[v]?v:'home'),t={set:'book',wrong:'book',word:'book',root:'roots',stats:'home'}[k]||k;
  document.body.classList.remove('busy');$$('#nav a').forEach(n=>n.hash.slice(1)===t?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
  scrollTo(0,0);V[k](a);fit();
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.defaultPrevented&&a.hash===(location.hash||'#home')){e.preventDefault();if(ses)leave();route()}});
addEventListener('hashchange',()=>{moved=true;if(ses)leave();if(W.length)route()});

(async()=>{
  try{
    const ix=await(await fetch('data/index.json')).json(),pp=fetch('data/parts.json').then(r=>{if(!r.ok)throw 0;return r.json()});let n=0;
    const parts=await Promise.all(ix.files.map(async f=>{const r=await fetch('data/'+f);if(!r.ok)throw 0;const j=await r.json();n+=j.length;$('#load').textContent=`단어를 불러오고 있어요. ${pct(n,ix.total)}%`;return j}));
    W=parts.flat();byW=new Map(W.map(x=>[x.w,x]));P=await pp;W.forEach(x=>{const r=rootOf(x.w);if(P.r[r])(FAM[r]||=[]).push(x.w)});
  }catch{$('#load').textContent='단어를 불러오지 못했어요. 새로 고침해 주세요.';return}
  S=store.get('state')||{};meta={...meta,...store.get('meta')};
  const p=store.get('now');route();if(p?.q&&p.i<p.q.length){ses=p;step()}
  document.fonts?.ready.then(fit);
})();
}
