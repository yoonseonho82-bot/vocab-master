{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LV=['','중학 기본','중학 심화','고등 기본','수능 필수','수능 고난도','토익·공무원','토플·텝스·편입','GRE·최상급','초등 기초'], POS={n:'명사',v:'동사',adj:'형용사',adv:'부사',prep:'전치사',conj:'접속사',pron:'대명사',det:'한정사',int:'감탄사'};
const ORD=[9,1,2,3,4,5,6,7,8]; /* 초등 기초가 맨 앞 */
const PER=50, GAP=[0,1,2,4,7,15,30,60,120];
let W=[], byW=new Map(), S={}, meta={goal:50,log:{}}, ses=null, lastQ='';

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
const fresh=()=>{const i=Math.max(0,W.findIndex(x=>x.lv===(meta.lv||ORD[0])));return W.slice(i).filter(x=>!S[x.w])};
function streak(){let t=dayNo(),n=0;if(!meta.log[t])t--;while(meta.log[t]){n++;t--}return n}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(a,b)=>b?Math.round(a/b*100):0, num=n=>n.toLocaleString();

const voices=()=>window.speechSynthesis?.getVoices().filter(v=>/^en/i.test(v.lang))||[];
function say(t){const y=window.speechSynthesis;if(!y)return;const v=voices();y.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v.find(x=>/en.US/.test(x.lang))||v[0]||null;u.lang=u.voice?.lang||'en-US';u.rate=.9;y.speak(u)}
voices();
const spk=(t,l='듣기')=>`<button class="link" type="button" data-say="${esc(t)}" aria-label="${esc(t)} 듣기">${l}</button>`;
const mark=([e,,a,b])=>esc(e.slice(0,a))+'<b>'+esc(e.slice(a,b))+'</b>'+esc(e.slice(b));
const gap=([e,,a,b])=>esc(e.slice(0,a))+'<span class="gap" aria-label="빈칸">&nbsp;</span>'+esc(e.slice(b));
const big=x=>`<p class="big ${x.w.length>9?'long':''}" lang="en">${esc(x.w)}</p>`, ipa=x=>`<p class="ipa">/${esc(x.i)}/ ${spk(x.w)}</p>`;
const ex=e=>`<div class="ex"><p class="en" lang="en">${mark(e)} ${spk(e[0])}</p><p class="sub">${esc(e[1])}</p></div>`;
const mean=x=>`<p class="mean">${esc(x.k)}</p><p class="tip">${esc(x.m||x.t)}</p>`;
const rest=(x,link)=>`${x.x.slice(1).map(ex).join('')}<dl>${x.m?`<dt>알아 두기</dt><dd>${esc(x.t)}</dd>`:''}<dt>함께 쓰는 말</dt><dd>${x.c.map(c=>`<span class="en">${esc(c[0])}</span> <span class="sub">${esc(c[1])}</span>`).join('<br>')}</dd>${x.s.length?`<dt>비슷한 말</dt><dd class="en">${x.s.map(s=>link&&byW.has(s)?`<a href="#word-${esc(s)}">${esc(s)}</a>`:esc(s)).join(', ')}</dd>`:''}${x.f?`<dt>헷갈리기 쉬운 말</dt><dd>${esc(x.f)}</dd>`:''}</dl>`;
const more=x=>`<details><summary>더 보기</summary>${rest(x)}</details>`;
const item=x=>`<li><a href="#word-${esc(x.w)}"><span class="en" lang="en">${esc(x.w)}</span><span class="k">${esc(x.k)}</span></a></li>`;
const line=(a,b)=>`<div class="line" role="img" aria-label="${pct(a,b)}%"><i style="width:${pct(a,b)}%"></i></div>`;

/* 화면 */
const V={
home(){
  const F=fresh(), N=F.slice(0,many()), D=due(), d=Math.min(20,D.length), x=N[0]||D[0], lv=N[0]?.lv||meta.lv||ORD[0], L=W.filter(y=>y.lv===lv);
  main.innerHTML=`<section class="now">${x?`<p>${N[0]?'다음 새 단어':'다시 볼 단어'}</p>${big(x)}`:`<p>오늘</p><p class="big long">모두 외웠어요</p>`}</section>
  <section class="wrap"><p class="plan">${[d&&`복습 ${d}개`,N.length&&`새 단어 ${N.length}개`].filter(Boolean).join(', ')||'오늘은 볼 단어가 없어요.'}</p>${x?'<button class="main" data-go="today">시작하기</button>':''}
  <div class="level"><select id="from" aria-label="공부할 단계">${ORD.map(v=>`<option value="${v}" ${v===lv?'selected':''}>${LV[v]}</option>`).join('')}</select><span class="sub">${num(seen(L))} / ${num(L.length)}</span></div>${line(seen(L),L.length)}</section>`;
  $('#from').onchange=e=>{meta.lv=+e.target.value;meta.gt=Date.now();save();V.home()};
},
book(){
  const bad=wrongs().length,now=fresh()[0],cur=now?(W.indexOf(now)/PER|0)+1:0;
  main.innerHTML=`<div class="wrap"><h1>단어장</h1><input id="find" aria-label="단어나 뜻 찾기" placeholder="단어나 뜻 찾기" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><p id="cnt" class="sub" role="status"></p><ul class="list" id="res"></ul>
  <div id="all">${bad?`<a class="rowl" href="#wrong"><span>틀린 단어</span><span class="sub">${num(bad)}개</span></a>`:''}${ORD.map(v=>{const L=W.filter(x=>x.lv===v),D=[];for(let i=1;i<=sets();i++)if(setOf(i)[0].lv===v)D.push(i);
    return`<details class="lv" ${D.includes(cur)?'open':''}><summary><span>${LV[v]}</span><span class="sub">${num(seen(L))} / ${num(L.length)}</span></summary>${D.map((i,j)=>{const Q=setOf(i);return`<a class="rowl" href="#set-${i}"><span>${j*PER+1}–${j*PER+Q.length}</span><span class="en sub" lang="en">${esc(Q[0].w)}, ${esc(Q[1].w)}</span>${line(seen(Q),Q.length)}</a>`}).join('')}</details>`}).join('')}</div></div>`;
  const f=$('#find');f.value=lastQ;f.oninput=()=>{lastQ=f.value;const q=f.value.trim().toLowerCase();
    const R=!q?[]:/[가-힣]/.test(q)?W.filter(x=>x.k.includes(q)):W.filter(x=>x.w.includes(q)).sort((a,b)=>!a.w.startsWith(q)-!b.w.startsWith(q)||a.w.length-b.w.length);
    $('#all').hidden=!!q;$('#cnt').textContent=q?(R.length?`${num(R.length)}개${R.length>60?' 가운데 60개':''}`:'찾는 단어가 없어요. 철자를 확인해 보세요.'):'';$('#res').innerHTML=R.slice(0,60).map(item).join('')};f.oninput();
},
set(n){
  n=Math.max(1,Math.min(sets(),+n||1));const L=setOf(n),k=L.length-seen(L),j=(n*PER-PER)-W.findIndex(x=>x.lv===L[0].lv);
  main.innerHTML=`<div class="wrap"><p><a href="#book">단어장</a></p><h1>${LV[L[0].lv]} ${j+1}–${j+L.length}</h1><div class="two">${k?`<button class="main" data-go="cards" data-n="${n}">외우기</button><button data-go="quiz" data-n="${n}">퀴즈</button>`:`<button class="main" data-go="quiz" data-n="${n}">퀴즈</button>`}</div>
  <p class="tools"><button class="link" data-go="spell" data-n="${n}">철자 쓰기</button><button class="link" data-hide aria-pressed="false">뜻 가리기</button></p><ul class="list">${L.map(item).join('')}</ul></div>`;
},
wrong(){
  const L=wrongs();
  main.innerHTML=`<div class="wrap"><p><a href="#book">단어장</a></p><h1>틀린 단어</h1>${L.length?`<p class="sub">두 번 맞히면 여기서 빠져요.</p><button class="main" data-go="wrong">다시 풀기</button><p class="tools"><button class="link" data-hide aria-pressed="false">뜻 가리기</button></p><ul class="list">${L.slice(0,300).map(item).join('')}</ul>`:'<p>틀린 단어가 없어요.</p>'}</div>`;
},
word(w){
  const x=byW.get(w);if(!x)return V.book();const s=S[w];
  main.innerHTML=`<div class="wrap"><p><a href="#set-${(W.indexOf(x)/PER|0)+1}">목록으로</a></p>${big(x)}${ipa(x)}${mean(x)}${ex(x.x[0])}${rest(x,1)}<p class="sub">${s?(s.d<=dayNo()?'지금 복습할 때예요.':`${s.d-dayNo()}일 뒤에 다시 나와요.`):'아직 보지 않은 단어예요.'}</p></div>`;
},
stats(){
  const t=dayNo(), D=[...Array(14)].map((_,i)=>t-13+i), mx=Math.max(1,...D.map(d=>meta.log[d]?.n||0));
  main.innerHTML=`<div class="wrap"><h1>기록</h1><div class="nums"><div><b>${num(seen(W))}</b>본 단어</div><div><b>${num(W.filter(x=>S[x.w]?.b>=6).length)}</b>오래 외운 단어</div><div><b>${streak()}</b>이어서 공부한 날</div></div>
  <h2>최근 14일</h2><div class="week">${D.map(d=>{const n=meta.log[d]?.n||0;return`<div>${n||''}<i style="height:${n/mx*70}%"></i>${new Date(d*864e5).getUTCDate()}</div>`}).join('')}</div>
  <h2>하루 새 단어</h2><select id="nw" aria-label="하루 새 단어 수">${[5,10,20,30,50].map(n=>`<option value="${n}" ${n===many()?'selected':''}>${n}개</option>`).join('')}</select>
  <details><summary>다른 기기로 기록 옮기기</summary><p class="sub">복사한 기록을 다른 기기의 이 자리에 붙여 넣으세요. 원래 기록과 합쳐져요.</p><textarea id="rec" aria-label="기록 코드" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><div class="two"><button id="copy">복사하기</button><button id="paste">가져오기</button></div><p id="recmsg" role="status"></p></details></div>`;
  $('#nw').onchange=e=>{meta.nw=+e.target.value;save()};
  const R=$('#rec'),tell=t=>$('#recmsg').textContent=t;
  $('#copy').onclick=async()=>{const n=Object.keys(S).length;if(!n&&!Object.keys(meta.log).length)return tell('아직 옮길 기록이 없어요.');
    R.value=JSON.stringify({vm:1,S,meta});R.focus();R.select();let ok=false;try{await navigator.clipboard.writeText(R.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    tell(ok?`단어 ${num(n)}개의 기록을 복사했어요.`:'자동으로 복사하지 못했어요. 위 칸의 글자를 모두 골라 복사하세요.')};
  $('#paste').onclick=()=>{let n;try{n=mergeIn(JSON.parse(R.value))}catch{return tell('기록 코드가 아니에요. 복사한 내용을 처음부터 끝까지 붙여 넣으세요.')}
    V.stats();$('details').open=true;$('#recmsg').textContent=n?`단어 ${num(n)}개의 기록을 가져왔어요.`:'이미 모두 들어 있는 기록이에요.'};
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
function start(L,mode){if(!L.length)return;ses={back:location.hash||'#home',mode,i:0,n:L.length,ok:0,bad:[],q:L.map(x=>({w:x.w,m:mode==='quiz'?['ko','en','cloze'][Math.random()*3|0]:mode}))};step()}
const keep=()=>store.set('now',ses);
function leave(){const b=ses?.back||'#home';ses=null;keep();document.body.classList.remove('busy');return b}
/* 뜻이 겹치거나 비슷한 말인 단어는 보기에서 뺀다 */
const toks=x=>x.k.split(/[;,()]/).map(s=>s.trim().replace(/[~\s]/g,'')).filter(Boolean);
function options(x){
  const a=W.indexOf(x), T=toks(x), bad=y=>y===x||x.s.includes(y.w)||y.s.includes(x.w)||x.s.some(s=>y.s.includes(s))||toks(y).some(t=>T.some(u=>u===t||(u.length>1&&t.includes(u))||(t.length>1&&u.includes(t))));
  const P=W.slice(Math.max(0,a-150),a+150).filter(y=>!bad(y)), same=P.filter(y=>y.p[0]===x.p[0]);
  return mix([x,...mix(same.length>=3?same:P).slice(0,3)]);
}
const top=()=>`<div class="top"><button class="link" data-quit>그만하기</button><span class="sub">${ses.i+1} / ${ses.q.length}</span></div>${line(ses.i,ses.q.length)}`;
function step(){
  const s=ses;document.body.classList.add('busy');scrollTo(0,0);if(s.i>=s.q.length)return finish();
  const c=s.q[s.i],x=byW.get(c.w);if(!x){s.i++;return step()}
  c.m==='card'?card(s,c,x):quiz(s,c,x);
}
function card(s,c,x){
  main.innerHTML=`<div class="study">${top()}<div class="body" id="body">${c.open?`${big(x)}${ipa(x)}${mean(x)}${ex(x.x[0])}${more(x)}`:`<div class="mid">${big(x)}${ipa(x)}</div>`}</div><div class="two">${c.open?'<button id="no">몰랐어요</button><button class="main" id="yes">알았어요</button>':'<button class="main wide" id="show">뜻 보기</button>'}</div></div>`;keep();
  if(!c.open){$('#show').onclick=()=>{c.open=1;card(s,c,x)};return}
  const go=ok=>{if(!c.again)S[x.w]?grade(x.w,ok):meet(x.w,ok);if(ok){if(!c.again)s.ok++}else{if(!s.bad.includes(x.w))s.bad.push(x.w);if((c.again||0)<2)s.q.push({w:x.w,m:'card',again:(c.again||0)+1})}s.i++;step()};
  $('#no').onclick=()=>go(false);$('#yes').onclick=()=>go(true);
}
function quiz(s,c,x){
  const E=c.m!=='ko',P=c.m==='spell';if(!c.o&&!P)c.o=options(x).map(y=>y.w);const e=x.x[c.e??=Math.random()*x.x.length|0];
  main.innerHTML=`<div class="study">${top()}<div class="ask">${{ko:()=>big(x),en:()=>`<p class="mean">${esc(x.k)}</p>`,cloze:()=>`<p class="sent" lang="en">${gap(e)}</p><p class="sub">${esc(e[1])}</p>`,spell:()=>`<p class="mean">${esc(x.k)}</p><p class="sub">${esc(x.w[0])}로 시작하는 ${x.w.length}글자</p>`}[c.m]()}</div>
  ${P?'<form id="sp"><input id="ans" class="en" aria-label="철자 쓰기" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="main">확인</button></form>':`<div class="opts">${c.o.map(w=>`<button data-o="${esc(w)}" ${E?'class="en" lang="en"':''}>${esc(E?w:byW.get(w)?.k||'')}</button>`).join('')}</div>`}<div id="fb" role="status"></div></div>`;
  const done=(a,isNew)=>{
    const ok=a===x.w;if(isNew){c.a=a;grade(x.w,ok);ok?s.ok++:s.bad.push(x.w);keep()}
    $$('[data-o]').forEach(b=>{b.disabled=true;if(b.dataset.o===x.w)b.classList.add('yes');else if(b.dataset.o===a)b.classList.add('no')});$$('#sp *').forEach(b=>b.disabled=true);if(P)$('#ans').value=a,$('#sp button').hidden=true;
    $('#fb').innerHTML=`<p class="${ok?'good':'bad'}">${ok?'맞았어요':'틀렸어요'}</p><p><b class="en">${esc(x.w)}</b> ${esc(x.k)}</p>${ok?'':`<p class="tip">${esc(x.m||x.t)}</p>`}<button class="main" id="next">다음</button>`;
    $('#next').onclick=()=>{s.i++;step()};$('#next').focus({preventScroll:true});scrollTo(0,document.documentElement.scrollHeight);
  };
  $$('[data-o]').forEach(b=>b.onclick=()=>done(b.dataset.o,true));
  if(P){$('#sp').onsubmit=ev=>{ev.preventDefault();const v=$('#ans').value.trim().toLowerCase();if(v)done(v,true)};$('#ans').focus()}
  keep();if(c.a!=null)done(c.a,false);
}
function finish(){
  const s=ses,b=[...new Set(s.bad)].map(w=>byW.get(w)).filter(Boolean),C=s.mode==='card',all=[...new Set(s.q.map(c=>c.w))].map(w=>byW.get(w)).filter(Boolean),back=leave();
  main.innerHTML=`<div class="wrap end"><h1>${C?`${s.n}개를 봤어요`:`${s.n}문제 중 ${s.ok}개 맞았어요`}</h1><p class="sub">${b.length?`${C?'몰랐던':'틀린'} 단어 ${b.length}개는 내일 다시 나와요.`:C?'모두 아는 단어였어요.':'모두 맞았어요.'}</p>
  ${C||b.length?`<button class="main" id="more">${C?'퀴즈로 확인하기':'틀린 단어 다시 풀기'}</button>`:''}<a class="btn" href="#home">끝내기</a>${b.length?`<ul class="list">${b.map(item).join('')}</ul>`:''}</div>`;
  if($('#more'))$('#more').onclick=()=>{start(mix(C?all:b).slice(0,20),s.mode==='spell'?'spell':'quiz');ses.back=back};
}

main.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset,L=()=>setOf(+d.n);
  if(d.say)say(d.say);
  else if('hide'in d){const on=$('.list').classList.toggle('hide');t.setAttribute('aria-pressed',on);t.textContent=on?'뜻 보이기':'뜻 가리기'}
  else if('quit'in d){const b=leave();if(location.hash===b||(!location.hash&&b==='#home'))route();else location.hash=b}
  else if(d.go==='today')start([...mix(due()).slice(0,20),...fresh().slice(0,many())],'card');
  else if(d.go==='cards')start(L().filter(x=>!S[x.w]).slice(0,many()),'card');
  else if(d.go==='quiz')start(mix(L()).slice(0,20),'quiz');
  else if(d.go==='spell')start(mix(L()).slice(0,20),'spell');
  else if(d.go==='wrong')start(mix(wrongs()).slice(0,20),'quiz');
});
addEventListener('keydown',e=>{
  if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
  const o=$$('[data-o]:not(:disabled)')[+e.key-1];if(o)o.click();else if(e.key==='1')$('#no')?.click();else if(e.key==='2')$('#yes')?.click();else if(e.key===' '&&!e.target.matches('button,a,summary')){e.preventDefault();$('#show')?.click()}
});
function route(){
  const [,v='home',a]=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[],k={days:'book',search:'book',day:'set'}[v]||(V[v]?v:'home'),t={set:'book',wrong:'book',word:'book'}[k]||k;
  document.body.classList.remove('busy');$$('#nav a').forEach(n=>n.hash.slice(1)===t?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
  scrollTo(0,0);V[k](a);
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===(location.hash||'#home')){e.preventDefault();if(ses)leave();route()}});
addEventListener('hashchange',()=>{if(ses)leave();if(W.length)route()});

(async()=>{
  try{
    const ix=await(await fetch('data/index.json')).json();let n=0;
    const parts=await Promise.all(ix.files.map(async f=>{const r=await fetch('data/'+f);if(!r.ok)throw 0;const j=await r.json();n+=j.length;$('#load').textContent=`단어를 불러오고 있어요. ${pct(n,ix.total)}%`;return j}));
    W=parts.flat();byW=new Map(W.map(x=>[x.w,x]));
  }catch{$('#load').textContent='단어를 불러오지 못했어요. 새로 고침해 주세요.';return}
  S=store.get('state')||{};meta={...meta,...store.get('meta')};
  const p=store.get('now');route();if(p?.q&&p.i<p.q.length){ses=p;step()}
})();
}
