const origin = 'https://glojournal-cmyk.github.io';
const localOnly = true;
const pinKey = 'sg.release.pin.phase2';
const generationKey = 'sg.release.highest-generation.phase2';
const maintenanceKey = 'sg.release.maintenance-generation';
const maintenanceMessage = 'A maintenance window is in progress. New learning sessions are paused.';
const writerConflictKey = 'sg.release.writer-conflict';
const epoch = 'scholar-local-first-answer-v1';
const writerLock = 'scholar-release-writer-v1';
const idPattern = /^[0-9a-f]{12}-[0-9a-f]{16}$/;
const hashPattern = /^[0-9a-f]{64}$/;
const transport = globalThis.fetch.bind(globalThis);
const stableAssets = new Set(['/favicon.svg','/__grok/manifest.webmanifest','/__grok/icon-180.png']);
let ready = false;
document.documentElement.dataset.sgBootstrap='running';

function recovery(message, {canRetry=true}={}) {
  if (ready || document.getElementById('sg-recovery')) return;
  const panel = document.createElement('section');
  panel.id = 'sg-recovery';
  panel.setAttribute('role','alert');
  panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;padding:12vh 8vw;background:#f4f0e5;color:#1a3148;font:1.15rem system-ui';
  const title = document.createElement('h1');
  title.textContent = 'Scholar Garden could not open safely';
  const detail = document.createElement('p');
  detail.textContent = message;
  const safety = document.createElement('p');
  safety.textContent = 'Keep the installed app and its browser data. A check does not clear your answers or progress.';
  panel.append(title,detail,safety);
  if (canRetry) {
    const retry = document.createElement('button');
    retry.textContent = 'Check again safely';
    retry.onclick = () => location.reload();
    panel.append(retry);
  }
  if (document.body) document.body.append(panel);
  else document.addEventListener('DOMContentLoaded',()=>document.body.append(panel),{once:true});
  for (const child of document.body?.children || []) if (child !== panel) child.inert = true;
}

async function digest(bytes) {
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash), value=>value.toString(16).padStart(2,'0')).join('');
}

async function read(url, expected, timeout = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),timeout);
  try {
    const response = await transport(url,{signal:controller.signal,cache:'no-store',redirect:'error'});
    if (!response.ok) throw Error('A required release file is unavailable.');
    const bytes = await response.arrayBuffer();
    if (expected && await digest(bytes)!==expected) throw Error('A required release file did not match its verified version.');
    return bytes;
  } catch (error) {
    if (error.name==='AbortError' || error.name==='TypeError') throw Error('The release download was interrupted.');
    throw error;
  } finally { clearTimeout(timer); }
}

async function readJSON(url, expected) {
  const text=new TextDecoder().decode(await read(url,expected));
  try { return JSON.parse(text); }
  catch { throw Error('The release information could not be verified.'); }
}

function checkedReference(ref) {
  if (!ref || !idPattern.test(ref.id) || !hashPattern.test(ref.descriptorSha256) || ref.descriptor!==`/releases/${ref.id}/release.json`)
    throw Error('The release reference is invalid.');
  return ref;
}

function logicalRoute() {
  const url = new URL(location.href);
  if (url.pathname.endsWith('/index.html')) url.pathname=url.pathname.slice(0,-'index.html'.length);
  if (/^3d252bedc0220001\./.test(url.searchParams.get('sg-startup')||'')) url.searchParams.delete('sg-startup');
  return url;
}

function storedGeneration(key) {
  const value=Number(localStorage.getItem(key)||0);
  if (!Number.isSafeInteger(value)||value<0) throw Error('The release safety marker could not be verified.');
  return value;
}

