{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LV=['','중학 기본','중학 심화','고등 기본','수능 필수','수능 고난도','토익·공무원','토플·텝스·편입','GRE·최상급','초등 기초'];
const ORD=[9,1,2,3,4,5,6,7,8]; /* 초등 기초가 맨 앞 */
const PER=50, GAP=[0,1,2,4,7,15,30,60,120], VER='2.6.1', FAR=1e6;
const MODES={mix:'섞어서',ko:'뜻 고르기',en:'단어 고르기',cloze:'빈칸 채우기',spell:'철자 쓰기',listen:'듣고 고르기'};
let W=[], byW=new Map(), S={}, meta={goal:50,log:{}}, ses=null, moved=false, tab={lv:0,note:'bad',stat:'day',q:''}, hide=false, from='#home', KIN=[], kin=new Map();

const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); /* 사용자의 현지 날짜 */
const store={get(k){try{return JSON.parse(localStorage.getItem('vm.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('vm.'+k,JSON.stringify(v))}catch{}}};
const save=()=>{store.set('state',S);store.set('meta',meta)};

/* S[단어]={b:단계,d:다시 볼 날,r:맞힘,x:틀림,m:남은 틀림 표시,t:시각}. 날마다 log={n:푼 수,r:맞힌 수,w:새로 본 단어}
   복습에는 몰라요를 눌렀거나 퀴즈에서 틀린 단어만 나온다. 나머지는 d=FAR(복습 없음) */
const today=()=>meta.log[dayNo()]||(meta.log[dayNo()]={n:0,r:0});
function look(w){if(S[w])return;S[w]={b:0,d:FAR,r:0,x:0,m:0,t:Date.now()};const l=today();l.w=(l.w||0)+1;save()}
function grade(w,ok,test){
  look(w);const t=dayNo(), s=S[w], l=today(), on=s.d<FAR;
  if(!ok){s.b=1;s.d=t+1}else if(s.d<=t){s.b=Math.min(s.b+1,GAP.length-1);s.d=t+GAP[s.b]}
  if(test||on){ok?s.r++:s.x++;l.n++;if(ok)l.r++}
  if(test){if(!ok)s.m=2;else if(s.m)s.m--}
  s.t=Date.now();save();
}
const due=()=>W.filter(x=>S[x.w]&&S[x.w].d<=dayNo()), wrongs=()=>W.filter(x=>S[x.w]?.m>0).sort((a,b)=>S[b.w].t-S[a.w].t), seen=L=>L.filter(x=>S[x.w]).length;
/* 어원 묶음 KIN=[{id,nm,k,f,L}], kin=단어→묶음들. n은 Day 번호나 어원 id */
const root=id=>KIN.find(r=>r.id===id), pick=n=>root(n)?.L||setOf(+n);
/* 어원 그림. 아직 그림이 없는 어원은 목록에서 첫 글자로 보인다 */
const PIC=new Set('vis mot act port form vers sist spect duc graph fact ven press log sign fin struct uni loc'.split(' ')), pic=(r,c='')=>PIC.has(r.id)?`<img class="pic ${c}" src="icons/r-${r.id}.png" alt="" width="46" height="46">`:'';
const lit=(w,r)=>{const f=r.f.find(f=>w.includes(f)),i=w.indexOf(f);return f?esc(w.slice(0,i))+'<u>'+f+'</u>'+esc(w.slice(i+f.length)):esc(w)};
const hard=(x,lv)=>ORD.indexOf(x.lv)>ORD.indexOf(lv);
const sets=()=>Math.ceil(W.length/PER), setOf=n=>W.slice((n-1)*PER,n*PER), inLv=v=>W.filter(x=>x.lv===v);
const level=()=>meta.lv||ORD[0], fresh=()=>{const i=Math.max(0,W.findIndex(x=>x.lv===level()));return W.slice(i).filter(x=>!S[x.w])};
/* Day 번호는 단계마다 1부터 */
const dayIn=n=>n-Math.floor(W.findIndex(x=>x.lv===setOf(n)[0].lv)/PER), setNo=x=>Math.floor(W.indexOf(x)/PER)+1;
const left=()=>Math.min(fresh().length,Math.max(0,meta.goal-(meta.log[dayNo()]?.w||0)));
function streak(){let t=dayNo(),n=0;if(!meta.log[t])t--;while(meta.log[t]){n++;t--}return n}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(a,b)=>b?Math.floor(a/b*100):0, num=n=>n.toLocaleString(), md=t=>{const d=new Date(t);return String(d.getMonth()+1).padStart(2,0)+'.'+String(d.getDate()).padStart(2,0)};

const voices=()=>window.speechSynthesis?.getVoices().filter(v=>/^en/i.test(v.lang))||[];
function say(t){const y=window.speechSynthesis;if(!y)return;const v=voices();y.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v.find(x=>/en.US/.test(x.lang))||v[0]||null;u.lang=u.voice?.lang||'en-US';u.rate=.9;y.speak(u)}
voices();
const hush=()=>window.speechSynthesis?.cancel(); /* 다른 단어로 넘어가면 읽던 것을 멈춘다 */
const spk=t=>`<button class="say" type="button" data-say="${esc(t)}" aria-label="${esc(t)} 듣기">${ICON.say}</button>`;
const mark=([e,,a,b])=>esc(e.slice(0,a))+'<b>'+esc(e.slice(a,b))+'</b>'+esc(e.slice(b));
const gap=([e,,a,b])=>esc(e.slice(0,a))+'<span class="gap" aria-label="빈칸">&nbsp;</span>'+esc(e.slice(b));
const line=(a,b,c='')=>`<span class="line ${c}"><i style="width:${Math.min(100,pct(a,b))}%"></i></span>`;
const tip=x=>!x.m||x.w==='believe'?x.t:x.m;
const sw=()=>`<button class="sw" role="switch" aria-checked="${hide}" data-hide><span>뜻 가리기</span><i></i></button>`;
const exp=([a,b])=>`<p><span lang="en">${esc(a)}</span> <span class="ko veil">${esc(b)}</span></p>`;
const fit=w=>`style="--n:${Math.max(8,w.length)}"`;

const gear=`<a class="ic" href="#settings" aria-label="설정">${ICON.gear}</a>`;
const bar=(t,to,right=gear)=>`<header class="bar"><a class="ic" href="${to}" data-back aria-label="뒤로">${ICON.back}</a><h1>${t}</h1>${right||'<span class="ic"></span>'}</header>`;
const NAV=[['home','홈','home'],['book','단어장','book'],['roots','어원','root'],['note','오답노트','note'],['stats','통계','stat']];

/* 단어 한 장: 뜻, 예문 풀이, 표현 풀이를 빨간 시트가 덮는다 */
const wordTop=x=>`<h2 class="big" lang="en" ${fit(x.w)}>${esc(x.w)}</h2><p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p>`;
const sheet=x=>`<div class="mean"><p>${esc(x.k)}</p><button class="sheet" data-sheet>${ICON.eye}<span>뜻 보기</span></button></div>`;
const sent=e=>`<div class="sent"><p lang="en">${mark(e)}&#8288;${spk(e[0])}</p><p class="ko"><span class="veil">${esc(e[1])}</span></p></div>`;
const box=(ic,t,b,c='')=>`<section class="box ${c}"><h3>${ic}${t}</h3>${b}</section>`;

const V={
home(){
  const n=left(), d=due().length, lv=fresh()[0]?.lv||level(), w=meta.log[dayNo()]?.w||0, any=fresh().length;
  const [a,b,c,go]=n?['오늘 할 일',`새 단어 ${n}개`,'지금 시작하기','new']:d?['오늘 할 일',`복습 ${Math.min(d,50)}개`,'지금 시작하기','due']:any?['오늘 목표를 채웠어요','참 잘했어요!','더 공부하기','more']:['12,000단어','모두 봤어요!','퀴즈 풀기','all'];
  main.innerHTML=`<div class="home">${SCENERY}<header class="logo"><span>${ICON.book}<b>영어 단어 마스터</b></span>${gear}</header>
  <section class="hero"><p>${a}</p><h1>${b}</h1><button class="btn pri" data-go="${go}">${ICON.play}${c}</button></section>
  <section class="panel"><div class="now"><p>현재 단계<b>${LV[lv]}</b></p><button class="pill" data-level>변경 ${ICON.next}</button></div>
  <div class="tri"><button data-go="due" ${d?'':'disabled'}>${ICON.turn}<span>복습</span><b>${num(d)}개</b></button><a href="#stats">${ICON.cal}<span>연속 학습</span><b>${streak()}일</b></a><a href="#settings">${ICON.aim}<span>오늘 목표</span><b>${w} / ${meta.goal}</b></a></div></section></div>`;
},
book(a){
  if(a)tab.lv=+a; const v=ORD.includes(tab.lv)?tab.lv:tab.lv=fresh()[0]?.lv||level(), L=inLv(v), D=[];for(let i=1;i<=sets();i++)if(setOf(i)[0].lv===v)D.push(i);const s=seen(L);
  main.innerHTML=`${bar('단어장','#home')}<div class="chips" role="tablist">${ORD.map(o=>`<button role="tab" aria-selected="${o===v}" data-lv="${o}">${LV[o]}</button>`).join('')}</div>
  <div class="card days">${D.map(i=>{const Q=setOf(i),k=seen(Q);return`<a href="#day-${i}"><b>Day ${dayIn(i)}</b><span><small>${Q.length}개</small>${line(k,Q.length,'gr')}</span><em>${pct(k,Q.length)}%</em>${ICON.next}</a>`}).join('')}</div>
  <div class="sum">${CUP}<p>총 ${num(L.length)}개 중<br><b>${num(s)}개 학습 완료 (${pct(s,L.length)}%)</b></p></div>`;
  const c=$('.chips [aria-selected=true]'),p=c.parentElement;p.scrollLeft=c.offsetLeft-p.offsetLeft-(p.clientWidth-c.offsetWidth)/2;
},
day(n){
  n=Math.max(1,Math.min(sets(),+n||1));const L=setOf(n);tab.lv=L[0].lv;list('Day '+dayIn(n),'#book',L,n);
},
roots(){
  main.innerHTML=`${bar('어원','#home')}<div class="card days kins">${KIN.map(r=>{const k=seen(r.L);return`<a href="#root-${r.id}">${pic(r)||`<i class="pic" aria-hidden="true">${r.id[0]}</i>`}<b lang="en">${r.nm}</b><span>${r.k} <small>${r.L.length}개</small></span><em>${pct(k,r.L.length)}%</em>${ICON.next}</a>`}).join('')}</div>`;
},
root(id){const r=root(id);if(!r)return V.roots();list(`${pic(r,'sm')}<span lang="en">${r.nm}</span> ${r.k}`,'#roots',r.L,id,r)},
note(a){
  if(a)tab.note=a; const bad=tab.note==='bad', L=wrongs();
  main.innerHTML=`${bar('오답노트','#home')}<div class="pad"><div class="seg" role="tablist"><button role="tab" aria-selected="${bad}" data-note="bad">오답노트</button><button role="tab" aria-selected="${!bad}" data-note="find">단어 검색</button></div></div>
  <div id="out"></div><footer class="foot find"><label>${ICON.find}<input id="find" aria-label="단어나 뜻 찾기" placeholder="단어를 입력하세요..." autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label></footer>`;
  const out=$('#out'), list=(R,f)=>`<ul class="card notes">${R.map(x=>`<li><a href="#word-${esc(x.w)}"><span><b lang="en">${esc(x.w)}</b>${esc(x.k)}</span><small>${f(x)}</small></a></li>`).join('')}</ul>`;
  const show=()=>{const q=tab.q.trim().toLowerCase();
    if(tab.note==='bad')return out.innerHTML=`<div class="head"><h2>오답노트 <small>(${num(L.length)}개)</small></h2>${L.length?`<button class="pill" data-go="wrong">다시 풀기 ${ICON.next}</button>`:''}</div>${L.length?list(L.slice(0,300),x=>md(S[x.w].t)):'<p class="none">아직 틀린 단어가 없어요.<br>퀴즈에서 틀린 단어가 여기에 모여요.</p>'}`;
    const R=!q?[]:/[가-힣]/.test(q)?W.filter(x=>x.k.includes(q)):W.filter(x=>x.w.includes(q)).sort((a,b)=>!a.w.startsWith(q)-!b.w.startsWith(q)||a.w.length-b.w.length);
    out.innerHTML=!q?'<p class="none">영어 단어나 우리말 뜻으로<br>12,000개를 찾을 수 있어요.</p>':R.length?`<div class="head"><h2>찾은 단어 <small>(${num(R.length)}개)</small></h2></div>${list(R.slice(0,60),x=>LV[x.lv])}`:'<p class="none">찾는 단어가 없어요.<br>철자를 확인해 보세요.</p>'};
  const f=$('#find');f.value=tab.note==='bad'?'':tab.q;f.oninput=()=>{tab.q=f.value;if(tab.note==='bad'){tab.note='find';$$('[data-note]').forEach(b=>b.setAttribute('aria-selected',b.dataset.note==='find'))}show()};show();
},
/* 목록에서 단어를 누르면 그 자리부터 공부 화면이 열린다. 오답노트에서는 틀린 단어끼리, 어원에서는 그 어원끼리, 나머지는 그 Day 안에서 오간다 */
word(w){
  const x=byW.get(w);if(!x)return V.note('find');const bad=from.startsWith('#note')&&tab.note==='bad'&&S[w]?.m>0,R=root(from.slice(6))?.L,L=bad?wrongs().slice(0,300):from.startsWith('#root-')&&R?.includes(x)?R:setOf(setNo(x));
  start(L,'learn',L.indexOf(x));ses.back=moved?from:'#day-'+setNo(x);ses.in=moved;keep();
},
stats(a){
  if(a)tab.stat=a; const t=dayNo(), D=[...Array(14)].map((_,i)=>t-13+i), one=tab.stat==='day', T=Object.values(meta.log).reduce((a,l)=>[a[0]+l.n,a[1]+l.r],[0,0]), lv=fresh()[0]?.lv||level();
  const i=Math.max(0,Math.min(ORD.length-3,ORD.indexOf(lv)-1)), lines=(one?ORD.slice(i,i+3):ORD).map(v=>{const L=inLv(v),s=seen(L);return`<div class="lv"><span>${LV[v]}</span>${line(s,L.length)}<b>${pct(s,L.length)}%</b>${one?'':`<small>${num(s)} / ${num(L.length)}개</small>`}</div>`}).join('');
  main.innerHTML=`<header class="bar tabs" role="tablist"><button role="tab" aria-selected="${one}" data-stat="day">최근 14일</button><button role="tab" aria-selected="${!one}" data-stat="lv">단계별</button></header>
  <h1 class="vh">통계</h1><div class="duo"><div class="tile">${ICON.stat}<span>학습한 단어</span><b>${num(seen(W))}개</b></div><div class="tile pk">${ICON.aim}<span>정답률</span><b>${T[0]?pct(T[1],T[0])+'%':'–'}</b></div></div>
  ${one?chart(D):''}<section class="card prog"><h2>단계별 진도</h2>${lines}${one?`<button class="more" data-stat="lv">더보기 ${ICON.next}</button>`:''}</section>`;
},
settings(a){
  const q=store.get('quiz')?.mode, opt=(o,v)=>o.map(([k,l])=>`<option value="${k}" ${k==v?'selected':''}>${l}</option>`).join(''), goals=[...new Set([10,20,30,50,100,meta.goal])].sort((a,b)=>a-b);
  main.innerHTML=`${bar('설정','#home','')}<div class="set"><h2>학습 설정</h2><label class="card opt"><span>하루 목표 단어 수</span><span class="sel"><select id="goal">${opt(goals.map(n=>[n,n+'개']),meta.goal)}</select>${ICON.next}</span></label>
  <label class="card opt"><span>퀴즈 유형</span><span class="sel"><select id="mode">${opt(Object.entries(MODES),MODES[q]?q:'mix')}</select>${ICON.next}</span></label>
  <div class="card opt"><span>학습 기록 옮기기<small>다른 기기로 기록을 옮길 수 있어요.</small></span><button class="pill" data-move>내보내기 ${ICON.next}</button></div>
  <h2>앱 정보</h2><div class="card"><div class="opt"><span>버전 정보</span><small>${VER}</small></div><a class="opt" href="#help"><span>이용 안내</span>${ICON.next}</a></div></div>`;
  $('#goal').onchange=e=>{meta.goal=+e.target.value;meta.gt=Date.now();save()};
  $('#mode').onchange=e=>store.set('quiz',{...store.get('quiz'),mode:e.target.value});
},
help(){
  main.innerHTML=`${bar('이용 안내','#settings','')}<div class="set help">${[['오늘 공부','홈에서 <b>지금 시작하기</b>를 누르면 아직 안 본 단어가 차례로 나와요. 하루 단어 수는 설정에서 바꿔요.'],['뜻 가리기','처음 익힐 때는 끄고, 외웠는지 볼 때는 켜세요. 한 번 켜면 모든 단어의 뜻이 빨간 시트로 가려져요. 모르면 시트를 눌러 펼쳐 보세요.'],['단어 넘기기','왼쪽으로 밀거나 <b>다음</b>을 누르면 다음 단어, 오른쪽으로 밀거나 <b>이전</b>을 누르면 이전 단어예요. 맨 위 막대를 끌면 먼 단어로 바로 가요. 몰라요, 알아요는 안 눌러도 돼요.'],['복습','<b>몰라요</b>를 누른 단어와 퀴즈에서 틀린 단어만 다음 날 복습에 나와요. 복습에서 <b>알아요</b>를 누를수록 다시 나오는 간격이 길어져요.'],['어원','어원이 같은 단어는 <b>기억하기</b> 옆의 <b>같은 어원</b>에서 함께 볼 수 있어요. <b>어원</b> 탭에서는 어원 하나씩 골라 공부해요. 쉬운 단어에 많이 나오는 어원이 위에 있어요.'],['오답노트','퀴즈에서 틀린 단어가 모여요. 두 번 맞히면 빠져요.'],['기록','기록은 이 기기에만 저장돼요. 기기를 바꿀 때는 설정에서 기록을 내보내세요.']].map(([a,b])=>`<section class="card"><h2>${a}</h2><p>${b}</p></section>`).join('')}</div>`;
}};
/* 단어 목록: Day 하나 또는 어원 하나. 어원은 단계별로 나눠 보인다 */
function list(t,to,L,n,r){
  const k=seen(L);
  main.innerHTML=`${bar(t,to)}<div class="pad"><button class="cover" data-hide aria-pressed="${hide}">${ICON.eye}<span>${hide?'뜻 보이기':'뜻 가리기'}</span></button></div>
  <ol class="card words ${r?'by':''} ${hide?'hide':''}">${L.map((x,i)=>(r&&x.lv!==L[i-1]?.lv?`<li class="sep">${LV[x.lv]} <small>${L.filter(y=>y.lv===x.lv).length}개</small></li>`:'')+row(x,i+1,r)).join('')}</ol>
  <footer class="foot"><button class="btn pri" data-go="learn" data-n="${n}">${k&&k<L.length?'이어서 학습':k?'다시 학습':'학습 시작'} ${ICON.play}</button><div class="two"><button class="btn" data-go="cards" data-n="${n}">${ICON.cards}카드</button><button class="btn" data-go="quiz" data-n="${n}">${CUP}퀴즈</button></div></footer>`;
}
const row=(x,i,r)=>`<li><a href="#word-${esc(x.w)}"><i>${i}</i><b lang="en">${r?lit(x.w,r):esc(x.w)}</b></a><button data-peek aria-label="${esc(x.w)} 뜻 보기"><span>${esc(x.k)}</span></button></li>`;
/* 날마다 정답률 꺾은선 */
function chart(D){
  const P=D.map((d,i)=>[i,meta.log[d]]).filter(([,l])=>l?.n).map(([i,l])=>[34+i*296/13,12+(100-l.r/l.n*100)*1.16,Math.round(l.r/l.n*100)]), day=d=>{const t=new Date(d*864e5);return t.getUTCMonth()+1+'/'+t.getUTCDate()}, s=P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
  return`<section class="card chart"><h2>날마다 정답률</h2>${P.length?`<svg viewBox="0 0 342 160" role="img" aria-label="최근 14일 정답률. 마지막 ${P.at(-1)[2]}%"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d78f8" stop-opacity=".28"/><stop offset="1" stop-color="#1d78f8" stop-opacity="0"/></linearGradient></defs>${[[12,100],[70,50],[128,0]].map(([y,t])=>`<path d="M34 ${y}H334" stroke="#e2e8f5"/><text x="27" y="${y+4}" text-anchor="end">${t}</text>`).join('')}
  ${P.length>1?`<path d="M${P[0][0]} 128L${s}L${P.at(-1)[0]} 128Z" fill="url(#cg)"/><path d="M${s}" fill="none" stroke="#1d78f8" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`:''}${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#1d78f8"><title>${p[2]}%</title></circle>`).join('')}<text x="34" y="150">${day(D[0])}</text><text x="334" y="150" text-anchor="end">${day(D[13])}</text></svg>`:'<p class="none">퀴즈나 복습을 하면 여기에 그려져요.</p>'}</section>`;
}
/* 옮겨 온 기록 합치기: 단어마다 더 최근 기록을 남긴다 */
function mergeIn(o){
  if(o?.vm!==1||typeof o.S!=='object'||typeof o.meta?.log!=='object')throw 0;let n=0;const fin=(...a)=>a.every(Number.isFinite);
  for(const[w,s]of Object.entries(o.S))if(byW.has(w)&&s&&fin(s.b,s.d,s.r,s.x,s.m,s.t)&&s.b>=0&&s.b<GAP.length&&!(S[w]?.t>=s.t)){S[w]={b:s.b,d:s.d,r:s.r,x:s.x,m:s.m,t:s.t};n++}
  for(const[k,l]of Object.entries(o.meta.log))if(/^\d+$/.test(k)&&l&&fin(l.n,l.r)){const a=meta.log[k],w=Math.max(a?.w||0,l.w||0);if(!(a?.n>=l.n))meta.log[k]={n:l.n,r:l.r};if(w)meta.log[k].w=w}
  if(fin(o.meta.gt,o.meta.goal)&&o.meta.gt>(meta.gt||0)){meta.goal=o.meta.goal;meta.lv=ORD.includes(o.meta.lv)?o.meta.lv:0;meta.gt=o.meta.gt}
  save();return n;
}
/* 아래에서 올라오는 창 */
function pop(h){const d=document.createElement('dialog');d.className='pop';d.innerHTML=h;document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.closest('[data-shut]'))d.close()};d.onclose=()=>d.remove();d.showModal();return d}
/* 더 보기: 공부 화면에 다 못 넣은 것 */
const extra=x=>x.x[1]||x.c[1]||x.s.length||x.f||tip(x)!==x.t;
function moreBox(x){
  const s=S[x.w],part=(h,b)=>b?`<section><h3>${h}</h3>${b}</section>`:'',d=pop(`<h2 lang="en">${esc(x.w)}</h2><div class="more-in">${part('예문',x.x.slice(1).map(sent).join(''))}${part('자주 쓰는 표현',x.c.slice(1).map(exp).join(''))}${part('알아 두기',tip(x)!==x.t?`<p>${esc(x.t)}</p>`:'')}${part('비슷한 말',x.s.map(y=>`<p><b lang="en">${esc(y)}</b> ${esc(byW.get(y)?.k||'')}</p>`).join(''))}${part('헷갈리기 쉬운 말',x.f?`<p>${esc(x.f)}</p>`:'')}</div>
  ${s&&s.d<FAR?`<p class="when">${s.d<=dayNo()?'지금 복습할 때예요.':`${s.d-dayNo()}일 뒤에 복습으로 나와요.`}</p>`:''}<button class="btn" data-shut>닫기</button>`);
  d.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)});d.addEventListener('close',hush);
}
/* 같은 어원: 이 단어 수준까지 먼저 보이고 더 어려운 것은 접어 둔다 */
function kinBox(x){
  const li=(L,r)=>L.map(y=>`<li ${y===x?'aria-current="true"':''}><b lang="en">${lit(y.w,r)}</b><span>${esc(y.k)}</span>${spk(y.w)}</li>`).join('');
  const d=pop(`${kin.get(x.w).map(r=>{const A=r.L.filter(y=>!hard(y,x.lv)),B=r.L.filter(y=>hard(y,x.lv));return`<section class="kin"><h2>${pic(r)}<span lang="en">${r.nm}</span> ${r.k}</h2><ul>${li(A,r)}</ul>${B.length?`<details ${A.length<4?'open':''}><summary>더 어려운 단어 ${B.length}개</summary><ul>${li(B,r)}</ul></details>`:''}</section>`}).join('')}<button class="btn" data-shut>닫기</button>`);
  d.classList.add('tall');d.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)});d.addEventListener('close',hush);
}
function pickLevel(){
  const now=fresh()[0]?.lv||level(),d=pop(`<h2>단계 고르기</h2><div class="levels">${ORD.map(v=>{const L=inLv(v);return`<button data-v="${v}" aria-pressed="${v===now}"><span>${LV[v]}</span><small>${num(L.length)}개 · ${pct(seen(L),L.length)}%</small></button>`}).join('')}</div>`);
  $$('[data-v]',d).forEach(b=>b.onclick=()=>{meta.lv=+b.dataset.v;meta.gt=Date.now();tab.lv=0;save();d.close();V.home()});
}
function moveBox(){
  const d=pop(`<h2>학습 기록 옮기기</h2><p>여기서 복사한 기록을 다른 기기의 이 자리에 붙여 넣으세요. 원래 기록과 합쳐져요.</p><textarea id="rec" aria-label="기록 코드" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="기록 코드"></textarea><div class="two"><button class="btn pri" id="copy">내 기록 복사</button><button class="btn" id="paste">가져오기</button></div><p id="msg" role="status"></p><button class="btn" data-shut>닫기</button>`);
  const R=$('#rec',d),tell=t=>$('#msg',d).textContent=t;
  $('#copy',d).onclick=async()=>{const n=Object.keys(S).length;if(!n&&!Object.keys(meta.log).length)return tell('아직 옮길 기록이 없어요.');
    R.value=JSON.stringify({vm:1,S,meta});R.focus();R.select();let ok=false;try{await navigator.clipboard.writeText(R.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    tell(ok?`단어 ${num(n)}개의 기록을 복사했어요.`:'자동으로 복사하지 못했어요. 위 칸의 글자를 모두 골라 복사하세요.')};
  $('#paste',d).onclick=()=>{let n;try{n=mergeIn(JSON.parse(R.value))}catch{return tell('기록 코드가 아니에요. 복사한 내용을 처음부터 끝까지 붙여 넣으세요.')}
    V.settings();tell(n?`단어 ${num(n)}개의 기록을 가져왔어요.`:'이미 모두 들어 있는 기록이에요.')};
}

/* 공부. kind: learn 빨간 시트, card 뒤집기, quiz 문제 */
function start(L,kind,i=0){
  if(!L.length)return;const q=store.get('quiz')?.mode,m=()=>MODES[q]&&q!=='mix'?q:['ko','ko','en','cloze'][Math.random()*4|0];
  ses={kind,back:location.hash||'#home',at:location.hash||'#home',i,ok:0,bad:[],q:L.map(x=>kind==='quiz'?{w:x.w,m:m()}:{w:x.w})};step();
}
const keep=()=>store.set('go',ses);
function leave(){const b=ses?.back||'#home';ses=null;keep();return b}
/* 뜻이 겹치거나 비슷한 말인 단어는 보기에서 뺀다 */
const toks=x=>x.k.split(/[;,()]/).map(s=>s.trim().replace(/[~\s]/g,'')).filter(Boolean);
function options(x){
  const a=W.indexOf(x), T=toks(x), bad=y=>y===x||x.s.includes(y.w)||y.s.includes(x.w)||x.s.some(s=>y.s.includes(s))||toks(y).some(t=>T.some(u=>u===t||(u.length>1&&t.includes(u))||(t.length>1&&u.includes(t))));
  const P=W.slice(Math.max(0,a-150),a+150).filter(y=>!bad(y)), same=P.filter(y=>y.p[0]===x.p[0]);
  return mix([x,...mix(same.length>=3?same:P).slice(0,3)]);
}
const count=s=>{const p=(s.i+1)/s.q.length*200;return`<div class="count" role="img" aria-label="${s.q.length}개 중 ${s.i+1}번째"><span class="line"><i style="width:${Math.min(100,p)}%"></i></span><b>${s.i+1} / ${s.q.length}</b><span class="line"><i style="width:${Math.max(0,p-100)}%"></i></span></div>`};
/* 위 막대를 끌면 먼 단어로 간다. 모양은 퀴즈 막대와 같고, 끄는 동안만 그 자리의 단어가 아래에 뜬다 */
const gauge=s=>count(s).replace('class="count" role="img"',`class="count gauge" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${s.q.length}" aria-valuenow="${s.i+1}"`);
function drag(s,jump){
  const g=$('.gauge');if(!g)return;const n=s.q.length,B=$$('.line',g);let to=s.i,on=false;
  const at=e=>{const [a,b]=B.map(l=>l.getBoundingClientRect()),x=e.clientX,p=x<a.right?Math.max(0,(x-a.left)/a.width)/2:x>b.left?.5+Math.min(1,(x-b.left)/b.width)/2:.5;
    to=Math.max(0,Math.min(n-1,Math.ceil(p*n-.01)-1));const q=(to+1)/n*200;$('i',B[0]).style.width=Math.min(100,q)+'%';$('i',B[1]).style.width=Math.max(0,q-100)+'%';
    $('b',g).textContent=`${to+1} / ${n}`;g.dataset.word=s.q[to].w;g.setAttribute('aria-valuenow',to+1)};
  g.onpointerdown=e=>{if(!e.isPrimary||e.button)return;on=true;g.classList.add('hold');g.setPointerCapture(e.pointerId);at(e)};
  g.onpointermove=e=>{if(on)at(e)};
  g.onpointerup=()=>{if(on){on=false;jump(to)}};g.onpointercancel=()=>{if(on)step()};
  g.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
}
/* 단어부터 기억하기까지 한 화면에 들어오도록 위아래 간격을 줄인다. 그래도 넘칠 때만 글자를 줄인다 */
function pack(){
  const a=$('.learn:not(.view)'),f=$('.foot.four');if(!a||!f)return;
  const room=()=>innerHeight-f.offsetHeight-(a.getBoundingClientRect().top+scrollY), set=v=>{main.style.setProperty('--g',Math.max(0,1-v*1.5)+'px');main.style.setProperty('--k',1-Math.max(0,v-.66)*.85);return a.offsetHeight<=room()};
  if(set(0))return;let lo=0,hi=1;for(let i=0;i<7;i++){const v=(lo+hi)/2;set(v)?hi=v:lo=v}set(hi);
}
addEventListener('resize',pack);document.fonts?.addEventListener?.('loadingdone',pack);
const shut=`<button class="ic" data-quit aria-label="그만하기">${ICON.close}</button>`;
function step(){
  const s=ses;hush();document.body.className='busy';scrollTo(0,0);if(s.i>=s.q.length)return finish();
  const c=s.q[s.i],x=byW.get(c.w);if(!x){s.q.splice(s.i,1);return step()}
  ({learn,card,quiz})[s.kind](s,c,x);pack();keep();
}
/* 아래 줄: 양 끝은 이전과 다음, 가운데는 몰라요와 알아요. 넘기기만 하면 본 단어로만 남는다 */
const arrow=(d,on)=>`<button class="ar" data-turn="${d}" ${on?'':'disabled'}>${ICON.next}<span>${d<0?'이전':'다음'}</span></button>`;
const judge=(s,c)=>`${arrow(-1,s.i>0)}<button class="btn no" id="no" aria-pressed="${c.a===0}">${ICON.x}몰라요</button><button class="btn pri" id="yes" aria-pressed="${c.a===1}">${ICON.ok}알아요</button>${arrow(1,true)}`;
let side=0;
function judged(s,c,x){
  const jump=i=>{if(i<0)return;c.v=1;if(i>s.i)look(x.w);side=Math.sign(i-s.i);s.i=i;step()}, move=d=>jump(s.i+d);
  const mark=a=>{
    if(c.a!==a){const l=today(); /* 되돌아와 다르게 고르면 앞서 누른 것은 없던 일로 */
      if(c.was){S[x.w]=c.was;l.n-=c.add[0];l.r-=c.add[1]}else look(x.w);
      c.was={...S[x.w]};const n=l.n,r=l.r;grade(x.w,!!a);c.add=[l.n-n,l.r-r];c.a=a}
    move(1)};
  $('#no').onclick=()=>mark(0);$('#yes').onclick=()=>mark(1);swipe(move,d=>s.i+d>=0);drag(s,jump);
}
/* 손가락으로 밀기: 왼쪽은 다음, 오른쪽은 이전. 위아래 스크롤은 브라우저에 맡긴다 */
function swipe(go,can){
  const el=$('.slide');if(side){el.classList.add(side>0?'fromR':'fromL');side=0}
  $$('[data-turn]').forEach(b=>b.onclick=()=>go(+b.dataset.turn));
  let x0=null,y0,t0,dx=0,on=false;
  el.onpointerdown=e=>{if(e.isPrimary&&e.pointerType!=='mouse'){x0=e.clientX;y0=e.clientY;t0=e.timeStamp;dx=0;on=false}};
  el.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;
    if(!on&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-y0)){on=true;el.classList.remove('fromR','fromL');el.setPointerCapture(e.pointerId)}
    if(on)el.style.transform=`translateX(${can(dx<0?1:-1)?dx:dx/5}px)`};
  el.onpointerup=el.onpointercancel=e=>{if(x0==null)return;x0=null;const d=dx<0?1:-1,far=Math.abs(dx);setTimeout(()=>{on=false},60);
    if(on&&e.type==='pointerup'&&can(d)&&(far>70||far>28&&far/(e.timeStamp-t0)>.45))return go(d);
    if(on){el.style.transition='transform .2s';el.style.transform='';setTimeout(()=>{el.style.transition=''},210)}};
  /* 밀기를 직접 처리한다고 알려야 바로 다음 누르기가 무시되지 않는다 */
  el.addEventListener('touchmove',e=>{if(on&&e.cancelable)e.preventDefault()},{passive:false});
  el.addEventListener('click',e=>{if(on){e.preventDefault();e.stopPropagation();on=false}},true);
}
function learn(s,c,x){
  main.innerHTML=`<header class="bar"><button class="ic" data-quit aria-label="그만하기">${ICON.back}</button>${gauge(s)}${gear}</header>${sw()}
  <article class="learn slide ${!hide||c.open?'open':''}">${wordTop(x)}${sheet(x)}${sent(x.x[0])}${box(ICON.star,'자주 쓰는 표현'+(extra(x)?`<button class="mo" data-more>더 보기${ICON.next}</button>`:''),exp(x.c[0]))}${box(ICON.bulb,'기억하기'+(kin.has(x.w)?`<button class="mo" data-kin>같은 어원${ICON.next}</button>`:''),`<p>${esc(tip(x))}</p>`,'late')}</article><footer class="foot four">${judge(s,c)}</footer>`;
  judged(s,c,x);
}
function card(s,c,x){
  main.innerHTML=`<div class="flip"><header class="bar"><span class="ic"></span><b>${s.i+1} / ${s.q.length}</b>${shut}</header>
  <div class="deck slide"><div class="turn ${c.open?'on':''}"><button class="side" id="flip" ${c.open?'inert':''}><span class="big" lang="en" ${fit(x.w)}>${esc(x.w)}</span><svg class="wave" viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26C60 0 90 40 150 44S250 4 300 22V180H0Z" fill="#e6effe"/><path d="M0 92C70 120 130 66 190 72S270 96 300 84V180H0Z" fill="#d6e5fd"/></svg><span class="tap">${ICON.turn}뒤집기</span></button>
  <div class="side rear" ${c.open?'':'inert'}><p class="w" lang="en">${esc(x.w)}</p><p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p><p class="k">${esc(x.k)}</p>${sent(x.x[0])}</div></div></div>
  <footer class="foot four">${judge(s,c)}</footer></div>`;
  judged(s,c,x);$('#flip').onclick=()=>{c.open=1;keep();$('.turn').classList.add('on');$('#flip').inert=true;$('.rear').inert=false};
}
function quiz(s,c,x){
  const E=c.m==='en'||c.m==='cloze',T=c.m==='spell',e=x.x[c.e??=Math.random()*x.x.length|0];if(!c.o&&!T)c.o=options(x).map(y=>y.w);
  const [ask,body]={ko:['다음 단어의 뜻은?',`<h2 class="big" lang="en" ${fit(x.w)}>${esc(x.w)}</h2>`],en:['이 뜻의 단어는?',`<h2 class="k">${esc(x.k)}</h2>`],cloze:['빈칸에 들어갈 단어는?',`<h2 class="cz" lang="en">${gap(e)}</h2><p class="sub">${esc(e[1])}</p>`],
    spell:['단어를 써 보세요',`<h2 class="k">${esc(x.k)}</h2><p class="sub">${esc(x.w[0])}로 시작하는 ${x.w.length}글자</p>`],listen:['들리는 단어의 뜻은?',`<button class="ear" data-say="${esc(x.w)}" aria-label="다시 듣기">${ICON.say}</button>`]}[c.m]||[];
  if(!ask){c.m='ko';return quiz(s,c,x)}
  main.innerHTML=`<header class="bar wide">${count(s)}${shut}</header><article class="quiz"><p class="ask">${ask}</p>${body}
  ${T?'<form id="sp"><input id="ans" aria-label="철자" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></form>':`<div class="opts">${c.o.map((w,i)=>`<button data-o="${esc(w)}"><i>${i+1}</i><span ${E?'lang="en"':''}>${esc(E?w:byW.get(w)?.k||'')}</span></button>`).join('')}</div>`}<div id="fb" role="status"></div></article>
  <footer class="foot"><button class="btn pri" id="next" ${T?'':'disabled'}>${T?'확인':`${s.i+1<s.q.length?'다음 문제':'결과 보기'} ${ICON.play}`}</button></footer>`;
  const N=$('#next'), done=(a,now)=>{
    const ok=a===x.w;if(now){c.a=a;grade(x.w,ok,1);ok?s.ok++:s.bad.push(x.w);keep()}
    $$('[data-o]').forEach(b=>{b.disabled=true;if(b.dataset.o===x.w){b.className='yes';$('i',b).innerHTML=ICON.ok}else if(b.dataset.o===a){b.className='no';$('i',b).innerHTML=ICON.x}});
    if(T){const f=$('#ans');f.value=a;f.readOnly=true;f.className=ok?'yes':'no';N.innerHTML=`${s.i+1<s.q.length?'다음 문제':'결과 보기'} ${ICON.play}`}
    $('#fb').innerHTML=`<p class="${ok?'good':'bad'}">${ok?ICON.ok:ICON.x}${ok?'정답이에요':'아쉬워요'}</p>${ok&&c.m==='ko'?'':`<p><b lang="en">${esc(x.w)}</b> ${esc(x.k)}</p>`}`;
    N.disabled=false;N.onclick=()=>{s.i++;step()};N.focus({preventScroll:true});$('#fb').scrollIntoView({block:'nearest'});
  };
  $$('[data-o]').forEach(b=>b.onclick=()=>done(b.dataset.o,true));
  if(T&&c.a==null){const go=()=>{const v=$('#ans').value.trim().toLowerCase();if(v)done(v,true)};N.onclick=go;$('#sp').onsubmit=ev=>{ev.preventDefault();if(c.a==null)go();else N.click()};$('#ans').focus()}
  if(c.a!=null)done(c.a,false);else if(c.m==='listen')say(x.w);
}
function finish(){
  const s=ses,Q=s.kind==='quiz',n=Q?s.q.length:s.q.filter(c=>c.v).length,b=[...new Set(Q?s.bad:s.q.filter(c=>c.a===0).map(c=>c.w))].map(w=>byW.get(w)).filter(Boolean),all=s.q.map(c=>byW.get(c.w)),back=leave();
  main.innerHTML=`<article class="result"><div class="win">${CONFETTI}${CUP}</div><h1>${Q?`${n}개 중<br><span><em>${s.ok}개</em> 정답!</span>`:`단어<br><span><em>${n}개</em> 봤어요!</span>`}</h1>
  ${b.length?`<section class="box miss"><h2>${ICON.medal}${Q?'틀린':'모르는'} 단어 <small>(${b.length}개)</small></h2><p class="ko">내일 복습에 나와요.</p><ul>${b.map(x=>`<li>${ICON.bad}<b lang="en">${esc(x.w)}</b><span>${esc(x.k)}</span></li>`).join('')}</ul></section>`:Q?'<p class="sub">모두 맞혔어요.</p>':''}</article>
  <footer class="foot"><button class="btn pri" id="re">${Q?ICON.again:ICON.play}${Q?'다시 풀기':'퀴즈 풀기'}</button><a class="btn" href="#home">${ICON.home}홈으로</a></footer>`;
  $('#re').onclick=()=>{start(mix(Q&&b.length?b:all).slice(0,Q?50:20),'quiz');ses.back=back};
}

