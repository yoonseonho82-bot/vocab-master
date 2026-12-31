/* 모든 파일을 기기에 저장해 두고 거기서 연다. 새 버전은 바뀐 파일만 받는다. */
const FILES={"app.js": "824cf2c7188e", "data/L1-1.json": "ea9d864ee6fe", "data/L1-2.json": "50d1ee61d826", "data/L1-3.json": "59668657fa06", "data/L2-1.json": "105aa12103dc", "data/L2-2.json": "0d9e0fc1058f", "data/L2-3.json": "157a3578c836", "data/L3-1.json": "50820b7ff1de", "data/L3-2.json": "8a6e6636ccb7", "data/L3-3.json": "fa79f50c2860", "data/L4-1.json": "5d55e74f296a", "data/L4-2.json": "05d0a9d1ff2e", "data/L4-3.json": "5f3478349b5d", "data/L5-1.json": "c3c1c60dbc8b", "data/L5-2.json": "733d569c8638", "data/L5-3.json": "9f9cee4a97b2", "data/L6-1.json": "b929dd4ecc57", "data/L6-2.json": "c0667085c867", "data/L7-1.json": "2fa381d803c6", "data/L7-2.json": "33a3c32cb52c", "data/L7-3.json": "488d543f098a", "data/L7-4.json": "55b98632e259", "data/L8-1.json": "51579249001a", "data/L8-2.json": "0e7c92505375", "data/L8-3.json": "b4b5b5e0db41", "data/L8-4.json": "b02b4d4d2d58", "data/L9-1.json": "910f834dcc32", "data/L9-2.json": "f708d91a7f20", "data/index.json": "8adddcc6331d", "fonts/literata-500.woff2": "56f6198acfe7", "fonts/literata-700.woff2": "a410f791e657", "fonts/plex-korean-400.woff2": "218e06690776", "fonts/plex-korean-600.woff2": "035700256e29", "fonts/plex-latin-400.woff2": "e6923f53355c", "fonts/plex-latin-600.woff2": "99a2fe33327f", "fonts.css": "682ec91db651", "icons/192.png": "df7189a0495c", "icons/512.png": "b6ef705df256", "icons/apple.png": "c122e459e7b9", "icons/maskable.png": "9e574577b61a", "index.html": "c37a0fd2506a", "manifest.webmanifest": "8483f84f3cc8", "pwa.js": "354c95bde57c", "style.css": "5cd1231c24b6"}, CACHE='vocab-master', base=new URL('./',self.location).href;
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