async function activePointer() {
  const pointer=await readJSON('/release-pointer.json');
  if (pointer.schema!==1 || pointer.origin!==origin || pointer.localOnly!==localOnly || !Number.isSafeInteger(pointer.generation) || pointer.generation<1)
    throw Error('The release pointer could not be verified.');
  if (pointer.generation<storedGeneration(generationKey)) throw Error('A cached release pointer is older than the last verified launch.');
  const maintenance=storedGeneration(maintenanceKey);
  if (pointer.state==='maintenance') {
    if (pointer.generation>maintenance) {
      localStorage.setItem(maintenanceKey,String(pointer.generation));
      if (storedGeneration(maintenanceKey)!==pointer.generation) throw Error('The maintenance marker could not be verified.');
    }
    throw Error(maintenanceMessage);
  }
  if (pointer.generation<=maintenance) throw Error(maintenanceMessage);
  if (pointer.state!=='active' && (!localOnly||pointer.state!==undefined)) throw Error('The release pointer could not be verified.');
  return {generation:pointer.generation,ref:checkedReference(pointer.current),maintenance};
}

async function selection() {
  const pointer=await activePointer();
  const stored=sessionStorage.getItem(pinKey);
  if (stored) {
    const pin=JSON.parse(stored);
    if (!Number.isSafeInteger(pin.generation) || pin.generation<1 || pin.generation>pointer.generation)
      throw Error('The saved session release is invalid.');
    // A new document can resume the same version until maintenance has
    // superseded its pin. The still-open document is never hot-switched.
    if (pin.generation>pointer.maintenance) return {...pin,ref:checkedReference(pin.ref),existing:true};
  }
  return {...pointer,existing:false};
}

function runtimeOf(release) {
  const prefix=`/releases/${release.id}/`;
  const media=release.mediaPrefix+'/';
  function resolve(value, base=location.href, kind='asset') {
    const url=new URL(value,new URL(base,location.href));
    if (kind==='asset' && ['data:','blob:'].includes(url.protocol)) return url.href;
    if (url.origin!==location.origin && url.origin!==origin) throw Error('An external resource is unavailable in the isolated release.');
    let target=url.pathname;
    if (target.startsWith(prefix) || target.startsWith(media)) {
      if (!Object.hasOwn(release.integrity,target)) throw Error('Resource is missing from the pinned release.');
    } else if (kind==='asset' && stableAssets.has(target)) {
      // The manifest and its icons keep the installed application's identity.
    } else if (Object.hasOwn(release.resources,target)) {
      target=release.resources[target];
    } else {
      throw Error('Resource is missing from the pinned release.');
    }
    if (kind==='module' && (!target.startsWith(prefix) || !/\.m?js$/.test(target))) throw Error('Module escaped the pinned release.');
    return location.origin+target+url.search+url.hash;
  }
  return Object.freeze({id:release.id, resolve, moduleURL:(value,base)=>resolve(value,base,'module')});
}

