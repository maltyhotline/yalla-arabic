const C='yalla-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function netFirst(req){
  const net=fetch(req).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(req,cp))}return n});
  const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),3000));
  return Promise.race([net,timeout]).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html')))}
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(e.request.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/sw.js')){e.respondWith(netFirst(e.request));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})))});
