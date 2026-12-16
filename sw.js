const CACHE='lifeundo-v20';
const ASSETS=['./index.html','./accounts.js','./recovery-engine.js','./recovery-ui.js','./privacy.html','./terms.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./brand-logo.png'];
const VIDEO='./launch-intro.mp4';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));
 // Optional intro media must never cause the core app install to fail.
 try{await cache.add(new Request(VIDEO,{cache:'reload'}))}catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lifeundo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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
 if(url.href===videoUrl){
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
 e.respondWith(fetch(e.request,e.request.mode==='navigate'?{cache:'no-store'}:undefined).catch(async()=>{
  const cache=await caches.open(CACHE);
  const saved=await cache.match(e.request);
  return saved||(e.request.mode==='navigate'?await cache.match('./index.html'):null)||Response.error();
 }));
});
