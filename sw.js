// Perinatales v5: abre al instante desde la copia guardada y busca la versión nueva en segundo plano.
const C='perinatales-v5';
const PAG='./index.html';
const FILES=['./',PAG,'./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
const HACE_FALTA=['./',PAG]; // si falta un ícono la app igual se instala
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>
  fetch(new Request(f,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return c.put(f,r);}).catch(err=>{if(HACE_FALTA.includes(f))throw err;})
))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const url=new URL(r.url); if(url.origin!==location.origin)return;
  const isPage=r.mode==='navigate'||/\/(index\.html)?$/.test(url.pathname);
  const key=isPage?PAG:r;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res;}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit;}           // copia guardada al instante; se actualiza para la próxima vez
    return (await net)||new Response('Sin conexión',{status:503});
  }));
});