function bindPresentation(runtime) {
  const mediaTags=new Set(['IMG','SOURCE','IMAGE','VIDEO','AUDIO','TRACK']);
  const candidate=value=>typeof value==='string'&&/^\/(?!\/)/.test(value);
  const project=value=>{
    const located=typeof value==='string'&&/^(?:assets|content|art|pet)\//.test(value)?'/'+value:value;
    if (!candidate(located)) return value;
    try {return runtime.resolve(located);}
    catch {return value;} // CSP prevents requests outside the selected package.
  };
  const pdf=value=>candidate(value)&&/\.pdf(?:[?#]|$)/i.test(value);
  const assetAttribute=(tag,name,value)=>mediaTags.has(tag)&&['src','poster','href','xlink:href'].includes(name)||
    tag==='LINK'&&name==='href'||tag==='SCRIPT'&&name==='src'||
    ['A','IFRAME','EMBED'].includes(tag)&&['href','src'].includes(name)&&pdf(value);
  const rewriteCSS=value=>typeof value==='string'?value.replace(/url\(\s*(['"]?)(\/(?!\/)[^'"()\s]+)\1\s*\)/gi,
    (match,quote,url)=>{const rewritten=project(url);return rewritten===url?match:`url("${rewritten}")`;}):value;
  function attributeValue(element,name,value) {
    const tag=element.tagName.toUpperCase();
    if (assetAttribute(tag,name,value)) return project(value);
    if (name==='srcset'&&['IMG','SOURCE'].includes(tag)&&typeof value==='string'&&!value.includes('data:'))
      return value.split(',').map(item=>item.replace(/^(\s*)(\S+)/,(_,space,url)=>space+project(url))).join(',');
    return name==='style'?rewriteCSS(value):value;
  }
  const nativeSet=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(name,value){return nativeSet.call(this,name,attributeValue(this,name.toLowerCase(),value));};
  for (const constructor of [HTMLImageElement,HTMLMediaElement,HTMLVideoElement,HTMLSourceElement,HTMLAnchorElement,HTMLIFrameElement,HTMLLinkElement,HTMLScriptElement]) {
    for (const name of ['src','srcset','poster','href']) {
      const property=Object.getOwnPropertyDescriptor(constructor.prototype,name);
      if (!property?.set || !property.configurable) continue;
      Object.defineProperty(constructor.prototype,name,{...property,set(value){property.set.call(this,attributeValue(this,name,value));}});
    }
  }
  const setCSS=CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty=function(name,value,priority){return setCSS.call(this,name,rewriteCSS(value),priority);};
  for (const name of ['background','backgroundImage','mask','maskImage','cssText']) {
    const property=Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype,name);
    if(property?.set&&property.configurable) Object.defineProperty(CSSStyleDeclaration.prototype,name,{...property,set(value){property.set.call(this,rewriteCSS(value));}});
  }
  // Only parsed presentation attributes are projected. Do not replace logical
  // stimulus identifiers, authored JSON, save payloads, or ordinary links.
  function projectMarkup(value) {
    if (typeof value!=='string'||!/(?:src|srcset|poster|href|style)\s*=\s*['"][^'"]*\//i.test(value)) return value;
    const template=document.createElement('template');
    const parser=Object.getOwnPropertyDescriptor(HTMLTemplateElement.prototype,'innerHTML')||inner;
    parser.set.call(template,value);
    let changed=false;
    for(const element of template.content.querySelectorAll('[src],[srcset],[poster],[href],[style]')) for(const name of ['src','srcset','poster','href','style']){
      const original=element.getAttribute(name);
      if(original===null)continue;
      const mapped=attributeValue(element,name,original);
      if(mapped!==original){nativeSet.call(element,name,mapped);changed=true;}
    }
    return changed?parser.get.call(template):value;
  }
  const inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  if(inner?.set&&inner.configurable)Object.defineProperty(Element.prototype,'innerHTML',{...inner,set(value){inner.set.call(this,projectMarkup(value));}});
  const insert=Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML=function(where,value){return insert.call(this,where,projectMarkup(value));};
}

function bindRuntime(runtime) {
  Object.defineProperty(globalThis,'__sgRelease',{value:runtime,configurable:false,writable:false});
  globalThis.fetch=(input,options)=>{
    try {
      const request=input instanceof Request ? input : null;
      const address=runtime.resolve(request?.url??input);
      return transport(request ? new Request(address,request) : address,options);
    } catch(error) {return Promise.reject(error);}
  };
  for(const type of ['Worker','SharedWorker']) {
    const Native=globalThis[type];
    if (typeof Native==='function') globalThis[type]=class extends Native {
      constructor(url,options) {super(runtime.moduleURL(url,location.href),options);}
    };
  }
  bindPresentation(runtime);
}

async function observeQuietOrigin() {
  let changed=false;
  const observe=event=>{ if(foreignLearningWrite(event)) changed=true; };
  addEventListener('storage',observe);
  try {
    await new Promise(resolve=>setTimeout(resolve,450));
    if(changed)throw Error('Another page changed learning storage during startup. Preserve that page and its pending answers before retrying.');
  } finally { removeEventListener('storage',observe); }
}

function foreignLearningWrite(event) {
  return event.storageArea===localStorage&&(event.key===null||event.key.startsWith('lux-')||
    event.key==='scholar-biology-cell-practice-v1');
}

function watchWriterConflict(generation) {
  let paused=false;
  const blockInput=event=>{
    if (paused) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };
  for (const type of ['click','keydown','submit','pointerdown','pointerup','touchstart','touchend'])
    addEventListener(type,blockInput,{capture:true,passive:false});
  function pause(message, conflict) {
    if (paused) return;
    paused=true;
    ready=false;
    if (conflict) {
      try { localStorage.setItem(writerConflictKey,'hold'); } catch {}
    }
    // Preserve the open document and let issued storage operations settle.
    // Do not reload, close its lease, or abort an answer already being saved.
    recovery(message+' Leave this page open so any pending answer can finish saving.',{canRetry:false});
  }
  const otherWriter=()=>pause('Another browser page or offline controller may still be writing learning data.',true);
  addEventListener('storage',event=>{
    if (foreignLearningWrite(event)||(event.storageArea===localStorage&&event.key===writerConflictKey&&event.newValue==='hold')) otherWriter();
    if (event.storageArea===localStorage&&event.key===maintenanceKey&&Number(event.newValue)>=generation) pause(maintenanceMessage,false);
  });
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{
    if (navigator.serviceWorker.controller) otherWriter();
  });
  return ()=>paused;
}

function showApplication(html,route,runtime,release,generation) {
  const files=`${location.origin}/releases/${release.id}/`;
  const media=`${location.origin}${release.mediaPrefix}/`;
  const pwa=`${location.origin}/__grok/manifest.webmanifest ${location.origin}/__grok/icon-180.png ${location.origin}/favicon.svg`;
  const policy=`default-src 'none'; script-src ${files} 'unsafe-inline'; style-src ${files} ${media} 'unsafe-inline'; `+
    `connect-src ${files} ${media}; worker-src ${files}; img-src ${files} ${media} ${pwa} data: blob:; `+
    `media-src ${files} ${media} blob:; font-src ${files} ${media} data:; manifest-src ${pwa}; frame-src ${files}; base-uri 'none'; form-action 'self'`;
  if(!/<head(?:\s[^>]*)?>/i.test(html)) throw Error('The verified release document has no startup head.');
  const secured=html.replace(/<head(?:\s[^>]*)?>/i,tag=>`${tag}<meta http-equiv="Content-Security-Policy" content="${policy}">`);
  history.replaceState(history.state,'',route.pathname+route.search+route.hash);
  document.open();
  bindRuntime(runtime);
  const conflict=watchWriterConflict(generation);
  const maths = route.pathname.startsWith('/study/maths/higher-practice/');
  const home = route.pathname==='/';
  const hasStarted=()=>home ? window.__luxAppReady===true : maths ?
    !!document.querySelector('#questions [data-question]:not([hidden])') || /10 correct|completed ·|Original first-answer target/.test(document.getElementById('progress')?.textContent||'') :
    document.readyState==='complete';
  addEventListener('error',event=>{
    if (conflict()) return;
    if (hasStarted()) {ready=true;return;}
    if ((event.target?.tagName==='SCRIPT'&&event.target.src.startsWith(files)) || /module|pinned release/i.test(event.message||'')) recovery('A required application component could not load.');
  },true);
  addEventListener('pageshow',event=>{
    if (!event.persisted || conflict()) return;
    // Web Locks and cached documents do not provide a portable way to re-check
    // a frozen writer. Suspend the returned document and require a clean launch.
    ready=false;
    recovery('This retained browser page must reopen its pinned session before continuing.');
  });
  setTimeout(()=>{
    if (conflict()) return;
    if (hasStarted()) ready=true;
    else recovery('The verified release did not finish starting.');
  },12500);
  document.write(secured);
  document.close();
}

async function launch() {
  if (localOnly ? !['127.0.0.1','localhost','[::1]'].includes(location.hostname) : location.origin!==origin)
    throw Error('This release is restricted to its configured site.');
  if (navigator.serviceWorker?.controller) throw Error('An existing offline controller is serving this page. A clean release cannot be verified here.');
  if (!navigator.locks?.request) throw Error('This browser cannot enforce an exclusive compatible writer.');
  const route=logicalRoute();
  const selected=await selection();
  const release=await readJSON(selected.ref.descriptor,selected.ref.descriptorSha256);
  if (release.schema!==2 || release.id!==selected.ref.id || release.origin!==origin || release.storageContract!==epoch ||
      release.localOnly!==localOnly || release.activationAllowed===localOnly || typeof release.activationAllowed!=='boolean' ||
      !/^\/immutable\/media-[0-9a-f]{64}$/.test(release.mediaPrefix))
    throw Error('The release is not compatible with the existing answer storage.');
  const pathname=Object.hasOwn(release.routes,route.pathname) ? route.pathname : route.pathname+'/';
  const destination=release.routes[pathname];
  if (typeof destination!=='string' || !destination.startsWith(`/releases/${release.id}/`) ||
      !destination.endsWith('.shell.json') || !hashPattern.test(release.integrity[destination]||''))
    throw Error('This route is unavailable in the pinned release.');
  if (pathname!==route.pathname) route.pathname=pathname;
  const shell=await readJSON(destination,release.integrity[destination]);
  if (typeof shell.html!=='string') throw Error('The release document could not be verified.');
  const runtime=runtimeOf(release);
  const required=release.essential[destination]||[];
  for (let index=0;index<required.length;index+=8) {
    await Promise.all(required.slice(index,index+8).map(url=>{
      const address=runtime.resolve(url);
      const expected=release.integrity[new URL(address).pathname];
      if (!hashPattern.test(expected||'')) throw Error('The required dependency has no release digest.');
      return read(address,expected);
    }));
  }
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),3500);
  void navigator.locks.request(writerLock,{signal:controller.signal},async()=>{
    clearTimeout(deadline);
    if (localStorage.getItem(writerConflictKey)==='hold') {
      recovery('An overlapping writer was detected earlier. Preserve the original session and verify the latest saved work before another launch.',{canRetry:false});
      return;
    }
    if (navigator.serviceWorker?.controller) throw Error('An existing offline controller is serving this page. A clean release cannot be verified here.');
    if(!selected.existing)await observeQuietOrigin();
    const latest=await activePointer();
    if (selected.generation<=latest.maintenance) throw Error(maintenanceMessage);
    if (latest.generation<selected.generation||(!selected.existing&&latest.generation!==selected.generation)||
      (latest.generation===selected.generation&&(latest.ref.id!==selected.ref.id||latest.ref.descriptorSha256!==selected.ref.descriptorSha256)))
      throw Error('The release changed during startup. Reopen to verify it before continuing.');
    const newest=storedGeneration(generationKey);
    if (navigator.serviceWorker?.controller) throw Error('An existing offline controller is serving this page. A clean release cannot be verified here.');
    if (selected.generation>newest) {
      localStorage.setItem(generationKey,String(selected.generation));
      if(localStorage.getItem(generationKey)!==String(selected.generation))throw Error('The release safety marker could not be verified.');
    }
    sessionStorage.setItem(pinKey,JSON.stringify({generation:selected.generation,ref:selected.ref}));
    showApplication(shell.html,route,runtime,release,selected.generation);
    // Document teardown releases the lock, including hard navigation. An old
    // complete document continues to own the lease for its existing session.
    await new Promise(()=>{});
  }).catch(error=>recovery(error.name==='AbortError'?'Another Scholar Garden session is still using this browser’s learning storage.':error.message));
}

launch().catch(error=>recovery(error.message));
