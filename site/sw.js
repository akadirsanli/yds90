// İnternetsiz çalışma: sayfa önce ağdan (yeni sürüm), olmazsa saklanan kopyadan; yazı tipleri ve simgeler saklanan kopyadan.
const C='yds90-%%SURUM%%',F=['./','manifest.webmanifest','icon-192.png','icon-180.png','fonts/fonts.css','fonts/archivo-latin-wght-normal.woff2','fonts/archivo-latin-ext-wght-normal.woff2','fonts/source-serif-4-latin-opsz-normal.woff2','fonts/source-serif-4-latin-ext-opsz-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('yds90-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate')return e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('./');
    const net=fetch(r).then(x=>{if(x.ok)c.put('./',x.clone());return x});
    if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(z=>setTimeout(()=>z(old),4000))])})());
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)))});
