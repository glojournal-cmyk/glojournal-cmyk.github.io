// Optional decorations do not gate navigation or question loading.
(() => {
  let leaving=false;
  const eligible=()=>!/^\/(pet|assessment)(\/|$)/.test(location.pathname);
  const outsidePet=()=>!location.pathname.startsWith('/pet');
  const always=()=>true;
  const jobs=[
    ['/assets/biology-nov2-entry-20261017.js?v=1&ux=20261013-corrections2', eligible],
    ['/assets/phase7-voice-cheers-20261011.js?v=20261012-phase3&ux=20261013-corrections2', eligible],
    ['/assets/star-map-gallery-20261004.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001', eligible],
    ['/assets/memory-stars-20261004.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001', eligible],
    ['/assets/daily-task-presentation-20261004.js?v=20261012-level10&ux=20261013-corrections2', eligible],
    ['/assets/companion-experience-20261004.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001', eligible],
    ['/assets/ipad-experience-20261004.js?v=20261008-accent1&ux=20261013-corrections2', always],
    ['/assets/school-revision-home-20261004.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001', eligible],
    ['/pet/evolution-art-fix.js?v=20260927-evolution3&ux=20261013-corrections2', always],
    ['/pet/pet-care-global.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001', outsidePet]
  ];
  const acquired=new Set(),running=new Set();
  const attempts=new Map();
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const fetchFailure=e=>e instanceof TypeError&&/^(?:Importing a module script failed\.?|Failed to fetch dynamically imported module:|error loading dynamically imported module)/i.test(e.message);
  async function load(url,applies){
    if(leaving||document.hidden||!applies()||acquired.has(url)||running.has(url))return;
    // Load can precede the awaited store module on WebKit. An import
    // rejected during evaluation cannot be retried by reimporting its URL.
    if(/\/(memory-stars-|companion-experience-|school-revision-home-|pet-care-global\.)/.test(url)
       &&typeof window.__luxStore?.subscribe!=='function')return;
    running.add(url);
    const tries=attempts.get(url)||0;
    try{
      // A rejected fetch can poison a module URL for the current document.
      // Retry only these optional entry points, never shared runtime modules.
      await import(tries?url+'&foregroundRetry=1':url);
      acquired.add(url);
    }catch(error){
      if(!fetchFailure(error)){
        acquired.add(url);
        if(!leaving)console.warn('Optional study feature failed',url,error);
        return;
      }
      if(!tries)attempts.set(url,1);
      // WebKit can reject before pagehide arrives during document teardown.
      await delay(250);
      if(leaving||document.hidden)return;
      if(!tries){
        running.delete(url);
        return load(url,applies);
      }
      acquired.add(url);
      console.warn('Optional study feature unavailable',url,error);
    }finally{running.delete(url)}
  }
  const start=()=>jobs.forEach(([url,applies])=>void load(url,applies));
  addEventListener('pagehide',()=>{leaving=true});
  addEventListener('pageshow',()=>{leaving=false;start()});
  addEventListener('online',start);
  addEventListener('lux:store-ready',start,{once:true});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)start();
  });
  if(document.readyState==='complete')start();
  else addEventListener('load',start,{once:true});
})();
(() => {
  if (!document.querySelector('link[href*="lux-theme.css?ux=20261013-corrections2"]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/lux-theme.css?v=20261003-cardlayout1&ux=20261013-corrections2';
    document.head.appendChild(l);
  }
  if (!document.querySelector('script[src*="lux-theme.js?ux=20261013-corrections2"]')) {
    const s = document.createElement('script');
    s.src = '/lux-theme.js?v=20261010-portal-glyph1&ux=20261013-corrections2';
    s.defer = true;
    document.head.appendChild(s);
  }
})();
(()=>{
  const icon='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>';
  const assessmentUrl='/assessment/?v=20260926-v3';
  function add(){
    if((location.pathname==='/'||location.pathname.startsWith('/scholar')||location.pathname.endsWith('/progress/'))&&!document.getElementById('parent-weekly-entry')){const main=document.querySelector('main');if(main){const link=document.createElement('a');link.id='parent-weekly-entry';link.href='/progress/weekly/';link.textContent='Parent weekly summary · practice, independent answers & delayed checks';link.style.cssText='display:block;padding:16px;margin:0 0 18px;border:1px solid #d4c6ac;border-radius:14px;background:#fffaf0;color:#173e50';main.append(link)}}

    // The Study page already has a complete six-subject library and the Home
    // now links to it. Never prepend a second directory above the Scholar,
    // selected pet or current quest; doing so hides the actual game on arrival.
    document.getElementById('subject-directory-entry')?.remove();
    if(location.pathname.startsWith('/assessment'))return;
    document.querySelectorAll('nav').forEach(nav=>{
      if(nav.querySelector('a[href="/study"]')&&!nav.querySelector('a[href^="/assessment"]')){
        const a=document.createElement('a');a.href=assessmentUrl;a.innerHTML=icon+'<span>Assessments</span>';
        const sample=nav.querySelector('a[href="/study"]');a.className=sample.className.replace(/bg-card\s+text-(?:ink|navy)(?:\s+shadow-sm)?/g,"text-card/75 hover:bg-white/10").replace(/bg-sage\s+text-navy/g,"text-muted").replace(/\bactive\b/g,"");
        a.setAttribute('aria-label','School assessments and long tests');sample.after(a);
        if(nav.classList.contains('grid'))nav.style.gridTemplateColumns='repeat(7,minmax(0,1fr))';
      }
    });

  }
  add();
  document.addEventListener('DOMContentLoaded', add);
  new MutationObserver(add).observe(document.documentElement, {childList:true, subtree:true});
})();

// Approved Play Game Hall: shared read-only navigation bridge across Home,
 // Study, game routes and other app sections. Does not alter saved progress.
(() => {
  if (typeof window === 'undefined' || window.__luxPlayHallBootRequested) return;
  window.__luxPlayHallBootRequested = true;
  const boot = document.createElement('script');
  boot.src = '/assets/play-hall-live-boot-20261020.js?v=20261026-bio-year9-savefix2&uxfix=20261022-priority-ux1&runtime=a168202701010001';
  boot.defer = true;
  (document.head || document.documentElement).append(boot);
})();
