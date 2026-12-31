{
/* 설치 안내, 오프라인 저장, 새 버전 알림 */
const bar=(text,label,act,close)=>{
  document.querySelector('.appbar')?.remove();const d=document.createElement('div');d.className='appbar';d.setAttribute('role','status');
  const p=document.createElement('p');p.textContent=text;d.append(p);
  if(label){const b=document.createElement('button');b.className='main';b.textContent=label;b.onclick=()=>act(d);d.append(b)}
  if(close){const c=document.createElement('button');c.textContent='닫기';c.onclick=()=>{d.remove();close()};d.append(c)}
  document.querySelector('header').after(d);
};
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const hide=()=>ls('vm.noinstall','1');
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(app)navigator.storage?.persist?.().catch(()=>{});

let updating=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(app||updating||ls('vm.noinstall'))return;
  bar('앱으로 설치하면 인터넷 없이도 공부할 수 있습니다.','앱 설치',async d=>{d.remove();e.prompt();if((await e.userChoice).outcome!=='accepted')hide()},hide)});
addEventListener('appinstalled',()=>document.querySelector('.appbar')?.remove());
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!app&&!ls('vm.noinstall'))bar('공유 버튼을 누르고 ‘홈 화면에 추가’를 고르면 앱으로 설치됩니다. 학습은 설치한 앱에서 시작하세요.',null,null,hide);

if('serviceWorker'in navigator){
  let asked=false;
  const offer=w=>{updating=true;bar('새 버전이 있습니다. 학습 기록은 그대로 남습니다.','업데이트',()=>{asked=true;w.postMessage('update')})};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
  addEventListener('load',async()=>{
    try{
      const r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
      if(r.waiting&&navigator.serviceWorker.controller)offer(r.waiting);
      r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
    }catch{}
  });
}
}
