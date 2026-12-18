const CACHE='lifeundo-v81-premium-interface-full-preview';
const ASSETS=['./index.html','./regional-geography.js','./regional-us-ny-preview.html','./sync-preview.html','./sync-config.js','./sync-engine.js','./sync-ui.js','./business-engine.js','./business-ui.js','./automation-center-engine.js','./automation-center-ui.js','./companion-creator.js','./companion-creator.css','./pr81-premium.css','./pr81-balance-engine.js','./pr81-balance-ui.js','./pr81-mascot.webp','./pr81-ribbon.webp','./pr81-logo.webp','./V81-LOCAL-DATA-NOTICE.html','./goal-planner-engine.js','./goal-planner-ui.js','./goal-planner.css','./premium-experience-engine.js','./premium-experience.js','./premium-experience.css','./pr79-logo.png','./V80-LOCAL-DATA-NOTICE.html','./V79-LOCAL-DATA-NOTICE.html','./localization-v79.js','./friendly-assistant.js','./credit-center.js','./local-calculator-engine.js','./local-calculator-ui.js','./local-calculator.css','./update-check.js','./bell.css','./privacy.html','./terms.html','./terms.es.review.html','./privacy.es.review.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./brand-logo.png'];
const VIDEO='./launch-intro.mp4',JINGLE='./intro-jingle.mp3',EDITION='full';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));
 // Optional intro media must never cause the core app install to fail.
 for(const clip of EDITION==='full'?[VIDEO,JINGLE]:[JINGLE])try{await cache.add(new Request(clip,{cache:'reload'}))}catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const ownIndex=new URL('./index.html',self.registration.scope).href;
 const old=(await caches.keys()).filter(k=>/^lifeundo-v\d+(?:-theme-candidate|-display-preview|-opening-audio-preview|-budget-draft-preview|-combined-preview|-assistant-studio-preview|-local-voice-input-preview|-liquid-access-preview|-pockora-navigation-preview|-liquid-glass-drawer-preview|-regional-compliance-preview|-storage-full-preview|-storage-lite-preview|-staging-sync-full-preview|-staging-sync-lite-preview|-business-full-preview|-business-lite-preview|-automation-full-preview|-automation-lite-preview|-region-search-full-preview|-region-search-lite-preview|-companion-full-preview|-companion-lite-preview|-calculator-full-preview|-calculator-lite-preview|-access-tools-full-preview|-access-tools-lite-preview|-update-check-full-preview|-update-check-lite-preview|-notification-bell-full-preview|-notification-bell-lite-preview|-friendly-credit-full-preview|-regional-locale-full-preview|-premium-experience-full-preview|-goal-planning-full-preview|-premium-interface-full-preview)?$/.test(k)&&k!==CACHE);
 // An edition deployed at another scope on this origin may have its own cache.
 // Do not discard that edition's offline shell.
 for(const key of old){const previous=await caches.open(key);if(await previous.match(ownIndex))await caches.delete(key);}
 await self.clients.claim();
})()));
async function cachedRange(response,range){
 const data=await response.arrayBuffer(),length=data.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);
 const fail=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 if(!m||(!m[1]&&!m[2])||!length)return fail();
 let start,end;
 if(m[1]){start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),length-1):length-1}
 else{const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return fail();start=Math.max(0,length-suffix);end=length-1}
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=length||end<start)return fail();
 return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'video/mp4','Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+length}});
}
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 const videoUrl=new URL(VIDEO,self.registration.scope).href;
 if(EDITION==='full'&&url.href===videoUrl){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE),saved=await cache.match(videoUrl);
   const range=e.request.headers.get('range');
   if(saved&&saved.status===200){return range?cachedRange(saved,range):saved}
   try{
    const response=await fetch(e.request);
    if(response.ok&&response.status===200)await cache.put(videoUrl,response.clone());
    return response;
   }catch{return Response.error()}
  })());return
 }
 // Use only the installed release shell. Never intercept unrelated app paths or private API requests.
 const indexUrl=new URL('./index.html',self.registration.scope);
 const rootUrl=new URL('./',self.registration.scope);
 const navigation=e.request.mode==='navigate'&&(url.pathname===indexUrl.pathname||url.pathname===rootUrl.pathname);
 const asset=[...ASSETS,JINGLE].some(path=>new URL(path,self.registration.scope).href===url.href);
 if(!navigation&&!asset)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const saved=await cache.match(navigation?indexUrl.href:url.href);
  if(saved)return saved;
  try{const response=await fetch(e.request,{cache:'no-store'});return response}catch{return Response.error()}
 })());
});

// Tap a locally generated system notification to open the in-app Notification Center.
self.addEventListener('notificationclick',event=>{
 if(event.notification?.data?.screen!=='notifications')return;
 event.notification.close();
 event.waitUntil((async()=>{
  const target=new URL('./index.html',self.registration.scope),root=new URL('./',self.registration.scope);
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows){
   const url=new URL(client.url);if(url.origin!==target.origin||![target.pathname,root.pathname].includes(url.pathname))continue;
   await client.focus();client.postMessage({type:'pocketresolve-open-notifications'});return;
  }
  await self.clients.openWindow(target.href+'#notifications');
 })());
});
