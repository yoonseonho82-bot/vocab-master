/* 모든 파일을 기기에 저장해 두고 거기서 연다. 새 버전은 바뀐 파일만 받는다. */
const FILES={"app.js": "9298552989cb", "art.js": "2d7f75211ce6", "index.html": "94d43c4862d2", "manifest.webmanifest": "cab7d9881af4", "pwa.js": "77795cedd7ff", "style.css": "a697b6cb5126", "data/L1-1.json": "ea9d864ee6fe", "data/L1-2.json": "50d1ee61d826", "data/L1-3.json": "59668657fa06", "data/L2-1.json": "105aa12103dc", "data/L2-2.json": "0d9e0fc1058f", "data/L2-3.json": "157a3578c836", "data/L3-1.json": "50820b7ff1de", "data/L3-2.json": "8a6e6636ccb7", "data/L3-3.json": "fa79f50c2860", "data/L4-1.json": "5d55e74f296a", "data/L4-2.json": "05d0a9d1ff2e", "data/L4-3.json": "5f3478349b5d", "data/L5-1.json": "c3c1c60dbc8b", "data/L5-2.json": "733d569c8638", "data/L5-3.json": "9f9cee4a97b2", "data/L6-1.json": "b929dd4ecc57", "data/L6-2.json": "c0667085c867", "data/L7-1.json": "2fa381d803c6", "data/L7-2.json": "33a3c32cb52c", "data/L7-3.json": "488d543f098a", "data/L7-4.json": "55b98632e259", "data/L8-1.json": "51579249001a", "data/L8-2.json": "0e7c92505375", "data/L8-3.json": "b4b5b5e0db41", "data/L8-4.json": "b02b4d4d2d58", "data/L9-1.json": "910f834dcc32", "data/L9-2.json": "f708d91a7f20", "data/index.json": "8adddcc6331d", "data/roots.json": "fc07a3f602fa", "fonts/pretendard.woff2": "a872cc9b0ffc", "icons/192.png": "c4307450cb06", "icons/512.png": "7f72093e5110", "icons/apple.png": "74d4d856f7b3", "icons/maskable.png": "3ac6182de583", "icons/r-act.png": "19a61ff9802e", "icons/r-duc.png": "b1f5a60a112d", "icons/r-fact.png": "0966cbe71588", "icons/r-fin.png": "cc1ec94c3915", "icons/r-form.png": "9c4675229c74", "icons/r-graph.png": "e8c7a8a81d7f", "icons/r-loc.png": "e20f81521ea3", "icons/r-log.png": "d083934e1ae2", "icons/r-mot.png": "45eb5e01e046", "icons/r-port.png": "dc2c8f3577fd", "icons/r-press.png": "494bd89f5146", "icons/r-sign.png": "7a081a13e569", "icons/r-sist.png": "4336cec307ce", "icons/r-spect.png": "16df148caba3", "icons/r-struct.png": "950ac50b4ac2", "icons/r-uni.png": "8dc3d6ae5dfc", "icons/r-ven.png": "ce3678c7dad0", "icons/r-vers.png": "c8a14db863e4", "icons/r-vis.png": "a7447379a534"}, CACHE='vocab-master', base=new URL('./',self.location).href;
const key=p=>base+p+'?v='+FILES[p];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.all(Object.keys(FILES).map(async p=>{const k=key(p);if(await c.match(k))return;
    const r=await fetch(k,{cache:'reload'});if(!r.ok)throw new Error(p);await c.put(k,r)}));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE),keep=new Set(Object.keys(FILES).map(key));
  for(const q of await c.keys())if(!keep.has(q.url))await c.delete(q);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);u.search='';u.hash='';if(!u.href.startsWith(base))return;
  let p=u.href.slice(base.length);if(e.request.mode==='navigate'&&p==='')p='index.html';if(!(p in FILES))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),r=await c.match(key(p));
    if(!r)return fetch(e.request);
    return r.redirected?new Response(r.body,{headers:r.headers}):r})());
});
