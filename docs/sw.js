// Gerado com uma lista fechada de recursos públicos do próprio aplicativo.
// Não guardar respostas de autenticação, permissões nem conteúdo do usuário.
const prefix="acordes-static-";
const cacheName=prefix+"0c59811dfe7f29e6";
const root=new URL("./",self.registration.scope);
const resources=new Set(["assets/instruments.js","src/sequence.js","src/rhythm.js","src/playback.js","src/timeline.js","assets/icon.svg","assets/outfit.woff2","assets/onest.woff2","assets/figtree.woff2","assets/ebony.webp","assets/OFL.txt","src/engine.js","src/sound.js","src/app.js","src/studio.js","src/bootstrap.js","src/studio.css","src/style.css","manifest.webmanifest","mobile.css","mobile.js","src/practice.js","assets/love-180.png","assets/love-192.png","assets/love-512.png","assets/nylon.js","index.html"].map(name=>new URL(name,root).href));
const home=new URL("index.html",root).href;

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await Promise.all(Array.from(resources,async url=>{
      const response=await fetch(url===home?root.href:url,{cache:"no-store",credentials:"same-origin"});
      if(!response.ok || response.redirected)throw Error("Recurso indisponível");
      if(url===home){
        const markup=await response.clone().text();
        if(!markup.includes('id="board"') || !markup.includes('name="acordes-version"'))
          throw Error("Página de entrada inesperada");
      }else if((response.headers.get("content-type")||"").includes("text/html")){
        throw Error("Recurso inválido");
      }
      await cache.put(url,response);
    }));
    // Uma atualização assume o controle depois que as janelas anteriores fecharem.
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())
      if(name.startsWith(prefix) && name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  // Os ícones versionados usam os arquivos locais desta revisão.
  if(url.search==="?v=7d2a7552cb71" && url.pathname.startsWith(root.pathname+"assets/"))url.search="";
  if(url.origin!==root.origin || url.search)return;
  const key=url.href===root.href?home:url.href;
  if(!resources.has(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(key,{ignoreVary:true})) || fetch(req);
  })());
});
