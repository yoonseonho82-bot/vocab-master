/* 하늘 그림: 외운 단어 수(m)에 따라 배경이 바뀐다 */
const SPOTS=[[5,'기린 키'],[30,'아파트 10층'],[93,'자유의 여신상'],[249,'63빌딩'],[330,'에펠탑'],[555,'롯데월드타워'],[836,'북한산'],[1708,'설악산'],[1947,'한라산'],[2744,'백두산'],[3776,'후지산'],[4478,'마터호른'],[5895,'킬리만자로'],[6961,'아콩카과'],[8849,'에베레스트'],[10000,'여객기가 나는 높이'],[12000,'하늘 꼭대기']];
const nextSpot=h=>SPOTS.find(s=>s[0]>h), lastSpot=h=>SPOTS.filter(s=>s[0]<=h).pop();
/* 높이마다 [하늘 위, 하늘 아래] 낮 / 밤 */
const SKY=[[0,'#5cc4ee','#fff0b8','#12214a','#3d5a8f'],[900,'#2f9fe8','#c9f0ff','#0f1c45','#34548f'],[3000,'#1c7fdb','#ffe3c2','#0d183d','#4a4f93'],[6000,'#1d58bd','#ffb489','#0a1233','#6b4585'],[9000,'#1a2f7d','#ff8d86','#070c26','#7a3d78'],[12000,'#0a0f35','#5a50c8','#04071a','#38307a']];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), blend=(a,b,t)=>{const x=hex(a),y=hex(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t))})`};
function skyAt(h,night){
  let i=SKY.findIndex(s=>s[0]>h);if(i<0)i=SKY.length-1;const a=SKY[i-1],b=SKY[i],t=Math.min(1,(h-a[0])/(b[0]-a[0])),o=night?3:1;
  return[blend(a[o],b[o],t),blend(a[o+1],b[o+1],t)];
}
const cloud=(x,y,s,o=1,c='')=>`<g class="cl ${c}" opacity="${o}"><path transform="translate(${x} ${y}) scale(${s})" d="M8 40a17 17 0 0 1 4-33 26 26 0 0 1 48-3 20 20 0 0 1 32 11 13 13 0 0 1 0 25z" fill="var(--cloud)"/></g>`;
const penguin=(x,y,s=1,mood='')=>`<g transform="translate(${x} ${y}) scale(${s})">
<path class="wing" d="M-23 4c-12-4-19-15-20-23 9 1 17 5 22 11z" fill="#1d2f57"/><path d="M23 4c12-4 17-11 19-20-9 0-16 3-21 9z" fill="#16254a"/>
<path d="M-26 34v-32c0-19 11-32 26-32s26 13 26 32v32z" fill="#24396b"/><path d="M8-29c11 4 18 15 18 31v32H12z" fill="#1d2f57"/>
<path d="M-18 34V6c0-9-1-22 9-22 5 0 7 3 9 5 2-2 4-5 9-5 10 0 9 13 9 22v28z" fill="#fff"/>
${mood==='sad'?'<path d="M-13-5q4-4 8 0M5-5q4-4 8 0" fill="none" stroke="#1b2a4a" stroke-width="2.6" stroke-linecap="round"/>':mood==='joy'?'<path d="M-13-3q4-6 8 0M5-3q4-6 8 0" fill="none" stroke="#1b2a4a" stroke-width="2.8" stroke-linecap="round"/>':'<circle cx="-8.500" cy="-5" r="3.300" fill="#1b2a4a"/><circle cx="8.500" cy="-5" r="3.300" fill="#1b2a4a"/><circle cx="-7.400" cy="-6.200" r="1.100" fill="#fff"/><circle cx="9.600" cy="-6.200" r="1.100" fill="#fff"/>'}
<path d="M-6 0h12l-6 7z" fill="#ff9d2e"/><circle cx="-14" cy="3" r="3" fill="#ffb3a7"/><circle cx="14" cy="3" r="3" fill="#ffb3a7"/>
<path d="M-24 14q24 10 48 0v7q-24 10-48 0z" fill="#ff5a3c"/><path d="M12 20l9-2 3 14-9 1z" fill="#d9432a"/></g>`;
/* 열기구. bags = 헷갈린 단어 수 */
const balloon=(bags=0,mood='',fire=.5)=>`<g class="bal"><defs><clipPath id="env"><path id="envp" d="M0-196c62 0 104 43 104 99 0 52-52 82-74 118h-60c-22-36-74-66-74-118 0-56 42-99 104-99z"/></clipPath></defs>
<g clip-path="url(#env)"><path d="M-110-200h220V30h-220z" fill="#ff5a3c"/><path d="M0-198c-60 20-66 150-26 224h-34C-120-50-120-170 0-198zM0-198c60 20 66 150 26 224h34C120-50 120-170 0-198z" fill="#ffd23f"/><path d="M0-198c-22 30-24 150-9 224H9C24-24 22-168 0-198z" fill="#fff6dc"/><path d="M-110-98q110 44 220 0v26q-110 44-220 0z" fill="#fff" opacity=".28"/><path d="M34-200c60 60 40 160-20 226h100v-226z" fill="#7a1f3d" opacity=".16"/><path d="M-70-150q-26 26-20 62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/></g>
<path d="M-30 21h60l-4 9h-52z" fill="#b8331d"/><path class="fire" style="--f:${.5+fire*.9}" d="M0 56c-9-6-9-14 0-26 9 12 9 20 0 26z" fill="#ffd23f"/>
<path d="M-25 30l-7 62M25 30l7 62" stroke="#6b4423" stroke-width="2.500"/>${penguin(0,82,.82,mood)}
<path d="M-38 92h76l-6 40q-1 6-7 6h-50q-6 0-7-6z" fill="#c98544"/><path d="M12 92h26l-6 40q-1 6-7 6H8z" fill="#a4662f"/><path d="M-36 104h72M-34 117h68" stroke="#8a5426" stroke-width="2" opacity=".6"/><rect x="-42" y="87" width="84" height="9" rx="4.500" fill="#8a5426"/>
${[...Array(Math.min(5,bags))].map((_,i)=>{const x=[-30,30,-10,12,0][i],y=[132,132,138,138,138][i],l=[10,14,16,12,30][i];return`<path d="M${x} ${y}v${l}" stroke="#6b4423" stroke-width="2"/><path d="M${x-4} ${y+l}h8c8 6 7 20 0 21h-8c-7-1-8-15 0-21z" fill="#8c7a66"/><path d="M${x+1} ${y+l}h3c8 6 7 20 0 21h-4c4-6 4-15 1-21z" fill="#6e5e4d"/>`}).join('')}</g>`;
const peak=(x,y,w,c,d,s)=>`<path d="M${x-w} 620L${x} ${y}L${x+w} 620z" fill="${c}"/><path d="M${x} ${y}l${w} ${620-y}h-${w*.8}l${w*.1}-${(620-y)*.55}z" fill="${d}"/>${s?`<path d="M${x} ${y}l${w*.2} ${(620-y)*.2}-${w*.09}-8-${w*.11} 14-${w*.1}-13-${w*.1} 7z" fill="#fff"/>`:''}`;
function land(h){
  const f=Math.min(1,h/900)*70;  /* 땅은 올라갈수록 내려간다 */
  if(h<900)return`<g transform="translate(0 ${f})"><path d="M0 520q90-70 190-20t210-30v300H0z" fill="var(--hill1)"/><path d="M0 560q120-60 220-10t180-20v300H0z" fill="var(--hill2)"/>
  ${[[52,512],[78,520],[330,508],[356,516],[300,520]].map(([x,y])=>`<path d="M${x-2} ${y}h4v16h-4z" fill="#6b4423"/><circle cx="${x}" cy="${y-8}" r="14" fill="var(--tree)"/><path d="M${x} ${y-22}a14 14 0 0 1 0 28 22 22 0 0 0 0-28z" fill="#0b3b2e" opacity=".25"/>`).join('')}
  ${[[118,524,'#ff7a5c'],[262,528,'#ffd23f']].map(([x,y,c])=>`<path d="M${x} ${y}h30v22h-30z" fill="#fff"/><path d="M${x+20} ${y}h10v22h-10z" fill="#cfd9ea"/><path d="M${x-5} ${y}l20-17 20 17z" fill="${c}"/><path d="M${x+6} ${y+8}h7v7h-7z" fill="var(--win)"/>`).join('')}</g>`;
  if(h<5200){const g=(h-900)/4300*150;return`<g transform="translate(0 ${g})">${peak(330,390,190,'var(--mt1)','var(--mt1d)',h>1800)}${peak(60,410,200,'var(--mt1)','var(--mt1d)',h>1800)}${peak(200,470,210,'var(--mt2)','var(--mt2d)',h>3500)}</g>${cloud(-20,520,1.900,.95)}${cloud(230,540,2.100,.95)}${cloud(90,560,1.900,1)}`}
  const g=(h-5200)/6800*70,s=`<g transform="translate(0 ${g})">${h<9000?peak(310,455,90,'var(--mt1)','var(--mt1d)',1):''}${[[-60,500,2.600],[120,512,2.800],[290,498,2.500],[-20,545,3],[190,550,3.200]].map(([x,y,k])=>cloud(x,y,k,.96)).join('')}</g>`;
  return s;
}
function scene(h,{bags=0,mood='',fire=.5,night=false}={}){
  const [a,b]=skyAt(h,night), stars=night?1:Math.max(0,(h-7000)/4000);
  const R=[...Array(26)].map((_,i)=>[(i*97)%400,(i*53)%330,1+(i%3)*.6]);
  return`<svg viewBox="0 0 400 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="620" fill="url(#sk)"/>
  ${stars>0?`<g fill="#fff" opacity="${Math.min(1,stars)}">${R.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`:''}
  ${night?'<path d="M78 268a26 26 0 1 0 22 38 22 22 0 0 1-22-38z" fill="#fff3c4"/>':`<circle cx="74" cy="${300+h/110}" r="38" fill="#fff" opacity=".22"/><circle cx="74" cy="${300+h/110}" r="25" fill="#fff4c9"/>`}
  ${h<9500?cloud(-30,345,.9,.9,'c1')+cloud(250,170,.8,.8,'c2')+cloud(305,370,1.050,.9,'c1'):''}${land(h)}
  <g transform="translate(222 372) scale(.72)">${balloon(bags,mood,fire)}</g></svg>`;
}
