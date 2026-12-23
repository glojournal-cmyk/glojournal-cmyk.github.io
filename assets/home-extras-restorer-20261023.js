/* Lux et Labor safe restoration — 23 Oct 2026.
 * The 9 optional scripts disabled during the Chrome OOM incident are restored
 * in small steps, after the canonical app has hydrated. Zero learning writes.
 * ?gloriaLite=1 keeps them disabled WITHOUT removing or resetting any records.
 */
(function restoreHomeExtras(){
 "use strict";
 if(globalThis.__luxExtrasRestorerInstalled)return;
 globalThis.__luxExtrasRestorerInstalled=true;
 const isLite=()=>new URLSearchParams(location.search).get('gloriaLite')==='1';
 if(isLite())return;
 const home=()=>location.pathname==='/'||location.pathname==='/index.html';
 const scholar=()=>/^\/scholar\/?$/.test(location.pathname);
 const features=[
  {id:'study-bridge',src:'/assets/study-rpg-live-boot-20261020.js?v=20261026-bio-year9-savefix2&uxfix=20261022-priority-ux1&runtime=3d252bedc0210001'},
  {id:'play-bridge',src:'/assets/play-hall-live-boot-20261020.js?v=20261026-bio-year9-savefix2&uxfix=20261022-priority-ux1&runtime=3d252bedc0210001'},
  {id:'theme-icons',src:'/lux-theme.js?v=20261023-home-restore-safe1'},
  {id:'home-continue',src:'/assets/home-continue-20261010.js?v=20261115-school-assess2-nav1&history=20261030-ten-core3&runtime=3d252bedc0210001'},
  {id:'pet-companion',src:'/pet/home-pet.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=3d252bedc0210001',module:true},
  {id:'living-garden',src:'/assets/garden-life-20261007.js?v=20261023-home-restore-safe1'},
  {id:'recovery-panel',src:'/assets/quest-recovery-20261011.js?v=20261026-bio-year9-savefix2&ten=20261030-1&poolnote=20261206d&runtime=3d252bedc0210001',module:true}
 ];
 const scholarFeatures=[
  {id:'scholar-images',src:'/assets/scholar-image-recovery-20261020.js?v=20261023-home-restore-safe1'},
  {id:'scholar-nav',src:'/assets/scholar-play-chrome-20261021.js?v=20261023-home-restore-safe1'}
 ];
 const installed=new Map();
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function load(item){
  if(installed.has(item.id))return installed.get(item.id);
  const attempt=(retry=false)=>new Promise(resolve=>{
   const script=document.createElement('script');
   script.dataset.luxRestoredExtra=item.id;
   if(item.module)script.type='module';
   else script.async=false;
   let settled=false;
   let timer;
   const done=ok=>{
    if(settled)return;
    settled=true;clearTimeout(timer);
    script.onload=null;script.onerror=null;
    if(!ok)script.remove();
    resolve(ok);
   };
   script.onload=()=>done(true);
   script.onerror=()=>done(false);
   script.src=item.src+(retry?'&luxLoaderRetry=1':'');
   timer=setTimeout(()=>done(false),4500);
   document.head.appendChild(script);
  });
  const promise=(async()=>{
   const ok=await attempt();
   if(ok||item.id!=='recovery-panel')return ok;
   await wait(250);
   return attempt(true);
  })();
  installed.set(item.id,promise);
  return promise;
 }
 let homeLoading=false,scholarLoading=false;
 async function loadHome(){
  if(homeLoading||!home()||isLite())return;
  homeLoading=true;
  try{
   for(const feature of [...features].sort((a,b)=>Number(b.id==='recovery-panel')-Number(a.id==='recovery-panel'))){
    if(!home()||isLite())break;
    await load(feature);
    await wait(120);
   }
  }finally{homeLoading=false}
 }
 async function loadScholar(){
  if(scholarLoading||!scholar()||isLite())return;
  scholarLoading=true;
  try{for(const feature of scholarFeatures){await load(feature);await wait(100);}}
  finally{scholarLoading=false}
 }
 function routeCheck(){
  if(isLite()||!globalThis.__luxAppReady)return;
  if(home())void loadHome();
  if(scholar())void loadScholar();
 }
 window.addEventListener('lux:app-ready',routeCheck);
 window.addEventListener('pageshow',routeCheck);
 window.addEventListener('popstate',routeCheck);
 // A tiny route-only check covers SPA pushState links without DOM observers.
 const monitor=setInterval(()=>{
  if(isLite()){clearInterval(monitor);return;}
  if(home()||scholar())routeCheck();
  if(installed.size>=9)clearInterval(monitor);
 },3000);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',routeCheck,{once:true});
 else routeCheck();
})();