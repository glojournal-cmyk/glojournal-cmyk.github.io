// Unregistered candidate: explicit, release-scoped offline shell only.
// No automatic activation, navigation interception, or user-data caching.
const CACHE='lux-offline-shell-candidate-20261223-v1';
const allowed=new Set(['/favicon.svg','/__grok/icon-180.png','/__grok/manifest.webmanifest']);
self.addEventListener('message',event=>{
 if(event.data?.type!=='LUX_PREPARE_SHELL_CANDIDATE')return;
 const port=event.ports?.[0];
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(CACHE);
   const staged=[];
   for(const path of allowed){
    const response=await fetch(path,{cache:'reload',credentials:'same-origin',redirect:'error'});
    if(!response.ok||response.type!=='basic')throw Error('Asset unavailable: '+path);
    staged.push([path,response]);
   }
   for(const [path,response] of staged)await cache.put(path,response);
   port?.postMessage({ok:true,count:allowed.size});
  }catch(error){port?.postMessage({ok:false,error:String(error)})}
 })());
});
