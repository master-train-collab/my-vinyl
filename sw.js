const V='vinyl-v1';
const FILES=['./','index.html','app.js','config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    if(u.pathname.endsWith('/config.js')){
      try{const r=await fetch(e.request.url,{cache:'no-store',signal:AbortSignal.timeout(2500)}); if(r.ok){await c.put('config.js',r.clone()); return r}}catch(_){}
      return c.match('config.js');
    }
    return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match('index.html'))||fetch(e.request);
  })());
});
