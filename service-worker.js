const CACHE='portal-estudos-web-v40';
const FILES=[
  './curriculo-direito.html','./assets/grade-ui.css?v=12','./assets/grade-direito.js?v=12','./assets/portico.svg?v=11',
  './assets/pratica.js?v=9','./assets/pratica.css?v=9',
  './leitor.html','./assets/planos.js?v=7','./assets/leitor.js?v=9','./assets/leitor.css?v=9','./assets/guias.js?v=6','./assets/portal-ui.js?v=12','./assets/portal-ui.css?v=9','./assets/colinas.webp','./assets/trilhas-dados.js?v=3','./assets/trilhas.js?v=12','./assets/trilhas.css?v=9','./assets/web-backend.js?v=5',
  './','./index.html','./atlas-das-ideias.html','./atlas-economia-politica.html','./atlas-literatura.html','./atlas-tipografia.html','./atlas-economia-tipografia.html','./atlas-ptge.html','./atlas-filosofia.html','./atlas-ciencia-politica.html','./site.webmanifest','./site-manifest.json','./MANUAL-DE-USO.html',
  './assets/atlas-leituras.css?v=escolas1','./assets/atlas-leituras.js?v=escolas1','./assets/leituras-filosofia.js?v=escolas1','./assets/leituras-ciencia-politica.js?v=escolas1',
  './assets/search-index.js','./assets/jszip.min.js','./assets/web-backend.js','./assets/guide-enhancements.js','./assets/guide-enhancements.css',
  './guias/politica-teoria-estado.html','./guias/criminologia.html','./guias/ciencias-sociais.html','./guias/historia-direito.html','./guias/economia-politica.html','./guias/introducao-ciencia-direito.html'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(async cache=>{
    const files=FILES.map(x=>new URL(x,self.registration.scope).href);
    await Promise.all(files.map(async href=>{
      try{await cache.add(new Request(href,{cache:'reload'}))}catch(err){
        if(href.endsWith('/index.html')||href.endsWith('/leitor.html'))throw err;
      }
    }));
    return self.skipWaiting();
  }));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('portal-estudos-web-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// Compatibilidade com os endereços usados nas páginas estáticas do portal.
const ALIASES=new Map([
  ['./assets/trilhas.js?v=11','./assets/trilhas.js?v=12'],
  ['./assets/portal-ui.js?v=9','./assets/portal-ui.js?v=12'],
  ['./assets/trilhas.js?v=9','./assets/trilhas.js?v=12'],
  ['./assets/portal-ui.js?v=5','./assets/portal-ui.js?v=12'],
  ['./assets/portal-ui.css?v=4','./assets/portal-ui.css?v=9'],
  ['./assets/trilhas.js?v=1','./assets/trilhas.js?v=12'],
  ['./assets/trilhas.js?v=4','./assets/trilhas.js?v=12'],
  ['./assets/trilhas.js?v=6','./assets/trilhas.js?v=12'],
  ['./assets/trilhas-dados.js?v=1','./assets/trilhas-dados.js?v=3']
].map(row=>row.map(path=>new URL(path,self.registration.scope).href)));
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
  const latest=ALIASES.get(url.href);
  if(latest){
    event.respondWith(caches.match(latest).then(c=>c||fetch(latest)));return;
  }
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(x=>x||caches.match(new URL('./index.html',self.registration.scope).href))));
    return;
  }
  event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));}return r})));
});