{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], main=$('#main'), dlg=$('#dlg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LV=['','중학 기본','중학 심화','고등 기본','수능 필수','수능 고난도','토익·공무원','토플·텝스·편입','GRE·최상급','초등 기초'], POS={n:'명사',v:'동사',adj:'형용사',adv:'부사',prep:'전치사',conj:'접속사',pron:'대명사',det:'한정사',int:'감탄사'};
const ORD=[9,1,2,3,4,5,6,7,8]; /* 초등 기초가 맨 앞 */
const PER=50, SET=10, GAP=[0,1,2,4,7,15,30,60,120];
let W=[], byW=new Map(), S={}, meta={goal:50,log:{}}, ses=null, tab=null, fresh=0;

const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); /* 사용자의 현지 날짜 */
const store={get(k){try{return JSON.parse(localStorage.getItem('vm.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('vm.'+k,JSON.stringify(v))}catch{}}};
const save=()=>{store.set('state',S);store.set('meta',meta)};
const night=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};

/* 간격 반복. S[단어]={b:단계,d:다시 볼 날,r:맞힘,x:틀림,m:남은 모래주머니,t:시각} */
const today=()=>meta.log[dayNo()]||(meta.log[dayNo()]={n:0,r:0});
function grade(w,ok){
  const t=dayNo(), s=S[w]||{b:0,d:t,r:0,x:0,m:0};
  if(ok){s.r++;if(s.d<=t){s.b=Math.min(s.b+1,GAP.length-1);s.d=t+GAP[s.b]}if(s.m)s.m--}
  else{s.x++;s.b=1;s.d=t+1;s.m=2}
  s.t=Date.now();S[w]=s;const l=today();l.n++;if(ok)l.r++;save();
}
/* 처음 만난 단어: 알던 것은 4일 뒤, 새로 배운 것은 내일. 처음 봐서 모르는 것은 틀린 것으로 세지 않는다 */
function meet(w,knew){if(S[w])return;const b=knew?3:1;S[w]={b,d:dayNo()+GAP[b],r:0,x:0,m:0,t:Date.now()};today();save()}
const due=()=>W.filter(x=>S[x.w]&&S[x.w].d<=dayNo()), wrongs=()=>W.filter(x=>S[x.w]?.m>0), height=()=>W.length?seen(W):Object.keys(S).length;
const days=()=>Math.ceil(W.length/PER), dayWords=n=>W.slice((n-1)*PER,n*PER), seen=L=>L.filter(x=>S[x.w]).length;
const firstDay=lv=>{const i=W.findIndex(x=>x.lv===lv);return i<0?1:(i/PER|0)+1};
const curDay=()=>{for(let i=firstDay(meta.lv||ORD[0]);i<=days();i++)if(dayWords(i).some(x=>!S[x.w]))return i;return days()};
function streak(){let t=dayNo(),n=0;if(!meta.log[t])t--;while(meta.log[t]){n++;t--}return n}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(a,b)=>b?Math.round(a/b*100):0, num=n=>n.toLocaleString();

const voices=()=>window.speechSynthesis?.getVoices().filter(v=>/^en/i.test(v.lang))||[];
function say(t){const y=window.speechSynthesis;if(!y)return;const v=voices();y.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v.find(x=>/en.US/.test(x.lang))||v[0]||null;u.lang=u.voice?.lang||'en-US';u.rate=.9;y.speak(u)}
voices();
const spk=(t,c='say',l='소리 듣기')=>`<button class="${c}" type="button" data-say="${esc(t)}" aria-label="${esc(t)} 소리 듣기">${l}</button>`;
const mark=([e,,a,b])=>esc(e.slice(0,a))+'<mark>'+esc(e.slice(a,b))+'</mark>'+esc(e.slice(b));
const gap=([e,,a,b])=>esc(e.slice(0,a))+'<span class="gap" aria-label="빈칸">&nbsp;</span>'+esc(e.slice(b));
const eul=t=>t+((t.charCodeAt(t.length-1)-44032)%28>0?'을':'를');
const pos=x=>x.p.map(p=>POS[p]).join('·');
const face=mood=>`<svg viewBox="-34 -36 68 70" aria-hidden="true">${penguin(0,0,1,mood)}</svg>`;
const tip=x=>`<div class="tip">${face('joy')}${esc(x.m||x.t)}</div>`;
const exs=x=>x.x.map(e=>`<div class="ex"><span class="en" lang="en">${mark(e)}</span><span class="sub">${esc(e[1])}</span><br>${spk(e[0],'','문장 듣기')}</div>`).join('');
const bits=(x,link)=>`<dl class="bits">${x.m?`<dt>알아 두기</dt><dd>${esc(x.t)}</dd>`:''}<dt>함께 쓰는 말</dt><dd>${x.c.map(c=>`<span class="en">${esc(c[0])}</span> <span class="sub">${esc(c[1])}</span>`).join('<br>')}</dd>${x.s.length?`<dt>비슷한 말</dt><dd class="en">${x.s.map(s=>link&&byW.has(s)?`<a href="#word-${esc(s)}">${esc(s)}</a>`:esc(s)).join(', ')}</dd>`:''}${x.f?`<dt>헷갈리기 쉬운 말</dt><dd>${esc(x.f)}</dd>`:''}</dl>`;
const big=x=>`<p class="big ${x.w.length>9?'long':''}" lang="en">${esc(x.w)}</p>`;
const item=x=>`<li><a lang="en" href="#word-${esc(x.w)}">${esc(x.w)}</a><button class="k" type="button" data-open>${esc(x.k)}</button>${spk(x.w,'s','듣기')}</li>`;
const mini=`<svg viewBox="-112 -204 224 350" aria-hidden="true">${balloon(0)}</svg>`;

/* 화면 */
const V={
home(){
  const h=height(), n=curDay(), left=dayWords(n).filter(x=>!S[x.w]), d=due().length, bad=wrongs(), l=meta.log[dayNo()]||{n:0,r:0}, N=nextSpot(h), P=lastSpot(h), k=Math.min(SET,left.length), any=Object.keys(S).length;
  const w=bad[0]||W.find(x=>x.m&&S[x.w])||W.find(x=>x.m), lv=dayWords(n)[0].lv, L=W.filter(x=>x.lv===lv);
  main.innerHTML=`<div class="home"><section class="sky" aria-label="지금 높이 ${num(h)}미터">${scene(h,{bags:bad.length,fire:Math.min(1,l.n/meta.goal),night:night(),mood:bad.length>9?'sad':''})}
  <div class="alt"><b>${num(h)}m</b><span>${N?`${esc(N[1])}까지 ${num(N[0]-h)}m`:'하늘 꼭대기에 닿았어요!'}</span></div><div class="goal">오늘 푼 문제<b>${l.n} / ${meta.goal}</b>${streak()?`${streak()}일째 비행`:'첫 비행 준비 끝'}</div></section>
  <section class="panel"><div class="go">${left.length?`<button class="main" data-go="learn" data-day="${n}"><span>새 단어 ${k}개로 ${k}m 올라가기</span></button>`:`<p class="pass">이 단계까지 모두 외웠어요!</p>`}
  <div class="two"><button data-go="due" ${d?'':'disabled'}><b>복습 ${d}개</b><span>${d?'20개씩 다시 보기':'지금은 볼 것이 없어요'}</span></button><button data-go="wrong" ${bad.length?'':'disabled'}><b>모래주머니 ${bad.length}개</b><span>${bad.length?'틀린 단어 떼어 내기':'틀린 단어가 없어요'}</span></button></div>
  <div class="lvpick"><label for="from">지금 단계</label><select id="from">${ORD.map(v=>`<option value="${v}" ${v===lv?'selected':''}>${LV[v]}</option>`).join('')}</select></div>
  <div><div class="track" role="img" aria-label="${LV[lv]} ${pct(seen(L),L.length)}%"><i style="width:${pct(seen(L),L.length)}%"></i></div><p class="sub small" style="margin-top:6px">${LV[lv]} ${num(L.length)}개 중 ${num(seen(L))}개를 만났어요</p></div></div>
  ${w?`<a class="word1" href="#word-${esc(w.w)}"><b lang="en">${esc(w.w)}</b> ${esc(w.k)}<p class="sub">${esc(w.m||w.t)}</p></a>`:''}</section></div>`;
  $('#from').onchange=e=>{meta.lv=+e.target.value;meta.gt=Date.now();save();V.home()};
  if(!any&&!meta.lv)pickLevel();
},
map(){
  const c=curDay();
  main.innerHTML=[...ORD].reverse().map((v,i)=>{const r=(8-i)/8,D=[];for(let j=1;j<=days();j++)if(dayWords(j)[0].lv===v)D.push(j);
    const [a]=skyAt(Math.min(12000,(r+.06)*12000),night()),[b]=skyAt(r*12000,night()),L=W.filter(x=>x.lv===v);
    return`<section class="band ${!night()&&r<.45?'day':''}" style="background:linear-gradient(${a},${b})"><div><h2>${LV[v]}</h2><p>${num(L.length)}개 중 ${num(seen(L))}개</p><div class="dots">${D.map(j=>{const Q=dayWords(j),p=pct(seen(Q),Q.length);return`<a href="#day-${j}" style="--p:${p}" class="${p===100?'full':''} ${j===c?'here':''}" aria-label="${j}번째 묶음, ${p}% 만남"><span>${j}</span></a>`}).join('')}</div></div></section>`}).join('');
  requestAnimationFrame(()=>$('.here')?.scrollIntoView({block:'center'}));
},
day(n){
  n=Math.max(1,Math.min(days(),+n||1));const L=dayWords(n),k=L.length-seen(L);
  main.innerHTML=`<div class="wrap"><p class="sub"><a href="#map">지도</a> · ${LV[L[0].lv]}</p><h1>${n}번째 묶음</h1><p class="sub" style="margin:6px 0 16px">${L.length}개 중 ${seen(L)}개를 만났어요</p>
  <div class="row">${k?`<button class="main" data-go="learn" data-day="${n}">새 단어 ${Math.min(SET,k)}개</button>`:''}<button class="${k?'':'main'}" data-go="quiz" data-day="${n}">퀴즈 20문제</button><button data-fog aria-pressed="false">구름으로 뜻 가리기</button></div>
  <ul class="list">${L.map(item).join('')}</ul><div class="row">${n>1?`<a class="btn" href="#day-${n-1}">${n-1}번째</a>`:''}${n<days()?`<a class="btn" href="#day-${n+1}">${n+1}번째</a>`:''}</div></div>`;
},
wrong(){
  const L=wrongs();
  main.innerHTML=`<div class="wrap"><h1>모래주머니</h1>${L.length?`<p style="margin:8px 0 16px">틀린 단어 ${L.length}개가 매달려 있어요. 두 번 맞히면 떨어져요.</p><div class="row"><button class="main" data-go="wrong">떼어 내러 가기</button><button data-fog aria-pressed="false">구름으로 뜻 가리기</button></div><ul class="list">${L.slice(0,300).map(item).join('')}</ul>`:'<p style="margin:8px 0 16px">매달린 단어가 없어요. 틀린 단어가 생기면 여기에 모여요.</p><a class="btn main" href="#home">하늘로 가기</a>'}</div>`;
},
play(){
  const G=[['pair','짝 맞추기','단어와 뜻 다섯 쌍을 이어요','#ffd23f'],['spell','글자 조각','흩어진 글자로 단어를 만들어요','#9fe3b9'],['listen','귀로 찾기','소리만 듣고 뜻을 골라요','#a9d8ff'],['cloze','빈칸 채우기','문장에 맞는 단어를 넣어요','#ffb8a6'],['ko','뜻 고르기','단어를 보고 뜻을 골라요','#d9ccff'],['en','단어 고르기','뜻을 보고 단어를 골라요','#ffe7a3'],['mix','모두 섞기','어떤 문제가 나올지 몰라요','#ffffff']], p=store.get('quiz')||{};
  main.innerHTML=`<div class="wrap"><h1>놀이</h1><div class="row" style="margin-top:14px"><label class="small sub">어떤 단어로<select id="range">${[['seen','만난 단어'],['bad','모래주머니'],['cur','지금 묶음'],...ORD.map(v=>[String(v),LV[v]])].map(([v,l])=>`<option value="${v}" ${p.range===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="small sub">몇 문제<select id="many">${[10,20,30,50].map(v=>`<option ${+p.n===v?'selected':''}>${v}</option>`).join('')}</select></label></div>
  <p id="msg" role="status" style="margin-top:10px"></p><div class="games">${G.map(([m,t,s,c])=>`<button data-game="${m}" style="background:${c}"><b>${t}</b><span>${s}</span></button>`).join('')}</div></div>`;
},
search(){
  main.innerHTML=`<div class="wrap"><h1>찾기</h1><label for="find" class="sub" style="display:block;margin:12px 0 6px">영어 단어나 우리말 뜻</label><input id="find" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><p id="cnt" class="sub small" role="status" style="margin-top:12px"></p><ul class="list" id="res"></ul></div>`;
  const f=$('#find');f.value=lastQ;f.oninput=()=>{lastQ=f.value;const q=f.value.trim().toLowerCase();
    const R=!q?[]:/[가-힣]/.test(q)?W.filter(x=>x.k.includes(q)):W.filter(x=>x.w.includes(q)).sort((a,b)=>!a.w.startsWith(q)-!b.w.startsWith(q)||a.w.length-b.w.length);
    $('#cnt').textContent=q?(R.length?`${num(R.length)}개를 찾았어요${R.length>60?'. 60개까지 보여요':''}`:'찾는 단어가 없어요. 철자를 확인해 보세요.'):'';$('#res').innerHTML=R.slice(0,60).map(item).join('')};f.oninput();f.focus();
},
word(w){
  const x=byW.get(w);if(!x)return V.search();const i=W.indexOf(x),s=S[w],n=(i/PER|0)+1;
  main.innerHTML=`<div class="wrap"><p class="sub"><a href="#day-${n}">${n}번째 묶음</a> · ${LV[x.lv]}</p><div style="margin:14px 0 10px">${big(x)}<p class="ipa">/${esc(x.i)}/</p></div>${spk(w)}
  <p class="mean" style="margin-top:18px">${esc(x.k)}</p><p class="sub small">${pos(x)}</p>${tip(x)}${exs(x)}${bits(x,1)}
  <p class="sub small" style="margin-top:18px">${s?`맞힘 ${s.r}번, 틀림 ${s.x}번. ${s.d<=dayNo()?'지금 복습할 때예요.':`${s.d-dayNo()}일 뒤에 다시 나와요.`}`:'아직 만나지 않은 단어예요.'}</p>
  <div class="row" style="margin-top:14px">${i?`<a class="btn en" href="#word-${W[i-1].w}">${W[i-1].w}</a>`:''}${W[i+1]?`<a class="btn en" href="#word-${W[i+1].w}">${W[i+1].w}</a>`:''}</div></div>`;
},
stats(){
  const t=dayNo(), D=[...Array(14)].map((_,i)=>t-13+i), mx=Math.max(1,...D.map(d=>meta.log[d]?.n||0)), all=Object.values(meta.log).reduce((a,l)=>[a[0]+l.n,a[1]+l.r],[0,0]), h=height();
  main.innerHTML=`<div class="wrap"><h1>비행 기록</h1><div class="nums"><div><b>${num(h)}m</b>지금 높이</div><div><b>${num(W.filter(x=>S[x.w]?.b>=6).length)}</b>오래 기억하는 단어</div><div><b>${all[0]?pct(all[1],all[0])+'%':'없음'}</b>정답률</div><div><b>${streak()}일</b>이어서 비행</div></div>
  <h2>지나온 곳</h2><ul class="spots">${SPOTS.map(([m,l])=>`<li class="${h>=m?'got':''}">${l} ${num(m)}m</li>`).join('')}</ul>
  <h2>14일 동안 푼 문제</h2><div class="week">${D.map(d=>{const n=meta.log[d]?.n||0;return`<div>${n||''}<i style="height:${n/mx*70}%"></i>${new Date(d*864e5).getUTCDate()}</div>`}).join('')}</div>
  <h2>단계마다 만난 단어</h2>${ORD.map(v=>{const L=W.filter(x=>x.lv===v);return`<div class="lv"><span>${LV[v]}</span><div class="track"><i style="width:${pct(seen(L),L.length)}%"></i></div><span class="sub small">${num(seen(L))} / ${num(L.length)}</span></div>`}).join('')}
  <h2>하루 목표</h2><label for="goal" class="sub small">하루에 풀 문제 수</label><select id="goal">${[20,30,50,100,200].map(n=>`<option ${n===meta.goal?'selected':''}>${n}</option>`).join('')}</select>
  <h2>다른 기기로 옮기기</h2><p class="sub">여기서 복사한 기록을 다른 기기의 이 자리에 붙여 넣으세요. 원래 있던 기록은 지워지지 않고 합쳐져요.</p>
  <label for="rec" class="sub small" style="display:block;margin-top:10px">기록 코드</label><textarea id="rec" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
  <div class="row" style="margin-top:10px"><button id="copy">내 기록 복사</button><button id="paste">붙여 넣은 기록 가져오기</button></div><p id="recmsg" role="status" style="margin-top:10px"></p></div>`;
  $('#goal').onchange=e=>{meta.goal=+e.target.value;meta.gt=Date.now();save()};
  const R=$('#rec'),tell=t=>$('#recmsg').textContent=t;
  $('#copy').onclick=async()=>{const n=Object.keys(S).length;if(!n&&!Object.keys(meta.log).length)return tell('아직 옮길 기록이 없어요.');
    R.value=JSON.stringify({vm:1,S,meta});R.focus();R.select();let ok=false;try{await navigator.clipboard.writeText(R.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    tell(ok?`단어 ${num(n)}개의 기록을 복사했어요.`:'자동으로 복사하지 못했어요. 위 칸의 글자를 모두 골라 복사하세요.')};
  $('#paste').onclick=()=>{let n;try{n=mergeIn(JSON.parse(R.value))}catch{return tell('기록 코드가 아니에요. 복사한 내용을 처음부터 끝까지 붙여 넣으세요.')}
    V.stats();$('#recmsg').textContent=n?`단어 ${num(n)}개의 기록을 가져왔어요.`:'이미 모두 들어 있는 기록이에요.'};
}};
let lastQ='';
/* 옮겨 온 기록 합치기: 단어마다 더 최근 기록을 남긴다 */
function mergeIn(o){
  if(o?.vm!==1||typeof o.S!=='object'||typeof o.meta?.log!=='object')throw 0;let n=0;const fin=(...a)=>a.every(Number.isFinite);
  for(const[w,s]of Object.entries(o.S))if(byW.has(w)&&s&&fin(s.b,s.d,s.r,s.x,s.m,s.t)&&s.b>=0&&s.b<GAP.length&&!(S[w]?.t>=s.t)){S[w]={b:s.b,d:s.d,r:s.r,x:s.x,m:s.m,t:s.t};n++}
  for(const[k,l]of Object.entries(o.meta.log))if(/^\d+$/.test(k)&&l&&fin(l.n,l.r)&&!(meta.log[k]?.n>=l.n))meta.log[k]={n:l.n,r:l.r};
  if(fin(o.meta.gt,o.meta.goal)&&o.meta.gt>(meta.gt||0)){meta.goal=o.meta.goal;meta.lv=ORD.includes(o.meta.lv)?o.meta.lv:0;meta.gt=o.meta.gt}
  save();return n;
}
function pickLevel(){
  dlg.innerHTML=`<h2 style="margin:0 0 6px">어디서 출발할까요?</h2><p class="sub">절반쯤 아는 단계가 좋아요. 나중에 언제든 바꿀 수 있어요.</p><div class="lvs">${ORD.map(v=>{const L=W.filter(x=>x.lv===v),e=[.3,.55,.8].map(r=>L[L.length*r|0]?.w);return`<button data-lv="${v}"><b>${LV[v]}</b><span lang="en">${e.join(', ')}</span></button>`}).join('')}</div>`;
  $$('[data-lv]',dlg).forEach(b=>b.onclick=()=>{meta.lv=+b.dataset.lv;meta.gt=Date.now();save();dlg.close();V.home()});dlg.showModal();dlg.scrollTop=0;
}

/* 비행(세션): 카드로 만나고 → 퀴즈로 확인 */
const quizKind=x=>{const M=['ko','en','cloze'];if(x.w.length>2&&x.w.length<11)M.push('spell');if(voices().length)M.push('listen');return M[Math.random()*M.length|0]};
function start(L,mode='mix',meetFirst=false){
  if(!L.length)return;const h0=height(),q=L.map(x=>({w:x.w,m:mode==='mix'?quizKind(x):mode}));
  ses={back:location.hash||'#home',h0,i:0,ok:0,bad:[],q:meetFirst?[...L.map(x=>({w:x.w,m:'card'})),...mix(q)]:q,quizzes:q.length};step();
}
const keep=()=>store.set('trip',ses);
function leave(){const b=ses?.back||'#home';ses=null;keep();document.body.classList.remove('busy');return b}
/* 뜻이 겹치거나 비슷한 말인 단어는 보기에서 뺀다 */
const toks=x=>x.k.split(/[;,()]/).map(s=>s.trim().replace(/[~\s]/g,'')).filter(Boolean);
function options(x){
  const a=W.indexOf(x), T=toks(x), bad=y=>y===x||x.s.includes(y.w)||y.s.includes(x.w)||x.s.some(s=>y.s.includes(s))||toks(y).some(t=>T.some(u=>u===t||(u.length>1&&t.includes(u))||(t.length>1&&u.includes(t))));
  const P=W.slice(Math.max(0,a-150),a+150).filter(y=>!bad(y)), same=P.filter(y=>y.p[0]===x.p[0]);
  return mix([x,...mix(same.length>=3?same:P).slice(0,3)]);
}
const head=()=>{const p=ses.i/ses.q.length*100;return`<div class="path"><button data-quit>그만하기</button><div class="track" role="img" aria-label="${ses.q.length}개 중 ${ses.i+1}번째"><i style="width:${p}%"></i><span style="position:absolute;left:${p}%">${mini}</span></div><span class="sub small">${ses.i+1}/${ses.q.length}</span></div>`};
function step(){
  const s=ses;document.body.classList.add('busy');scrollTo(0,0);
  if(s.i>=s.q.length)return finish();
  const c=s.q[s.i],x=byW.get(c.w);if(!x){s.i++;return step()}
  keep();c.m==='card'?cardStep(s,c,x):quizStep(s,c,x);
}
function cardStep(s,c,x){
  const nx=s.q[s.i+1];
  main.innerHTML=`<div class="trip fit">${head()}<div class="deck">${nx?.m==='card'?'<div class="card back" aria-hidden="true"></div>':''}<article class="card" id="card"></article></div><div class="act" id="act"></div></div>`;
  const C=$('#card'),A=$('#act');let open=!!c.open;
  const go=knew=>{if(C.dataset.done)return;C.dataset.done=1;meet(x.w,knew);C.classList.add('fly');C.style.transform=`translateX(${knew?115:-115}%) rotate(${knew?14:-14}deg)`;C.style.opacity=0;setTimeout(()=>{if(ses===s){s.i++;step()}},matchMedia('(prefers-reduced-motion:reduce)').matches?0:220)};
  const draw=()=>{C.innerHTML=`<span class="stamp y">알던 단어</span><span class="stamp n">새 단어</span>`+(open?`<div style="overflow:auto;flex:1">${big(x)}<p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p><p class="mean">${esc(x.k)}</p><p class="sub small">${pos(x)}</p>${tip(x)}${exs(x)}</div>`:`<div class="front" style="display:flex;flex-direction:column;flex:1">${big(x)}<p class="ipa">/${esc(x.i)}/</p>${spk(x.w)}<p class="guess" lang="en">${mark(x.x[0])}</p></div>`);
    C.style.touchAction='pan-y';
    A.innerHTML=open?`<button class="main" id="next" style="grid-column:1/-1">외웠어요, 다음</button>`:`<button id="knew">알던 단어예요</button><button class="main" id="next">뜻 보기</button>`;
    $('#next').onclick=()=>{if(open)go(false);else{open=c.open=true;keep();draw();$('#next').focus({preventScroll:true})}};if($('#knew'))$('#knew').onclick=()=>go(true)};
  draw();
  let x0=null,y0,dx=0,on=false;
  C.onpointerdown=e=>{if(e.isPrimary&&e.button===0){x0=e.clientX;y0=e.clientY;dx=0;on=false}};
  C.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;if(!on&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-y0)){on=true;C.setPointerCapture(e.pointerId)}if(on){C.style.transform=`translateX(${dx}px) rotate(${dx/24}deg)`;$('.stamp.y',C).style.opacity=Math.max(0,Math.min(1,dx/90));$('.stamp.n',C).style.opacity=Math.max(0,Math.min(1,-dx/90))}};
  C.onpointerup=C.onpointercancel=e=>{if(x0==null)return;x0=null;if(on&&e.type==='pointerup'&&Math.abs(dx)>90){if(dx>0)return go(true);if(open)return go(false);open=c.open=true;keep();draw()}C.style.transform='';$$('.stamp',C).forEach(b=>b.style.opacity=0)};
  C.addEventListener('click',e=>{if(on){e.preventDefault();e.stopPropagation();on=false}},true);
}
function quizStep(s,c,x){
  if(!c.o&&!['spell'].includes(c.m))c.o=options(x).map(y=>y.w);
  const e=x.x[c.e??=Math.random()*x.x.length|0], E=c.m==='en'||c.m==='cloze';
  const ask={ko:'무슨 뜻일까요?',en:'어떤 단어일까요?',cloze:'빈칸에 들어갈 단어는? 보기는 기본형이에요',spell:'글자를 차례로 눌러 단어를 만드세요',listen:'소리를 듣고 뜻을 고르세요'}[c.m];
  const body={ko:()=>big(x)+spk(x.w),en:()=>`<p class="mean">${esc(x.k)}</p><p class="sub small">${pos(x)}</p>`,cloze:()=>`<p class="guess" lang="en">${gap(e)}</p><p class="sub">${esc(e[1])}</p>`,spell:()=>`<p class="mean">${esc(x.k)}</p><p class="sub">${esc(e[1])}</p>`,listen:()=>`<button class="main" data-say="${esc(x.w)}">다시 듣기</button>`}[c.m]();
  if(c.m==='spell'&&!c.t){do c.t=mix([...x.w]);while(c.t.join('')===x.w&&new Set(c.t).size>1);}
  const tight=x.w.length>8?'tight long10':x.w.length>6?'tight':'';
  main.innerHTML=`<div class="trip">${head()}<p class="ask">${ask}</p><div class="q">${body}</div>${c.m==='spell'?`<div class="slots ${tight}" id="slots" role="group" aria-label="만든 단어"></div><div class="tiles ${tight}" id="tiles">${c.t.map((l,i)=>`<button data-l="${i}">${esc(l)}</button>`).join('')}</div>`:`<div class="opts">${c.o.map(w=>`<button data-o="${esc(w)}" class="${E?'en':''}" ${E?'lang="en"':''}>${esc(E?w:byW.get(w)?.k||'')}</button>`).join('')}</div>`}<div id="fb" role="status"></div></div>`;
  if(c.m==='listen'&&c.a==null)say(x.w);
  const done=(a,isNew)=>{
    const ok=a===x.w;if(isNew){c.a=a;grade(x.w,ok);ok?s.ok++:s.bad.push(x.w);keep()}
    $$('[data-o]').forEach(b=>{b.disabled=true;if(b.dataset.o===x.w)b.classList.add('yes');else if(b.dataset.o===a)b.classList.add('no')});$$('#tiles button,#slots button').forEach(b=>b.disabled=true);
    const last=s.i+1>=s.q.length;
    $('#fb').innerHTML=`<div class="fb ${ok?'':'bad'}"><h2>${ok?['맞았어요!','좋아요!','그렇죠!'][s.i%3]:'아쉬워요'}</h2><p><b class="en" style="font-size:22px">${esc(x.w)}</b> ${esc(x.k)}</p>${ok?'':tip(x)}<details><summary>더 보기</summary>${ok?tip(x):''}${exs(x)}${bits(x)}</details><button class="main" id="next">${last?'도착!':'다음'}</button></div>`;
    $('#next').onclick=()=>{s.i++;step()};$('#next').focus({preventScroll:true});scrollTo(0,document.documentElement.scrollHeight);
  };
  $$('[data-o]').forEach(b=>b.onclick=()=>done(b.dataset.o,true));
  if(c.m==='spell'){
    let P=[];const T=$$('#tiles button'),Z=$('#slots');
    const draw=()=>{Z.innerHTML=[...x.w].map((_,i)=>`<button data-s="${i}" ${P[i]==null?'tabindex="-1"':''}>${P[i]==null?'':esc(c.t[P[i]])}</button>`).join('');T.forEach((b,i)=>b.disabled=P.includes(i));
      $$('button',Z).forEach((b,i)=>b.onclick=()=>{if(c.a==null&&P[i]!=null){P.splice(i,1);draw()}});
      if(P.length===x.w.length){const w=P.map(i=>c.t[i]).join('');if(w===x.w||c.miss)done(w,true);else{c.miss=1;keep();Z.classList.add('shake');$('.ask').textContent=`한 번 더! 첫 글자는 ${x.w[0]}예요`;setTimeout(()=>{if(c.a==null&&Z.isConnected){Z.classList.remove('shake');P=[];draw()}},450)}}};
    T.forEach((b,i)=>b.onclick=()=>{if(!P.includes(i)&&P.length<x.w.length){P.push(i);draw()}});spellKey=k=>{if(c.a!=null||P.length===x.w.length)return;if(k==='Backspace'){P.pop();draw();return}const i=c.t.findIndex((l,i)=>l===k.toLowerCase()&&!P.includes(i));if(i>=0){P.push(i);draw()}};draw();
  }else spellKey=null;
  keep();if(c.a!=null)done(c.a,false);
}
let spellKey=null;
function finish(){
  const s=ses,h=height(),up=h-s.h0,b=[...new Set(s.bad)].map(w=>byW.get(w)).filter(Boolean),got=SPOTS.filter(p=>p[0]>s.h0&&p[0]<=h),N=nextSpot(h);const back=leave();
  main.innerHTML=`<section class="up">${scene(h,{bags:b.length,mood:'joy',fire:1,night:night()})}<div class="alt"><b>${up?`+${up}m`:`${s.ok} / ${s.quizzes}`}</b><span>${up?`지금 ${num(h)}m`:'맞힌 문제'}</span></div></section>
  <section class="panel">${got.length?`<p class="pass">${eul(got.map(p=>esc(p[1])).join(', '))} 지나왔어요!</p>`:''}<h1 style="font-size:28px">${b.length?`${s.quizzes}문제 중 ${s.ok}개 맞았어요`:'모두 맞았어요!'}</h1><p class="sub" style="margin:6px 0 16px">${b.length?`틀린 단어 ${b.length}개는 모래주머니가 됐어요. 두 번 맞히면 떨어져요.`:N?`${esc(N[1])}까지 ${num(N[0]-h)}m 남았어요.`:'하늘 꼭대기예요.'}</p>
  <div class="go"><button class="main" id="more">${b.length?'틀린 단어 다시 풀기':'새 단어 더 만나기'}</button><a class="btn" href="#home">하늘로 돌아가기</a></div>${b.length?`<ul class="list">${b.map(item).join('')}</ul>`:''}</section>`;
  $('#more').onclick=()=>{b.length?start(mix(b)):learn(curDay());if(ses)ses.back=back};
}
function learn(n){const L=dayWords(n).filter(x=>!S[x.w]).slice(0,SET);if(L.length)start(L,'mix',true);else start(mix(dayWords(n)).slice(0,20))}
/* 짝 맞추기 */
function pairs(L,many){
  const Q=mix(L).slice(0,Math.max(5,many)),back=location.hash;let at=0,ok=0;ses={back,pair:1};document.body.classList.add('busy');
  const round=()=>{
    const R=[];while(at<Q.length&&R.length<5){const x=Q[at++];if(!R.some(y=>toks(y).some(t=>toks(x).includes(t))))R.push(x)}
    if(!R.length)return end();let pick=null,left=R.length;const miss=new Set();
    main.innerHTML=`<div class="trip"><div class="path"><button data-quit>그만하기</button><div class="track"><i style="width:${pct(at-R.length,Q.length)}%"></i></div><span class="sub small">${at}/${Q.length}</span></div><p class="ask" role="status">단어와 뜻을 차례로 누르세요</p><div class="pairs">${(()=>{const a=mix(R),b=mix(R);return a.map((x,i)=>`<button class="en" lang="en" data-w="${esc(x.w)}" data-k="0">${esc(x.w)}</button><button data-w="${esc(b[i].w)}" data-k="1">${esc(b[i].k)}</button>`).join('')})()}</div></div>`;
    $$('.pairs button').forEach(b=>b.onclick=()=>{
      if(!pick||pick.dataset.k===b.dataset.k){pick?.classList.remove('on');pick=pick===b?null:b;pick?.classList.add('on');if(pick&&b.dataset.k==='0')say(b.dataset.w);return}
      const p=pick,w=(b.dataset.k==='0'?b:p).dataset.w;p.classList.remove('on');pick=null;
      if(p.dataset.w===b.dataset.w){p.classList.add('gone');b.classList.add('gone');const good=!miss.has(w);grade(w,good);if(good)ok++;if(!--left)setTimeout(()=>{if(ses?.pair)round()},300)}
      else{miss.add(w);[p,b].forEach(q=>{q.classList.add('shake');setTimeout(()=>q.classList.remove('shake'),350)})}});
  };
  const end=()=>{leave();main.innerHTML=`<section class="up">${scene(height(),{mood:'joy',fire:1,night:night(),bags:wrongs().length})}<div class="alt"><b>${ok} / ${Q.length}</b><span>한 번에 맞힌 짝</span></div></section><section class="panel go"><button class="main" id="more">한 판 더</button><a class="btn" href="#play">놀이로 돌아가기</a></section>`;$('#more').onclick=()=>pairs(L,many)};
  round();
}

main.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.say)say(d.say);
  else if('open'in d)t.classList.toggle('open');
  else if('fog'in d){const on=$('.list').classList.toggle('fog');t.setAttribute('aria-pressed',on);t.textContent=on?'구름 걷기':'구름으로 뜻 가리기';$$('.open').forEach(x=>x.classList.remove('open'))}
  else if('quit'in d){const b=leave();if(location.hash===b||(!location.hash&&b==='#home'))route();else location.hash=b}
  else if(d.go==='due')start(mix(due()).slice(0,20));
  else if(d.go==='wrong')start(mix(wrongs()).slice(0,20));
  else if(d.go==='learn')learn(+d.day);
  else if(d.go==='quiz')start(mix(dayWords(+d.day)).slice(0,20));
  else if(d.game){
    const r=$('#range').value,n=+$('#many').value;store.set('quiz',{range:r,n});
    let L=r==='seen'?W.filter(x=>S[x.w]):r==='bad'?wrongs():r==='cur'?dayWords(curDay()):W.filter(x=>x.lv==r);
    if(d.game==='spell')L=L.filter(x=>x.w.length>2);
    if(L.length<(d.game==='pair'?5:1)){$('#msg').textContent=r==='bad'?'모래주머니가 모자라요. 다른 단어를 골라 주세요.':'아직 만난 단어가 모자라요. 다른 단어를 골라 주세요.';return}
    if(d.game==='listen'&&!voices().length){$('#msg').textContent='이 기기에 영어 음성이 없어요. 다른 놀이를 골라 주세요.';return}
    d.game==='pair'?pairs(L,n):start(mix(L).slice(0,n),d.game);
  }
});
addEventListener('keydown',e=>{
  if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
  const o=$$('[data-o]:not(:disabled)')[+e.key-1];if(o)return o.click();
  if(spellKey&&(/^[a-z]$/i.test(e.key)||e.key==='Backspace'))spellKey(e.key);
});
function route(){
  const [,v='home',a]=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[],k=v==='days'?'map':V[v]?v:'home',t={day:'map',wrong:'home',word:'search'}[k]||k;
  document.body.classList.remove('busy');spellKey=null;$$('#nav a').forEach(n=>n.hash.slice(1)===t?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
  scrollTo(0,0);V[k](a);
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===(location.hash||'#home')){e.preventDefault();if(ses)leave();route()}});
addEventListener('hashchange',()=>{if(ses)leave();route()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(!ses&&W.length)route()});

(async()=>{
  S=store.get('state')||{};meta={...meta,...store.get('meta')};
  const h=Object.keys(S).length;main.innerHTML=`<div class="home"><section class="sky">${scene(h,{night:night()})}<div class="alt"><b>${num(h)}m</b><span id="load" role="status">단어를 싣고 있어요</span></div></section></div>`; /* 하늘부터 보여 준다 */
  try{
    const ix=await(await fetch('data/index.json')).json();let n=0;
    const parts=await Promise.all(ix.files.map(async f=>{const r=await fetch('data/'+f);if(!r.ok)throw 0;const j=await r.json();n+=j.length;const l=$('#load');if(l)l.textContent=`단어 ${pct(n,ix.total)}%를 실었어요`;return j}));
    W=parts.flat();byW=new Map(W.map(x=>[x.w,x]));
  }catch{const l=$('#load');if(l)l.textContent='단어를 불러오지 못했어요. 새로 고침해 주세요.';return}
  const p=store.get('trip');route();if(p?.q&&p.i<p.q.length){ses=p;step()}
})();
}