document.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-back]');if(!t||!main.contains(t))return;const d=t.dataset;
  if(d.say)say(d.say);
  else if('back'in d){if(ses&&location.hash==='#settings'){e.preventDefault();if(moved)return history.back();history.replaceState(null,'',ses.at||ses.back);resume()}else if(moved&&history.length>1&&!/^#(home|book|roots|note)/.test(location.hash)){e.preventDefault();history.back()}}
  else if('sheet'in d){ses.q[ses.i].open=1;keep();$('.learn').classList.add('open')}
  else if('hide'in d){hide=!hide;store.set('hide',hide);
    if($('.words')){$('.words').classList.toggle('hide',hide);$$('.peek').forEach(b=>b.classList.remove('peek'));t.setAttribute('aria-pressed',hide);$('span',t).textContent=hide?'뜻 보이기':'뜻 가리기'}
    else{ses.q.forEach(c=>{c.open=0});keep();t.setAttribute('aria-checked',hide);$('.learn').classList.toggle('open',!hide)}}
  else if('peek'in d)t.classList.toggle('peek');
  else if('level'in d)pickLevel();
  else if('more'in d)moreBox(byW.get(ses.q[ses.i].w));
  else if('kin'in d)kinBox(byW.get(ses.q[ses.i].w));
  else if('move'in d)moveBox();
  else if(d.lv)V.book(d.lv);
  else if(d.note){V.note(d.note);if(d.note==='find')$('#find').focus()}
  else if(d.stat){V.stats(d.stat);scrollTo(0,0)}
  else if('quit'in d){const w=ses.in&&location.hash===ses.at,b=leave();if(w)return history.back();if((location.hash||'#home')===b)route();else location.hash=b}
  else if(d.go){const L=d.n&&pick(d.n),F=d.n&&L.filter(x=>!S[x.w]);
    ({new:()=>start(fresh().slice(0,left()),'learn'),more:()=>start(fresh().slice(0,10),'learn'),all:()=>start(mix(W).slice(0,20),'quiz'),due:()=>start(mix(due()).slice(0,50),'learn'),learn:()=>start(L,'learn',F.length?L.indexOf(F[0]):0),cards:()=>start(L,'card'),quiz:()=>start(mix(L).slice(0,10),'quiz'),wrong:()=>start(mix(wrongs()).slice(0,20),'quiz')})[d.go]()}
});
addEventListener('keydown',e=>{
  if(!e.target.matches('input,select,textarea')&&!$('dialog')&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return $(`[data-turn="${e.key==='ArrowLeft'?-1:1}"]:not(:disabled)`)?.click();
  if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea')||$('dialog'))return;
  const o=$$('[data-o]:not(:disabled)')[+e.key-1];if(o)o.click();else if(e.key==='1')$('#no')?.click();else if(e.key==='2')$('#yes')?.click();else if(e.key===' '&&!e.target.matches('button,a')){e.preventDefault();$('.learn:not(.open) [data-sheet],#flip:not([inert])')?.click()}
});
function resume(){step()}
function route(){
  const [,v='home',a]=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[],k={days:'book',set:'day',search:'note',wrong:'note'}[v]||(V[v]?v:'home');
  if(v==='search')tab.note='find';else if(v==='wrong')tab.note='bad';
  const top=NAV.some(n=>n[0]===k);document.body.className=(top?'tabbed ':'')+'v-'+k;
  $('#nav').innerHTML=NAV.map(([h,l,i])=>`<a href="#${h}" ${h===k?'aria-current="page"':''}>${ICON[i]}<span>${l}</span></a>`).join('');
  $('dialog')?.close();hush();V[k](a&&decodeURIComponent(a));scrollTo(0,0);
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.defaultPrevented&&a.hash===(location.hash||'#home')){e.preventDefault();if(ses)leave();route()}});
/* 설정에 다녀와도 공부하던 자리는 남는다 */
addEventListener('hashchange',e=>{moved=true;const o=new URL(e.oldURL).hash||'#home';if(!/^#(word|settings|help)/.test(o))from=o;if(!W.length)return;if(ses&&!/^#(settings|help)$/.test(location.hash)){if((location.hash||'#home')===(ses.at||ses.back)&&/v-(settings|help)/.test(document.body.className))return resume();leave()}route()});

(async()=>{
  try{
    const ix=await(await fetch('data/index.json')).json(),rt=fetch('data/roots.json').then(r=>{if(!r.ok)throw 0;return r.json()});rt.catch(()=>{});let n=0;
    const parts=await Promise.all(ix.files.map(async f=>{const r=await fetch('data/'+f);if(!r.ok)throw 0;const j=await r.json();n+=j.length;$('#load').textContent=`단어를 불러오고 있어요. ${pct(n,ix.total)}%`;return j}));
    W=parts.flat();byW=new Map(W.map(x=>[x.w,x]));
    KIN=(await rt).map(([id,nm,k,f,L])=>({id,nm,k,f,L:L.map(w=>byW.get(w))}));KIN.forEach(r=>r.L.forEach(x=>kin.set(x.w,[...kin.get(x.w)||[],r])));
  }catch{$('#load').textContent='단어를 불러오지 못했어요. 새로 고침해 주세요.';return}
  S=store.get('state')||{};hide=!!store.get('hide');meta={...meta,...store.get('meta')};
  const p=store.get('go');if(/^#(settings|help)$/.test(location.hash))history.replaceState(null,'',' ');
  route();if(p?.q&&p.i<p.q.length){ses=p;step()}
})();
}
