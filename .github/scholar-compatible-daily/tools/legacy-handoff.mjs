export function stopLegacyEntry() {
  const url = new URL(location.href);
  const maths = /^\/study\/maths\/higher-practice\/(?:index\.html)?$/.test(url.pathname);
  const home = url.pathname === '/' || url.pathname === '/index.html';
  if ((home || maths) && !globalThis.__sgRelease && !document.querySelector('.lux-practice-view [data-question-id], #questions [data-question]:not([hidden])')) {
    const show=()=>{
      if (document.getElementById('sg-legacy-recovery')) return;
      const section=document.createElement('section');
      section.id='sg-legacy-recovery';
      section.setAttribute('role','alert');
      section.style.cssText='position:fixed;inset:0;z-index:2147483647;padding:12vh 8vw;background:#f4f0e5;color:#1a3148;font:1.1rem system-ui';
      const title=document.createElement('h1');
      title.textContent='An older Scholar Garden page is still open';
      const text=document.createElement('p');
      text.textContent='Keep the installed app and its saved data. Open the release checker only when you are ready to continue.';
      const button=document.createElement('button');
      button.textContent='Open the verified entry';
      button.onclick=()=>{
        if (document.querySelector('.lux-practice-view [data-question-id], #questions [data-question]:not([hidden])')) return;
        const next=new URL(url);
        next.pathname=maths?'/study/maths/higher-practice/index.html':'/index.html';
        next.searchParams.set('sg-startup',`3d252bedc0220001.${Date.now()}`);
        location.replace(next.href);
      };
      section.append(title,text,button);
      document.body.append(section);
      for(const child of document.body.children)if(child!==section)child.inert=true;
    };
    if(document.body)show();else document.addEventListener('DOMContentLoaded',show,{once:true});
  }
  throw Error('The legacy application graph cannot use the version-isolated learning storage.');
}
