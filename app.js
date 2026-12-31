{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LV=['','중학 기본','중학 심화','고등 기본','수능 필수','수능 고난도','토익·공무원','토플·텝스·편입','GRE·최상급','초등 기초'], POS={n:'명사',v:'동사',adj:'형용사',adv:'부사',prep:'전치사',conj:'접속사',pron:'대명사',det:'한정사',int:'감탄사'};
const ORD=[9,1,2,3,4,5,6,7,8]; /* 초등 기초가 맨 앞 */
const PER=50, GAP=[0,1,2,4,7,15,30,60,120];
let W=[], byW=new Map(), S={}, meta={goal:50,log:{}}, ses=null, db=null, uid=null, tts=null, dirty=new Set();

/* 날짜: 사용자의 현지 날짜 기준 일련번호 */
const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const store={get(k){try{return JSON.parse(localStorage.getItem('vm.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('vm.'+k,JSON.stringify(v))}catch{}}};
const shard=w=>{let h=0;for(const c of w)h=(h*31+c.charCodeAt())>>>0;return 's'+h%64};

/* 저장: 먼저 이 기기에, 로그인 상태면 계정에도 */
let timer=0, saving=false;
function save(w){store.set('state',S);store.set('meta',meta);dirty.add('meta');if(w)dirty.add(shard(w));if(db){clearTimeout(timer);timer=setTimeout(flush,2500)}}
async function flush(){
  if(saving||!db)return; saving=true;
  const ids=[...dirty];
  for(const id of ids){dirty.delete(id);
    const v=id==='meta'?meta:{w:Object.fromEntries(Object.entries(S).filter(([w])=>shard(w)===id))};
    try{await db.doc(`data/users/${uid}/${id}`).set(JSON.parse(JSON.stringify(v)))}catch{dirty.add(id);break}}
  saving=false; if(dirty.size){clearTimeout(timer);timer=setTimeout(flush,20000)}
}
async function connect(){
  const c=window.claude; if(!c?.use)return;
  c.use('tts').then(t=>tts=t).catch(()=>{});
  try{
    const [d,u]=await Promise.all([c.use('db'),c.use('user')]); if(!d||!u)return;
    const id=await u.id(); if(!id)return;
    const snap=await d.collection('data/users/'+id).get(); if(snap.metadata?.fromCache)return;
    let news=false; const remote={};
    for(const x of snap.docs){const v=x.data();
      if(x.id==='meta'){for(const[k,n]of Object.entries(v.log||{}))if(!(meta.log[k]?.n>=n.n)){meta.log[k]={...n};news=true}
        if((v.gt||0)>(meta.gt||0)){meta.goal=v.goal;meta.lv=v.lv||0;meta.gt=v.gt;news=true}}
      else for(const[w,s]of Object.entries(v.w||{})){remote[w]=s.t;if(!S[w]||S[w].t<s.t){S[w]={...s};news=true}}}
    for(const w in S)if(!remote[w]||S[w].t>remote[w])dirty.add(shard(w));
    dirty.add('meta');db=d;uid=id;store.set('state',S);store.set('meta',meta);flush();
    if(news&&!ses)route();
  }catch{}
}

/* 간격 반복 */
function grade(w,ok){
  const t=dayNo(), s=S[w]||{b:0,d:t,r:0,x:0,m:0};
  if(ok){s.r++;if(s.d<=t){s.b=Math.min(s.b+1,GAP.length-1);s.d=t+GAP[s.b]}if(s.m)s.m--}
  else{s.x++;s.b=1;s.d=t+1;s.m=2}
  s.t=Date.now();S[w]=s;
  const l=meta.log[t]||(meta.log[t]={n:0,r:0});l.n++;if(ok)l.r++;
  save(w);
}
const due=()=>W.filter(x=>S[x.w]&&S[x.w].d<=dayNo()), wrongs=()=>W.filter(x=>S[x.w]?.m>0);
const days=()=>Math.ceil(W.length/PER), dayWords=n=>W.slice((n-1)*PER,n*PER);
const seen=L=>L.filter(x=>S[x.w]).length;
const firstDay=lv=>{const i=W.findIndex(x=>x.lv===lv);return i<0?1:(i/PER|0)+1};
const curDay=()=>{for(let i=firstDay(meta.lv||ORD[0]);i<=days();i++)if(dayWords(i).some(x=>!S[x.w]))return i;return days()};
function streak(){let t=dayNo(),n=0;if(!meta.log[t])t--;while(meta.log[t]){n++;t--}return n}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* 발음 듣기: 기기 음성이 없으면 Claude 음성 */
function say(text){
  const y=window.speechSynthesis, v=y?.getVoices().filter(v=>/^en/i.test(v.lang))||[];
  if(v.length){y.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=v.find(x=>x.lang.startsWith('en-US'))||v[0];u.lang=u.voice.lang;u.rate=.92;y.speak(u)}
  else if(tts)tts.speak(text,{language:'en'}).catch(()=>{});
  else if(y){const u=new SpeechSynthesisUtterance(text);u.lang='en-US';y.speak(u)}
}
window.speechSynthesis?.getVoices();
const spk=(t,l='듣기')=>`<button class="icon" data-say="${esc(t)}" aria-label="${esc(t)} 듣기">${l}</button>`;
const mark=([e,,a,b])=>esc(e.slice(0,a))+'<mark>'+esc(e.slice(a,b))+'</mark>'+esc(e.slice(b));
const blank=([e,,a,b])=>esc(e.slice(0,a))+'<span class="blank" aria-label="빈칸">&nbsp;</span>'+esc(e.slice(b));
const pos=x=>x.p.map(p=>POS[p]).join('·');
const detail=x=>`<p class="mean"><span class="sub small">${pos(x)}</span> ${esc(x.k)}</p>
${x.x.map(e=>`<div class="ex"><span class="en" lang="en">${mark(e)} ${spk(e[0])}</span><span class="sub">${esc(e[1])}</span></div>`).join('')}
<dl><dt>자주 쓰는 표현</dt><dd>${x.c.map(c=>`<span class="en">${esc(c[0])}</span> <span class="sub">${esc(c[1])}</span>`).join('<br>')}</dd>
${x.s.length?`<dt>유의어</dt><dd class="en">${x.s.map(s=>!ses&&byW.has(s)?`<a href="#word-${esc(s)}" style="color:inherit">${esc(s)}</a>`:esc(s)).join(', ')}</dd>`:''}
${x.m?`<dt>연상 암기</dt><dd>${esc(x.m)}</dd><dt>쓰임</dt>`:`<dt>${ETY.test(x.t)?'어원':'암기 팁'}</dt>`}<dd>${esc(x.t)}</dd>${x.f?`<dt>혼동 주의</dt><dd>${esc(x.f)}</dd>`:''}</dl>`;
const ETY=/\+|에서 왔|에서 온|에서 나|뿌리|어원|라틴|그리스|→/;
const item=x=>`<li><a class="w" lang="en" href="#word-${esc(x.w)}">${esc(x.w)}</a><button class="k" data-open>${esc(x.k)}</button>${spk(x.w)}</li>`;
const pct=(a,b)=>b?Math.round(a/b*100):0;

/* 화면 */
const V={
home(){
  const n=curDay(), L=dayWords(n), d=due().length, l=meta.log[dayNo()]||{n:0,r:0}, left=L.filter(x=>!S[x.w]);
  const show=(left.length>=6?left:L).slice(0,6), k=seen(W);
  main.innerHTML=`<section class="hero"><div class="wrap"><div><h1>Day ${n}, ${left.length?`새 단어 ${left.length}개`:'학습 완료'}</h1>
  <p>${d?`복습할 단어가 ${d}개 있습니다. 새 단어보다 복습을 먼저 하면 더 오래 기억합니다.`:'지금 복습할 단어는 없습니다. 새 단어를 시작하세요.'}</p>
  <div class="row">${d?`<button class="main" data-go="due">복습 ${Math.min(d,50)}개 시작</button>`:''}<button class="${d?'':'main'}" data-go="learn" data-day="${n}">Day ${n} 학습</button><a class="btn" href="#day-${n}">목록 보기</a></div>
  <label class="from">학습할 단계 <select id="from">${ORD.map(v=>`<option value="${v}" ${v===(meta.lv||ORD[0])?'selected':''}>${LV[v]}</option>`).join('')}</select></label></div>
  <div class="book">${show.map(x=>`<div><span class="w" lang="en">${esc(x.w)}</span><span class="k">${esc(x.k)}</span></div>`).join('')}<button id="sheet" style="height:290px" aria-label="빨간 시트. 위아래 화살표로 움직입니다">아래로 끌어 뜻 확인</button></div></div></section>
  <div class="wrap"><div class="nums"><div><b>${l.n}<span class="sub" style="font-size:20px"> / ${meta.goal}</span></b>오늘 푼 문제</div><div><b>${l.n?pct(l.r,l.n)+'%':'–'}</b>오늘 정답률</div><div><b>${streak()}일</b>연속 학습</div><div><b>${k.toLocaleString()}</b>${W.length.toLocaleString()}단어 중 학습</div></div>
  <div class="bar" role="img" aria-label="오늘 목표 ${pct(l.n,meta.goal)}%"><i style="width:${Math.min(100,pct(l.n,meta.goal))}%"></i></div>
  <h2>퀴즈 풀기</h2>${quizForm('all')}</div>`;
  $('#from').onchange=e=>{meta.lv=+e.target.value;meta.gt=Date.now();save();V.home()};
  const s=$('#sheet');let y0=null,h0;const set=h=>s.style.height=Math.max(36,Math.min(346,h))+'px';
  s.onpointerdown=e=>{y0=e.clientY;h0=s.offsetHeight;s.classList.add('drag');s.setPointerCapture(e.pointerId)};
  s.onpointermove=e=>{if(y0!=null)set(h0-(e.clientY-y0))};s.onpointerup=s.onpointercancel=()=>{y0=null;s.classList.remove('drag')};
  s.onkeydown=e=>{const q={ArrowDown:-56,ArrowUp:56}[e.key];if(q){e.preventDefault();set(s.offsetHeight+q)}};
},
days(){
  let h='';for(const v of ORD){const D=[];for(let i=1;i<=days();i++)if(dayWords(i)[0].lv===v)D.push(i);if(!D.length)continue;
    h+=`<h2>${LV[v]}</h2><div class="grid">${D.map(i=>{const L=dayWords(i),p=pct(seen(L),L.length);return`<a href="#day-${i}" aria-label="Day ${i}, ${p}% 학습">Day ${i}<div class="bar"><i style="width:${p}%"></i></div></a>`}).join('')}</div>`}
  main.innerHTML=`<div class="wrap"><h1>단어장</h1><p class="sub">${W.length.toLocaleString()}단어를 하루 ${PER}개씩 ${days()}일에 나누었습니다.</p>${h}</div>`;
},
day(n){
  n=Math.max(1,Math.min(days(),+n||1));const L=dayWords(n);
  main.innerHTML=`<div class="wrap"><h1>Day ${n}</h1><p class="sub">${LV[L[0].lv]} · ${L.length}단어 중 ${seen(L)}개 학습</p>
  <div class="row"><button class="main" data-go="learn" data-day="${n}">넘기며 학습</button><button data-go="cards" data-day="${n}">뜻 가리고 카드</button><button data-go="quiz" data-day="${n}">퀴즈</button><button data-cover aria-pressed="false">빨간 시트로 가리기</button></div>
  <ul class="list">${L.map(item).join('')}</ul><div class="row">${n>1?`<a class="btn" href="#day-${n-1}">Day ${n-1}</a>`:''}${n<days()?`<a class="btn" href="#day-${n+1}">Day ${n+1}</a>`:''}</div></div>`;
},
wrong(){
  const L=wrongs();
  main.innerHTML=`<div class="wrap"><h1>오답노트</h1>${L.length?`<p>틀린 단어 ${L.length}개입니다. 두 번 맞히면 목록에서 빠집니다.</p><div class="row"><button class="main" data-go="wrong">오답 퀴즈</button><button data-cover aria-pressed="false">빨간 시트로 가리기</button></div><ul class="list">${L.slice(0,300).map(item).join('')}</ul>`:'<p>아직 틀린 단어가 없습니다. 퀴즈에서 틀린 단어가 여기에 모입니다.</p><a class="btn main" href="#home">퀴즈 풀러 가기</a>'}</div>`;
},
search(){
  main.innerHTML=`<div class="wrap"><h1>단어 검색</h1><label for="find" class="sub">영어 단어나 우리말 뜻</label><input id="find" autocomplete="off" autocapitalize="off" spellcheck="false"><p id="cnt" class="sub small" role="status" style="margin-top:12px"></p><ul class="list" id="res"></ul></div>`;
  const f=$('#find');f.value=sessionQ;f.oninput=()=>{sessionQ=f.value;const q=f.value.trim().toLowerCase();
    const R=!q?[]:/[가-힣]/.test(q)?W.filter(x=>x.k.includes(q)):W.filter(x=>x.w.includes(q)).sort((a,b)=>!a.w.startsWith(q)-!b.w.startsWith(q)||a.w.length-b.w.length);
    $('#cnt').textContent=q?(R.length?`${R.length}개 찾음${R.length>60?', 60개까지 표시':''}`:'찾는 단어가 없습니다. 철자를 확인해 보세요.'):'';$('#res').innerHTML=R.slice(0,60).map(item).join('')};f.oninput();f.focus();
},
word(w){
  const x=byW.get(w);if(!x)return V.search();const i=W.indexOf(x),s=S[w],n=(i/PER|0)+1,L=dayWords(n),k=i%PER;
  main.innerHTML=`<div class="wrap narrow swipe" id="page"><div class="top"><p class="sub"><a href="#day-${n}" style="color:inherit">Day ${n}</a> · ${LV[x.lv]}</p><p class="sub">${k+1} / ${L.length}</p></div><div class="bar"><i style="width:${(k+1)/L.length*100}%"></i></div>
  <h1 class="word" lang="en">${esc(w)}</h1><p class="ipa">/${esc(x.i)}/ ${spk(w)}</p>${detail(x)}
  <p class="sub small">${s?`맞힘 ${s.r}회, 틀림 ${s.x}회. ${s.d<=dayNo()?'지금 복습할 때입니다.':`${s.d-dayNo()}일 뒤에 복습합니다.`}`:'아직 학습하지 않은 단어입니다.'}</p></div>
  <div class="dock"><button data-turn="-1" ${i?'':'disabled'} aria-label="이전 단어">이전</button><button data-know="0">몰라요</button><button class="main" data-know="1">알아요</button><button data-turn="1" ${W[i+1]?'':'disabled'} aria-label="다음 단어">다음</button></div>`;
  const go=d=>{const y=W[i+d];if(y){slide=d;location.replace('#word-'+y.w)}}, pg=$('#page');
  if(slide){pg.classList.add(slide>0?'fromR':'fromL');slide=0}
  $$('[data-turn]').forEach(b=>b.onclick=()=>go(+b.dataset.turn));
  $$('[data-know]').forEach(b=>b.onclick=()=>{const ok=b.dataset.know==='1',t=S[w]?.t;
    if(!ok||!t||dayNo(new Date(t))!==dayNo())grade(w,ok); /* 같은 날 '알아요'를 여러 번 눌러도 한 번만 센다 */
    if(k===L.length-1)location.replace('#day-'+n);else go(1)});
  /* 좌우로 밀어 넘기기. 세로 스크롤은 브라우저에 맡긴다(touch-action:pan-y) */
  let x0=null,y0,dx=0,on=false;
  pg.onpointerdown=e=>{if(e.isPrimary&&e.button===0&&e.pointerType!=='mouse'){x0=e.clientX;y0=e.clientY;dx=0;on=false}};
  pg.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;if(!on&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-y0)){on=true;pg.setPointerCapture(e.pointerId)}
    if(on)pg.style.transform=`translateX(${W[i+(dx<0?1:-1)]?dx:dx/4}px)`};
  const up=e=>{if(x0==null)return;x0=null;if(on&&e.type==='pointerup'&&Math.abs(dx)>60&&W[i+(dx<0?1:-1)])return go(dx<0?1:-1);pg.style.transform=''};
  pg.onpointerup=pg.onpointercancel=up;
  pg.addEventListener('click',e=>{if(on){e.preventDefault();e.stopPropagation();on=false}},true);
},
stats(){
  const t=dayNo(), D=[...Array(14)].map((_,i)=>t-13+i), mx=Math.max(1,...D.map(d=>meta.log[d]?.n||0)), all=Object.values(meta.log).reduce((a,l)=>[a[0]+l.n,a[1]+l.r],[0,0]);
  main.innerHTML=`<div class="wrap"><h1>학습 통계</h1><div class="nums"><div><b>${seen(W).toLocaleString()}</b>학습한 단어</div><div><b>${W.filter(x=>S[x.w]?.b>=6).length.toLocaleString()}</b>완전히 외운 단어</div><div><b>${all[0]?pct(all[1],all[0])+'%':'–'}</b>전체 정답률</div><div><b>${streak()}일</b>연속 학습</div></div>
  <p class="sub small">30일 간격 복습까지 통과하면 완전히 외운 단어로 셉니다.</p>
  <h2>최근 14일 동안 푼 문제</h2><div class="week">${D.map(d=>{const n=meta.log[d]?.n||0;return`<div>${n||''}<i style="height:${n/mx*75}%"></i>${new Date(d*864e5).getUTCDate()}</div>`}).join('')}</div>
  <h2>단계별 진도</h2>${ORD.map(v=>{const l=LV[v],L=W.filter(x=>x.lv===v);return L.length?`<div class="lv"><span>${l}</span><div class="bar"><i style="width:${pct(seen(L),L.length)}%"></i></div><span class="sub small">${seen(L)} / ${L.length}</span></div>`:''}).join('')}
  <h2>하루 목표</h2><label for="goal" class="sub small">하루에 풀 문제 수</label><select id="goal" style="max-width:200px;display:block">${[20,30,50,100,200].map(n=>`<option ${n===meta.goal?'selected':''}>${n}</option>`).join('')}</select>
  <h2>학습 기록 옮기기</h2><p class="sub">다른 기기나 설치한 앱에서 이어서 공부할 때 씁니다. 여기서 복사한 기록을 옮겨 갈 앱의 이 자리에 붙여 넣으세요. 원래 있던 기록은 지워지지 않고 합쳐집니다.</p>
  <label for="rec" class="sub small">기록 코드</label><textarea id="rec" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
  <div class="row" style="margin-top:10px"><button id="copy">내 기록 복사</button><button id="paste">붙여 넣은 기록 가져오기</button></div><p id="recmsg" class="sub" role="status" style="margin-top:10px"></p></div>`;
  $('#goal').onchange=e=>{meta.goal=+e.target.value;meta.gt=Date.now();save()};
  const R=$('#rec'),say=t=>$('#recmsg').textContent=t;
  $('#copy').onclick=async()=>{const n=Object.keys(S).length;if(!n&&!Object.keys(meta.log).length)return say('아직 옮길 기록이 없습니다.');
    R.value=JSON.stringify({vm:1,S,meta});R.focus();R.select();let ok=false;try{await navigator.clipboard.writeText(R.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    say(ok?`단어 ${n.toLocaleString()}개의 기록을 복사했습니다.`:'자동으로 복사하지 못했습니다. 위 칸의 글자를 모두 선택해 복사하세요.')};
  $('#paste').onclick=()=>{let n;try{n=mergeIn(JSON.parse(R.value))}catch{return say('기록 코드가 아닙니다. 복사한 내용을 처음부터 끝까지 붙여 넣으세요.')}
    V.stats();$('#recmsg').textContent=n?`단어 ${n.toLocaleString()}개의 기록을 가져왔습니다.`:'이미 모두 들어 있는 기록입니다.'};
}};
/* 옮겨 온 기록 합치기: 단어마다 더 최근 기록을 남긴다 */
function mergeIn(o){
  if(o?.vm!==1||typeof o.S!=='object'||typeof o.meta?.log!=='object')throw 0;let n=0;const num=(...a)=>a.every(Number.isFinite);
  for(const[w,s]of Object.entries(o.S))if(byW.has(w)&&s&&num(s.b,s.d,s.r,s.x,s.m,s.t)&&s.b>=0&&s.b<GAP.length&&!(S[w]?.t>=s.t)){S[w]={b:s.b,d:s.d,r:s.r,x:s.x,m:s.m,t:s.t};dirty.add(shard(w));n++}
  for(const[k,l]of Object.entries(o.meta.log))if(/^\d+$/.test(k)&&l&&num(l.n,l.r)&&!(meta.log[k]?.n>=l.n))meta.log[k]={n:l.n,r:l.r};
  if(num(o.meta.gt,o.meta.goal)&&o.meta.gt>(meta.gt||0)){meta.goal=o.meta.goal;meta.lv=ORD.includes(o.meta.lv)?o.meta.lv:0;meta.gt=o.meta.gt}
  save();return n;
}
let sessionQ='', slide=0;
const quizForm=src=>{const p=store.get('quiz')||{};return`<form class="quiz" data-src="${src}"><div class="set"><label>범위<select name="range">${[['seen','학습한 단어'],['cur','이번 Day'],...ORD.map(v=>[String(v),LV[v]]).filter(([v])=>W.some(x=>x.lv==v))].map(([v,l])=>`<option value="${v}" ${p.range===v?'selected':''}>${l}</option>`).join('')}</select></label>
<label>유형<select name="mode">${Object.entries(MODES).map(([v,l])=>`<option value="${v}" ${p.mode===v?'selected':''}>${l}</option>`).join('')}</select></label><label>문제 수<select name="n">${[10,20,30,50].map(v=>`<option ${+p.n===v?'selected':''}>${v}</option>`).join('')}</select></label></div><button class="main">퀴즈 시작</button> <span class="sub" role="status"></span></form>`};
const MODES={mix:'섞어서',ko:'영어 보고 뜻 고르기',en:'뜻 보고 영어 고르기',cloze:'예문 빈칸',spell:'스펠링 쓰기',listen:'듣고 뜻 고르기'};

/* 세션 */
function start(kind,L,mode='mix'){
  if(!L.length)return;const back=location.hash||'#home';
  ses={kind,mode,back,q:L.map(x=>({w:x.w,m:kind==='cards'?'card':mode==='mix'?['ko','en','cloze','spell','listen'][Math.random()*5|0]:mode})),i:0,ok:0,bad:[],step:0};step();
}
const keep=()=>store.set('ses',ses);
function end(){const b=ses.back;ses=null;keep();return b}
/* 뜻이 겹치거나 유의어인 단어는 보기에서 제외 */
const toks=x=>x.k.split(/[;,()]/).map(s=>s.trim().replace(/[~\s]/g,'')).filter(Boolean);
function options(x){
  const a=W.indexOf(x), T=toks(x), bad=y=>y===x||x.s.includes(y.w)||y.s.includes(x.w)||x.s.some(s=>y.s.includes(s))||toks(y).some(t=>T.some(u=>u===t||(u.length>1&&t.includes(u))||(t.length>1&&u.includes(t))));
  let P=W.slice(Math.max(0,a-150),a+150).filter(y=>!bad(y)), same=P.filter(y=>y.p[0]===x.p[0]);
  return mix([x,...mix(same.length>=3?same:P).slice(0,3)]);
}
function step(){
  const s=ses;scrollTo(0,0);
  if(s.i>=s.q.length){finish();return}
  const c=s.q[s.i],x=byW.get(c.w);if(!x){s.i++;return step()}
  const head=`<div class="row" style="justify-content:space-between"><span class="sub">${s.i+1} / ${s.q.length}</span><button class="icon" data-quit>그만하기</button></div><div class="bar"><i style="width:${s.i/s.q.length*100}%"></i></div>`;
  if(c.m==='card'){
    main.innerHTML=`<div class="wrap narrow">${head}<div class="card" id="card"></div><div class="row" id="act"></div></div>`;
    const top=`<p class="word" lang="en">${esc(x.w)}</p><p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p>`;
    if(!s.step){$('#card').innerHTML=`<div class="front" style="min-height:240px">${top}</div>`;$('#act').innerHTML='<button class="main" id="next" style="flex:1">뜻 보기</button>';$('#next').onclick=()=>{s.step=1;step()}}
    else{$('#card').innerHTML=top+detail(x);$('#act').innerHTML='<button id="no" style="flex:1">아직 몰라요</button><button class="main" id="next" style="flex:1">알아요</button>';
      const g=ok=>{grade(x.w,ok);ok?s.ok++:s.bad.push(x.w);s.i++;s.step=0;step()};$('#next').onclick=()=>g(true);$('#no').onclick=()=>g(false)}
    keep();return;
  }
  if(!c.o&&c.m!=='spell')c.o=options(x).map(y=>y.w);
  const e=x.x[c.e??=Math.random()*x.x.length|0], ask={ko:'알맞은 뜻을 고르세요',en:'알맞은 단어를 고르세요',cloze:'빈칸에 들어갈 단어를 고르세요. 보기는 기본형입니다',spell:'뜻에 맞는 단어를 기본형으로 쓰세요',listen:'듣고 알맞은 뜻을 고르세요'}[c.m];
  const body={ko:()=>`<p class="word" lang="en">${esc(x.w)}</p>`,en:()=>`<p class="mean">${esc(x.k)}</p>`,cloze:()=>`<p class="q en" lang="en">${blank(e)}</p><p class="sub">${esc(e[1])}</p>`,
    spell:()=>`<p class="mean"><span class="sub small">${pos(x)}</span> ${esc(x.k)}</p><p class="q en" lang="en">${blank(e)}</p><p class="sub small">첫 글자 ${esc(x.w[0])}, ${x.w.length}글자</p>`,listen:()=>`<button class="main" data-say="${esc(x.w)}">다시 듣기</button>`}[c.m]();
  main.innerHTML=`<div class="wrap narrow">${head}<p class="sub" style="margin-top:22px">${ask}</p>${body}${c.m==='spell'?`<form id="sp" class="row" style="margin-top:20px"><input class="big" id="ans" aria-label="정답" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="flex:1"><button class="main">확인</button></form>`:`<div class="opts">${c.o.map((w,i)=>`<button data-o="${esc(w)}"><span>${i+1}</span><b style="font-weight:inherit" ${c.m==='en'||c.m==='cloze'?'class="en" lang="en"':''}>${esc(c.m==='en'||c.m==='cloze'?w:byW.get(w)?.k||'')}</b></button>`).join('')}</div>`}<div id="fb" role="status"></div></div>`;
  if(c.m==='listen'&&c.a==null)say(x.w);
  const done=(a,fresh)=>{
    const ok=a===x.w;if(fresh){c.a=a;grade(x.w,ok);ok?s.ok++:s.bad.push(x.w);keep()}
    $$('[data-o]').forEach(b=>{b.disabled=true;if(b.dataset.o===x.w)b.className='yes';else if(b.dataset.o===a)b.className='no'});$$('#sp input,#sp button').forEach(b=>b.disabled=true);
    $('#fb').innerHTML=`<div class="fb ${ok?'':'bad'}"><p><b>${ok?'정답입니다':'오답입니다'}</b>${!ok&&c.m==='spell'&&a?` <span class="sub">입력: ${esc(a)}</span>`:''}</p><p><span class="en" style="font-size:24px;font-weight:700">${esc(x.w)}</span> <span class="ipa">/${esc(x.i)}/</span> ${spk(x.w)}</p>${detail(x)}<button class="main" id="next">${s.i+1<s.q.length?'다음 문제':'결과 보기'}</button></div>`;
    $('#next').onclick=()=>{s.i++;step()};$('#next').focus({preventScroll:true});
  };
  $$('[data-o]').forEach(b=>b.onclick=()=>done(b.dataset.o,true));
  const f=$('#sp');if(f){f.onsubmit=ev=>{ev.preventDefault();const v=$('#ans').value.trim().toLowerCase();if(v)done(v,true)};$('#ans').focus()}
  if(c.a!=null)done(c.a,false);keep();
}
function finish(){
  const s=ses,n=s.q.length,b=[...new Set(s.bad)].map(w=>byW.get(w)).filter(Boolean),back=end();
  main.innerHTML=`<div class="wrap narrow"><h1>${n}개 중 ${s.ok}개 ${s.kind==='cards'?'알고 있음':'정답'}</h1><p>${b.length?`${s.kind==='cards'?'아직 모르는':'틀린'} 단어 ${b.length}개는 오답노트에 넣고 내일 다시 보여 드립니다.`:'모두 맞혔습니다.'}</p>
  <div class="row"><button class="main" id="quiz">${s.kind==='cards'?'이 단어들로 퀴즈 풀기':b.length?'틀린 단어 다시 풀기':'한 번 더 풀기'}</button><a class="btn" href="#home">오늘 화면으로</a></div>${b.length?`<ul class="list">${b.map(item).join('')}</ul>`:''}</div>`;
  $('#quiz').onclick=()=>{start('quiz',mix(s.kind!=='cards'&&b.length?b:s.q.map(c=>byW.get(c.w))));ses.back=back};
}

/* 이벤트 */
main.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.say)say(d.say);
  else if('open'in d)t.classList.toggle('open');
  else if('cover'in d){const on=$('.list').classList.toggle('cover');t.setAttribute('aria-pressed',on);t.textContent=on?'시트 치우기':'빨간 시트로 가리기';$$('.open').forEach(x=>x.classList.remove('open'))}
  else if('quit'in d){const b=end();if(location.hash===b||(!location.hash&&b==='#home'))route();else location.hash=b}
  else if(d.go==='due')start('quiz',mix(due()).slice(0,50));
  else if(d.go==='wrong')start('quiz',mix(wrongs()).slice(0,30));
  else if(d.go==='learn'){const L=dayWords(+d.day);location.hash='word-'+(L.find(x=>!S[x.w])||L[0]).w}
  else if(d.go==='cards'){const L=dayWords(+d.day),n=L.filter(x=>!S[x.w]);start('cards',n.length?n:L)}
  else if(d.go==='quiz')start('quiz',mix(dayWords(+d.day)));
});
main.addEventListener('submit',e=>{
  const f=e.target;if(!f.matches('.quiz'))return;e.preventDefault();
  const p=Object.fromEntries(new FormData(f));store.set('quiz',p);
  const L=p.range==='seen'?W.filter(x=>S[x.w]):p.range==='cur'?dayWords(curDay()):W.filter(x=>x.lv==p.range);
  if(!L.length){$('[role=status]',f).textContent='아직 학습한 단어가 없습니다. 다른 범위를 고르세요.';return}
  start('quiz',mix(L).slice(0,+p.n),p.mode);
});
addEventListener('keydown',e=>{
  if(!ses&&!e.target.matches('input,select,textarea')&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))$(`[data-turn="${e.key==='ArrowLeft'?-1:1}"]`)?.click();
  if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return;
  const o=$$('[data-o]:not(:disabled)')[+e.key-1];if(o){o.click();return}
  if(e.key===' '&&!e.target.matches('button,a')){e.preventDefault();$('#next')?.click()}
  if($('#no')&&e.key==='1')$('#no').click();else if($('#no')&&e.key==='2')$('#next').click();
});
function route(){
  const [,v='home',a]=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[];const k=V[v]?v:'home';
  $$('nav a').forEach(n=>{const h=n.hash.slice(1);(h===k||(h==='days'&&k==='day'))?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current')});
  V[k](a);scrollTo(0,0);
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash){e.preventDefault();if(ses)end();route()}});
addEventListener('hashchange',()=>{if(ses)end();route()});
addEventListener('visibilitychange',()=>{if(document.hidden&&dirty.size){clearTimeout(timer);flush()}});

(async()=>{
  try{
    const ix=await(await fetch('data/index.json')).json();let n=0;
    const parts=await Promise.all(ix.files.map(async f=>{const r=await fetch('data/'+f);if(!r.ok)throw 0;const j=await r.json();n+=j.length;$('#load').textContent=`${n.toLocaleString()} / ${ix.total.toLocaleString()}단어를 불러왔습니다.`;return j}));
    W=parts.flat();byW=new Map(W.map(x=>[x.w,x]));
  }catch{$('#load').textContent='단어를 불러오지 못했습니다. 새로 고침해 주세요.';return}
  S=store.get('state')||{};meta={...meta,...store.get('meta')};
  const p=store.get('ses');route();if(p?.q&&p.i<p.q.length){ses=p;step()}
  connect();
})();
}
