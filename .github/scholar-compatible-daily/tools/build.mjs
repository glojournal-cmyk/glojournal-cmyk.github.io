import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstat, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse as parseJS} from 'acorn';
import {parse as parseHTML} from 'parse5';
import postcss from 'postcss';
import cssValues from 'postcss-value-parser';

const origin = 'https://glojournal-cmyk.github.io';
const ceiling = 1_000_000_000;
const textFile = /\.(?:html?|m?js|css)$/i;
const media = /\.(?:avif|gif|jpe?g|mp[34]|ogg|png|svg|webm|webp|woff2?)$/i;
const entrypoints = ['index.html', 'study/maths/higher-practice/index.html'];
const stableURLs = new Set(['/__grok/manifest.webmanifest','/favicon.svg','/__grok/icon-180.png']);
const bootstrapPaths = new Set(['/', '/index.html', '/study/maths/higher-practice/', '/study/maths/higher-practice/index.html']);
const documentURL = file => new URL('/' + file, origin);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const gitBlob = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
const unixLines = bytes => Buffer.from(bytes.toString('latin1').replaceAll('\r\n','\n'),'latin1');
const own = fileURLToPath(import.meta.url);
const bootstrapFile = path.join(path.dirname(own),'bootstrap.mjs');
const legacyFile = path.join(path.dirname(own),'legacy-handoff.mjs');
const storageContract='scholar-local-first-answer-v1';
// This experimental pointer may select only the two audited input revisions.
// Other checkouts must not get a write-capable local descriptor by default.
const compatibleSources=new Set([
  '4e367b677d415914f98000fa6cac02c4ecb0622f',
  '13776861b76d689225104e8679c5f5245f69ad4a',
  '2944e6b7c47cb6f9b73d8c0029d15957bb4bb6a1',
  // The reviewed application delta changes question selection only.
  '87bea797337c1ee0a27ab2a3924ad24b2c28dafc',
  '3e3d5ca09b33d465368e60966d03030969d1e492'
]);
const developmentOnly=/^(?:cloudflare-backup\/tests\/|preview\/year8-batch6\/check\.mjs$)/;
const syntax = type => type === 'application/json' || type === 'application/ld+json' || type === 'importmap';

async function inventory(root, subdir = '') {
  const entries = await readdir(path.join(root, subdir), {withFileTypes: true});
  const result = [];
  for (const entry of entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    const name = path.posix.join(subdir, entry.name);
    if (entry.isSymbolicLink()) throw Error('Symbolic link in package input: ' + name);
    if (entry.isDirectory()) result.push(...await inventory(root, name));
    else if (entry.isFile()) result.push(name);
  }
  return result;
}

function walk(node, visit, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parent);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) for (const member of value) walk(member, visit, node);
    else if (value && typeof value === 'object') walk(value, visit, node);
  }
}

function editsFor(text) {
  const edits = new Map();
  const insertions = [];
  return {
    replace(start, end, value) { edits.set(start, {end, value}); },
    insert(start,value) {insertions.push([start,{end:start,value}]);},
    render() {
      let boundary = text.length;
      let suffix = '';
      for (const [start, {end, value}] of [...edits,...insertions].sort((a, b) => b[0] - a[0] || b[1].end-a[1].end)) {
        if (end > boundary) throw Error('Overlapping URL edits');
        suffix = value + text.slice(end, boundary) + suffix;
        boundary = start;
      }
      return text.slice(0, boundary) + suffix;
    },
  };
}

function javascript(text, file, offset, edits, edges, map, moduleBase) {
  let tree;
  try { tree = parseJS(text, {ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true}); }
  catch (error) {
    try { tree = parseJS(text, {ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true}); }
    catch { edges.push({kind:'script-parse', status:'unresolved', detail:error.message, offset});return; }
  }
  const claimed = new Set();
  // The generated Vite loader prefixes relative dependency hints with '/'.
  // While the real imports were pinned, those hints still targeted root assets.
  const viteModule = file === 'assets/index-BLVOhKhN.core.js';
  const viteMapper = viteModule && tree.body.flatMap(node=>node.declarations||[]).find(node=>node.id.name==='__vite__mapDeps');
  let preloadTable = 0, preloadResolver = 0;
  function use(node, kind, parent) {
    if (!node) return;
    claimed.add(node);
    const start = offset + node.start;
    if (node.type === 'Literal' && typeof node.value === 'string' || node.type === 'TemplateLiteral' && node.expressions.length===0) {
      const original=node.type==='Literal' ? node.value : node.quasis[0].value.cooked;
      const value = map(original, kind, start);
      if (value !== original) edits.replace(start, offset + node.end, JSON.stringify(value));
    } else if (node.type === 'TemplateLiteral' && node.quasis[0]?.value.cooked?.includes('?') &&
        /^(?:\.{1,2}\/|\/)/.test(node.quasis[0].value.cooked)) {
      const head = node.quasis[0];
      const original = head.value.cooked;
      const question = original.indexOf('?');
      const base = original.slice(0,question);
      const value = map(base, kind, start);
      if (value !== base) edits.replace(offset + head.start, offset + head.end, value + head.value.raw.slice(question));
    } else if (node.type === 'TemplateLiteral' && node.quasis[0]?.value.cooked?.startsWith('/')) {
      const head = node.quasis[0];
      const value = map(head.value.cooked, 'dynamic-prefix', start);
      if (value !== head.value.cooked) edits.replace(offset + head.start, offset + head.end, value);
    } else if (kind==='dynamic-import' || kind==='module-url') {
      const expression=text.slice(node.start,node.end);
      const resolver=kind==='dynamic-import'?'moduleURL':'resolve';
      // Replace only the call boundary. Child literal edits are collected below
      // and composed with these inserts in the same original coordinate space.
      edits.insert(start,`globalThis.__sgRelease.${resolver}(`);
      edits.insert(offset+node.end,`,${JSON.stringify(moduleBase)})`);
      edges.push({kind,status:'runtime-guarded',expression:expression.slice(0,180),offset:start});
    } else if(kind==='fetch') {
      edges.push({kind,status:'runtime-guarded',expression:text.slice(node.start,node.end).slice(0,180),offset:start});
    } else if (node.type !== 'NewExpression' || node.callee?.name !== 'URL') {
      edges.push({kind, status:'unresolved', expression:text.slice(node.start,node.end).slice(0,180), offset:start,
        context:parent.type});
    }
  }
  walk(tree, (node, parent) => {
    if (viteModule && node.type === 'AssignmentExpression' && text.slice(node.left.start,node.left.end) === 'm.f' &&
        node.right.type === 'ArrayExpression' && viteMapper && node.start>viteMapper.start && node.end<viteMapper.end) {
      preloadTable++;
      for (const asset of node.right.elements) {
        if (asset?.type !== 'Literal' || typeof asset.value !== 'string' || !/^assets\/[\w.-]+\.(?:js|css)(?:\?|$)/.test(asset.value)) {
          throw Error(`Unsupported Vite preload in ${file}`);
        }
        const url = map('/'+asset.value,'module-preload',offset+asset.start);
        edits.replace(offset+asset.start,offset+asset.end,JSON.stringify(url));
      }
    }
    if (viteModule && node.type === 'VariableDeclarator' && node.id.name === 'DE' &&
        node.init && text.slice(node.init.start,node.init.end) === 'function(e){return`/`+e}') {
      preloadResolver++;
      edits.replace(offset+node.init.start,offset+node.init.end,'e=>e');
    }
    if (node.type === 'ImportDeclaration' || node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') use(node.source, 'module', node);
    if (node.type === 'ImportExpression') use(node.source, 'dynamic-import', node);
    if ((node.type === 'CallExpression' || node.type === 'NewExpression') && node.callee) {
      const name = node.callee.name || (!node.callee.computed && node.callee.property?.name);
      if (name === 'fetch') use(node.arguments[0], name, node);
      if (name === 'importScripts') for (const argument of node.arguments) use(argument, name, node);
      if (name === 'Worker' || name === 'SharedWorker') use(node.arguments[0], 'worker', node);
      if (name === 'URL' && node.type === 'NewExpression') {
        const second = node.arguments[1];
        if (second?.type === 'MemberExpression' && second.object?.type === 'MetaProperty') use(node.arguments[0], 'module-url', node);
      }
    }
    if (claimed.has(node)) return;
    if (node.type === 'Literal' && typeof node.value === 'string' && /^\/(?!\/)/.test(node.value)) {
      const result = map(node.value, 'root-string', offset + node.start);
      if (result !== node.value) edits.replace(offset + node.start, offset + node.end, JSON.stringify(result));
    }
    if (node.type === 'TemplateElement' && !claimed.has(parent) && parent?.quasis?.[0] === node && /^\/(?!\/)/.test(node.value.cooked || '')) {
      const kind=parent.expressions.length===0 ? 'root-string' : 'dynamic-prefix';
      const result = map(node.value.cooked, kind, offset + node.start);
      if (result !== node.value.cooked) edits.replace(offset + node.start, offset + node.end, result);
    }
    if (node.type==='TemplateElement'&&!claimed.has(parent)) {
      for (const match of node.value.raw.matchAll(/url\(\s*(['"])(\/(?!\/)[^'"()\s]+)\1\s*\)/gi)) {
        const start=offset+node.start+match.index+match[0].indexOf(match[2]);
        const resolved=map(match[2],'css-url',start);
        if(resolved!==match[2])edits.replace(start,start+match[2].length,resolved);
      }
    }
  });
  if (viteModule && (preloadTable !== 1 || preloadResolver !== 1)) throw Error(`Review changed Vite preload graph in ${file}`);
}

function stylesheet(text, file, offset, edits, edges, map) {
  let tree;
  try { tree = postcss.parse(text, {from:file}); }
  catch (error) { edges.push({kind:'css-parse', status:'unresolved', detail:error.reason, offset});return; }
  function change(value, start, kind) {
    const tokens = cssValues(value);
    if (kind === 'css-import' && tokens.nodes[0]?.type === 'string') {
      tokens.nodes[0].value = map(tokens.nodes[0].value, kind, offset + start);
    }
    tokens.walk(token => {
      if (token.type !== 'function' || token.value.toLowerCase() !== 'url') return;
      if (token.nodes.length === 1 && ['word','string'].includes(token.nodes[0].type)) {
        token.nodes[0].value = map(token.nodes[0].value, kind, offset + start + token.sourceIndex);
      }
      return false;
    });
    const rewritten = tokens.toString();
    if (rewritten !== value) edits.replace(offset+start, offset+start+value.length, rewritten);
  }
  tree.walkDecls(item => change(item.raws.value?.raw ?? item.value,
    item.source.start.offset + item.prop.length + item.raws.between.length, 'css-url'));
  tree.walkAtRules('import', item => change(item.params,
    item.source.start.offset + item.name.length + 1 + (item.raws.afterName?.length || 0), 'css-import'));
}

function html(text, file, edits, edges, map, moduleBase) {
  const tree = parseHTML(text, {sourceCodeLocationInfo:true});
  visit(tree);
  function visit(node) {
    const position = node.sourceCodeLocation;
    const attrs = new Map((node.attrs || []).map(({name,value}) => [name,value]));
    if (position?.attrs) {
      for (const [attribute, value] of attrs) {
        const span = position.attrs[attribute];
        if (!span) continue;
        const raw = text.slice(span.startOffset, span.endOffset);
        let next = value;
        const anchor = ['a','area'].includes(node.tagName) && attribute === 'href';
        const canonical = ['canonical','manifest'].includes(attrs.get('rel')) && attribute === 'href';
        if (anchor || canonical || attribute === 'action') {
          map(value, canonical ? 'pwa-or-canonical' : 'navigation', span.startOffset);
          continue;
        }
        if (attribute === 'style') {
          const quoted = /^\w+\s*=\s*["']([^"']*)["']$/.exec(raw);
          if (quoted && /url\(/i.test(value)) stylesheet(quoted[1],file,span.startOffset+raw.indexOf(quoted[1]),edits,edges,map);
          continue;
        }
        if (attribute === 'srcset' && !value.includes('data:')) {
          next = value.split(',').map(item => item.replace(/^(\s*)(\S+)/, (_,space,url) => space+map(url,'html-srcset',span.startOffset))).join(',');
        } else if (['src','poster','data-src','xlink:href'].includes(attribute) || attribute === 'href' && ['link','image','use'].includes(node.tagName)) {
          next = map(value, node.tagName === 'script' ? 'html-script' : 'html-resource', span.startOffset);
        }
        if (next !== value) edits.replace(span.startOffset, span.endOffset, `${attribute}="${next.replaceAll('&','&amp;').replaceAll('"','&quot;')}"`);
      }
    }
    if (position?.startTag && position?.endTag) {
      const offset = position.startTag.endOffset;
      const body = text.slice(offset,position.endTag.startOffset);
      if (node.tagName === 'script' && !attrs.has('src') && !syntax(attrs.get('type'))) javascript(body,file,offset,edits,edges,map,moduleBase);
      if (node.tagName === 'style') stylesheet(body,file,offset,edits,edges,map);
    }
    for (const child of node.childNodes || []) visit(child);
    if (node.content) visit(node.content);
  }
}

function hasMediaGroup(name) {
  return media.test(name) && (/^art\//.test(name) || /^pet\/art-[^/]+\//.test(name));
}

function canonicalAsset(file, bytes) {
  // Browsers already normalize XML line endings. Avoid invalidating a media
  // tree or changing PWA identity solely because a worktree checked out CRLF.
  if ((hasMediaGroup(file) && file.endsWith('.svg')) || file==='favicon.svg' || file==='__grok/manifest.webmanifest') {
    return Buffer.from(bytes.toString('utf8').replaceAll('\r\n','\n'));
  }
  return bytes;
}

async function writeExclusive(target, bytes) {
  await mkdir(path.dirname(target), {recursive:true});
  await writeFile(target, bytes, {flag:'wx'});
}

function localRelative(value) {
  return value.startsWith('./') || value.startsWith('../');
}

const runtimeEdges = new Set(['module','dynamic-import','module-url','module-preload','worker','importScripts','fetch','css-url','css-import','html-script','html-resource','html-srcset']);
const strictEdges = new Set(['module','dynamic-import','module-url','module-preload','worker','importScripts','html-script','css-import']);

async function prepare(root, commit, recipe) {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw Error('Full source Git SHA required');
  if (!compatibleSources.has(commit)) throw Error('No reviewed shared-storage contract for source '+commit);
  const source=new Map(execFileSync('git',['ls-tree','-r','--full-tree','-z',commit],{encoding:'utf8'}).split('\0')
    .filter(Boolean).map(line=>{const split=line.indexOf('\t');return [line.slice(split+1),line.slice(0,split).split(' ').at(-1)];}));
  const input = new Map();
  const discovered = (await inventory(root)).filter(file=>file!=='.git');
  const excluded=discovered.filter(file=>developmentOnly.test(file));
  // Compact Pages excludes qa-staging wholesale. Restore only the files
  // already admitted by the production Standard B rendering allowlist.
  const diagramSource=await readFile(path.join(root,'assets/daily-question-diagram.js'),'utf8');
  const approvedDiagrams=new Set([...diagramSource.matchAll(/'\/(qa-staging\/science-[\w/-]+\.svg)'/g)].map(match=>match[1]));
  if (approvedDiagrams.size!==7) throw Error('The established Standard B diagram allowlist must be reviewed before packaging');
  const files = [...new Set([...discovered.filter(file=>!developmentOnly.test(file)),...approvedDiagrams])].sort();
  for (const file of files) {
    const expected=source.get(file);
    const viaGit=approvedDiagrams.has(file)&&!discovered.includes(file);
    if(!expected)throw Error('No approved Git blob for staged asset '+file);
    const bytes=viaGit?execFileSync('git',['cat-file','blob',expected],{maxBuffer:32*1024*1024}):await readFile(path.join(root,file));
    const normalized=gitBlob(bytes)!==expected;
    const committed=normalized?unixLines(bytes):bytes;
    if (!expected||(normalized&&gitBlob(committed)!==expected)) throw Error(`Staged file does not match approved source ${commit}: ${file}`);
    input.set(file,{size:bytes.length,sha256:sha256(bytes),normalized,providedBy:viaGit?expected:null,
      committedSha256:sha256(committed),canonicalSha256:sha256(canonicalAsset(file,committed))});
  }
  const treeDigest = (selected, field='sha256') => sha256([...selected].map(file => file+'\0'+input.get(file)[field]+'\n').join(''));
  const version = commit.slice(0,12)+'-'+sha256(recipe+'\n'+treeDigest(files,'committedSha256')).slice(0,16);
  const mediaFiles = files.filter(hasMediaGroup);
  const mediaPrefix = '/immutable/media-'+treeDigest(mediaFiles,'canonicalSha256');
  const releasePrefix = '/releases/'+version;
  const outputFor = file => stableURLs.has('/'+file) ? '/'+file : (hasMediaGroup(file) ? mediaPrefix : releasePrefix)+'/'+file+(/\.html?$/i.test(file)?'.shell.json':'');

  function transform(text, file) {
    const edges = [];
    const edits = editsFor(text);
    function map(value, kind, offset) {
      const record = (status, extra={}) => edges.push({kind, from:value, offset, status, ...extra});
      if (!value || /^[#?]/.test(value) || /^(?:data|blob|mailto|tel|javascript):/.test(value)) return value;
      if (value.trim() !== value || /[\s<>"'`]/.test(value) || value.includes('\\')) return value;
      if (kind === 'navigation' || kind === 'pwa-or-canonical') { record('logical-route');return value; }
      if (kind === 'dynamic-prefix') {
        const pathname = value.split(/[?#]/)[0];
        if (file==='assets/index-BLVOhKhN.core.js' && value==='/' &&
            /^(?:\/\$\{t\}`,r=e\.caseSensitive|\/\$\{i\}`\):i===)/.test(text.slice(offset,offset+60))) {
          record('router-path');return value;
        }
        if (/^\/art\/(?:[\w.-]+\/)*[\w.-]*$|^\/pet\/art-[\w./-]*$/.test(pathname)) {
          record('prefix', {to:mediaPrefix+value, pendingSuffix:true});return mediaPrefix+value;
        }
        if (/^\/(?:assets|content)\/[\w./-]*$/.test(pathname)) {
          record('prefix', {to:releasePrefix+value,pendingSuffix:true});return releasePrefix+value;
        }
        record(/^(?:\/study|\/play|\/notes|\/assessment|\/session|\/progress|\/scholar|\/garden)(?:\/|$)/.test(pathname) ? 'logical-route-template':'unresolved-prefix');
        return value;
      }
      const jsModule = ['module','dynamic-import','module-url','worker','importScripts'].includes(kind);
      if (jsModule && !localRelative(value) && !value.startsWith('/') && !/^https?:/.test(value)) {
        record('unresolved-bare');return value;
      }
      if (kind === 'fetch' && !value.startsWith('/') && !/^https?:/.test(value)) {
        if (file==='preview/year8-batch6/entry.js' && value==='./candidates.json' && input.has('preview/year8-batch6/candidates.json')) {
          const target='preview/year8-batch6/candidates.json';
          const to=outputFor(target);
          record('resolved',{target,to});return to;
        }
        record('unresolved-document-relative');return value;
      }
      let url;
      try { url=new URL(value,documentURL(file)); } catch { record('unresolved-url');return value; }
      if (url.origin !== origin) { record('external', {origin:url.origin});return value; }
      if (stableURLs.has(url.pathname)) { record('stable-pwa-interface');return value; }
      let resolved;
      try { resolved=decodeURIComponent(url.pathname).slice(1); } catch { record('unresolved-url');return value; }
      if (input.has(resolved) && (!/\.html?$/.test(resolved)||kind==='html-resource')) {
        const next=outputFor(resolved)+url.search+url.hash;
        if(kind==='root-string'&&approvedDiagrams.has(resolved)){
          record('presentation-pinned',{target:resolved,to:next});return value;
        }
        record('resolved', {target:resolved, to:next});return next;
      }
      const withoutTrailing=resolved.replace(/\/$/,'');
      const candidatePrefix=withoutTrailing+'/';
      if (kind==='root-string' && /\/$/.test(value) && /^(?:assets|content|art|pet\/art-)/.test(resolved) &&
          files.some(item=>item.startsWith(candidatePrefix))) {
        const prefix=(resolved.startsWith('art/')||resolved.startsWith('pet/art-') ? mediaPrefix : releasePrefix)+value;
        record('prefix', {to:prefix,pendingSuffix:true});return prefix;
      }
      if (runtimeEdges.has(kind)) { record('missing-local', {requested:url.pathname});return value; }
      if (value.startsWith('/')) record(input.has(resolved)||input.has(path.posix.join(resolved,'index.html'))||bootstrapPaths.has(value) ? 'logical-route' : 'unclassified-root');
      return value;
    }
    const moduleBase=releasePrefix+'/'+file;
    if (/\.html?$/i.test(file)) html(text,file,edits,edges,map,moduleBase);
    else if (/\.m?js$/i.test(file)) javascript(text,file,0,edits,edges,map,moduleBase);
    else stylesheet(text,file,0,edits,edges,map);
    const transformed=edits.render();
    return {bytes:Buffer.from(/\.html?$/i.test(file)?JSON.stringify({html:transformed}):transformed),edges};
  }
  function inspectData(file, bytes) {
    const edges=[];
    if (!file.endsWith('.json')) return edges;
    let document;
    try { document=JSON.parse(bytes.toString('utf8')); } catch { return edges; }
    function inspect(value, pointer) {
      if (value && typeof value==='object') {
        for (const [key,entry] of Object.entries(value)) inspect(entry,pointer+'/'+key.replaceAll('~','~0').replaceAll('/','~1'));
      } else if (typeof value==='string' && /^\/(?!\/)/.test(value)) {
        const target=value.split(/[?#]/)[0].slice(1);
        if (input.has(target) && !/\.html?$/.test(target)) {
          const to=outputFor(target)+new URL(value,origin).search+new URL(value,origin).hash;
          edges.push({kind:'json-resource-value',status:stableURLs.has('/'+target)?'stable-pwa-presentation':'presentation-pinned',from:value,pointer,target,to});
        }
      }
    }
    inspect(document,'');
    return edges;
  }
  return {root,commit,input,version,mediaPrefix,releasePrefix,outputFor,transform,inspectData,excluded};
}

function validate(manifest) {
  const files = new Map(manifest.files.map(file=>[file.file,file]));
  const required = new Set(entrypoints);
  for (const file of required) {
    const row = files.get(file);
    if (!row) throw Error('Missing critical entry: '+file);
    for (const edge of row.edges) {
      if (edge.status==='resolved' && strictEdges.has(edge.kind)) required.add(edge.target);
      if (strictEdges.has(edge.kind) && ['missing-local','unresolved-bare','unresolved-url'].includes(edge.status)) {
        throw Error(`Invalid critical dependency ${file} → ${edge.from} (${edge.status})`);
      }
      if (edge.kind==='script-parse') throw Error(`Cannot inventory a critical script: ${file}: ${edge.detail}`);
    }
  }
  for (const row of files.values()) {
    for (const edge of row.edges) {
      if (edge.status==='prefix') {
        const destination=new URL(edge.to,origin);
        if (destination.origin!==origin || ![manifest.releasePrefix,manifest.mediaPrefix]
          .some(prefix=>destination.pathname.startsWith(prefix+'/'))) {
          throw Error(`Computed dependency prefix escapes release ${manifest.version}: ${row.file} → ${edge.to}`);
        }
      }
      if (!['resolved','presentation-pinned'].includes(edge.status)) continue;
      const target=files.get(edge.target);
      const resolved=new URL(edge.to,origin);
      if (!target || resolved.origin!==origin || resolved.pathname!==new URL(target.url,origin).pathname ||
          ![manifest.releasePrefix,manifest.mediaPrefix].some(prefix=>resolved.pathname.startsWith(prefix+'/'))) {
        throw Error(`Dependency escapes release ${manifest.version}: ${row.file} → ${edge.to}`);
      }
    }
  }
  for (const [route,url] of Object.entries(manifest.routes||{})) {
    if (!route.startsWith('/') || !url.startsWith(manifest.releasePrefix+'/') || ![...files.values()].some(file=>file.url===url)) {
      throw Error(`Route escapes release ${manifest.version}: ${route} → ${url}`);
    }
  }
  return [...required].sort();
}

export {validate};

function essentialFiles(manifest) {
  const resources=new Map(manifest.files.map(file=>[file.file,file]));
  const result={};
  for (const root of new Set(Object.values(manifest.routes))) {
    const page=manifest.files.find(file=>file.url===root);
    const queue=new Set([page]);
    const urls=new Set();
    for(const file of queue) for(const edge of file.edges) {
      if(edge.status!=='resolved')continue;
      if (!['module','html-script','css-import'].includes(edge.kind) && !(edge.kind==='html-resource'&&edge.target.endsWith('.css')))continue;
      urls.add(edge.to);queue.add(resources.get(edge.target));
    }
    result[root]=[...urls].sort();
  }
  return result;
}

function bootstrapShell(route, bootstrapURL) {
  const variant=route==='index.html'?'home':route==='study/maths/higher-practice/index.html'?'maths':null;
  const marker=variant?`<meta name="lux-startup-release" content="3d252bedc0220001/${variant}">`:'';
  const watchdog=`<script>(function(){var show=function(){if(document.documentElement.dataset.sgBootstrap)return;document.getElementById('sg-opening').hidden=true;document.getElementById('sg-bootstrap-unavailable').hidden=false};document.getElementById('sg-start-module').addEventListener('error',show);setTimeout(show,12000)})();</script>`;
  return Buffer.from(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${marker}<meta name="apple-mobile-web-app-capable" content="yes"><title>Scholar Garden</title><link rel="manifest" href="/__grok/manifest.webmanifest"><link rel="apple-touch-icon" href="/__grok/icon-180.png"></head><body><main><h1>Scholar Garden</h1><p id="sg-opening">Checking the learning session. Keep this app and its browser data.</p><section id="sg-bootstrap-unavailable" role="alert" hidden><p>The release checker could not load. Your answers and progress stay on this device.</p><button onclick="location.reload()">Check again safely</button></section><noscript>JavaScript is required to check the release safely.</noscript></main><script id="sg-start-module" type="module" src="${bootstrapURL}"></script>${watchdog}</body></html>`);
}

function exportedNames(bytes) {
  const tree=parseJS(bytes.toString('utf8'),{ecmaVersion:'latest',sourceType:'module'});
  const names=[];
  for(const declaration of tree.body) {
    if(declaration.type!=='ExportNamedDeclaration')continue;
    const node=declaration.declaration;
    if(node?.id?.name)names.push(node.id.name);
    for(const variable of node?.declarations||[])if(variable.id.type==='Identifier')names.push(variable.id.name);
    for(const item of declaration.specifiers)names.push(item.exported.name);
  }
  return names;
}

async function build(output, pairs, productionMaintenance) {
  if (pairs.length<4 || pairs.length%2) throw Error('Usage: node build.mjs OUTPUT STAGED_ROOT SOURCE_SHA STAGED_ROOT SOURCE_SHA [...]');
  output=path.resolve(output);
  try {await lstat(output);throw Error('Output already exists; use a fresh directory');}
  catch (error) {if(error.code!=='ENOENT')throw error;}
  const recipeInputs=(await Promise.all([own,bootstrapFile,legacyFile,path.join(path.dirname(own),'pnpm-lock.yaml')].map(file=>readFile(file)))).map(unixLines);
  const localOnly=!productionMaintenance;
  const mode=localOnly?'local':'production-maintenance';
  const recipe=sha256(Buffer.concat([...recipeInputs,Buffer.from(mode)]));
  const initial=[];
  for(let index=0;index<pairs.length;index+=2) initial.push(await prepare(path.resolve(pairs[index]),pairs[index+1],recipe));
  const emitted=new Map(), summaries=[], candidates=[], startupPages=new Set();
  let total=0;
  for (const item of initial) {
    const manifest={schema:1,origin,version:item.version,source:item.commit,recipe,excludedDevelopmentFiles:item.excluded,
      releasePrefix:item.releasePrefix,mediaPrefix:item.mediaPrefix,files:[],routes:{}};
    for (const [file,original] of item.input) {
      const staged=original.providedBy?execFileSync('git',['cat-file','blob',original.providedBy],{maxBuffer:32*1024*1024}):await readFile(path.join(item.root,file));
      if (sha256(staged)!==original.sha256) throw Error('Staged input changed during build: '+file);
      const input=original.normalized?unixLines(staged):staged;
      const result=textFile.test(file) ? item.transform(input.toString('utf8'),file) : {bytes:canonicalAsset(file,input),edges:item.inspectData(file,input)};
      const url=item.outputFor(file), digest=sha256(result.bytes);
      manifest.files.push({file,url,bytes:result.bytes.length,sha256:digest,sourceSha256:original.committedSha256,stagedSha256:original.sha256,edges:result.edges});
      if (/\.html?$/i.test(file)) {
        startupPages.add(file);
        manifest.routes['/'+file]=url;
        if (file.endsWith('/index.html')||file==='index.html') manifest.routes['/'+file.slice(0,-'index.html'.length)]=url;
      }
      if (emitted.has(url)) {
        if (emitted.get(url)!==digest) throw Error('Attempt to change immutable URL '+url);
      } else {
        await writeExclusive(path.join(output,'.'+url),result.bytes);
        total+=result.bytes.length;emitted.set(url,digest);
      }
    }
    manifest.criticalFiles=validate(manifest);
    manifest.review=manifest.files.flatMap(file=>file.edges.filter(edge=>edge.status.startsWith('unresolved')||edge.status==='missing-local')
      .map(edge=>({file:file.file,critical:manifest.criticalFiles.includes(file.file),...edge})));
    const pwa=JSON.parse(await readFile(path.join(item.root,'__grok/manifest.webmanifest'),'utf8'));
    const absentIcons=(pwa.icons||[]).map(icon=>new URL(icon.src,origin).pathname).filter(icon=>!emitted.has(icon));
    const manifestBytes=Buffer.from(JSON.stringify(manifest,null,2)+'\n');
    const report=path.join(output,'reports',item.version+'.json');
    await writeExclusive(report,manifestBytes);
    const descriptorURL=item.releasePrefix+'/release.json';
    const descriptor=Buffer.from(JSON.stringify({schema:2,id:item.version,source:item.commit,origin,localOnly,
      storageContract,dependencyManifestSha256:sha256(manifestBytes),activationAllowed:productionMaintenance,routes:manifest.routes,
      mediaPrefix:item.mediaPrefix,resources:Object.fromEntries(manifest.files.filter(file=>!file.url.endsWith('.shell.json')).map(file=>['/'+file.file,file.url])),
      integrity:Object.fromEntries(manifest.files.map(file=>[file.url,file.sha256])),essential:essentialFiles(manifest)})+'\n');
    await writeExclusive(path.join(output,'.'+descriptorURL),descriptor);
    total+=descriptor.length;emitted.set(descriptorURL,sha256(descriptor));
    candidates.push({id:item.version,descriptor:descriptorURL,descriptorSha256:sha256(descriptor)});
    summaries.push({release:item.version,source:item.commit,files:manifest.files.length,criticalFiles:manifest.criticalFiles.length,
      dependencyEdges:manifest.files.reduce((sum,file)=>sum+file.edges.length,0),reviewEdges:manifest.review.length,
      criticalReviewEdges:manifest.review.filter(edge=>edge.critical).length,absentIcons,
      routes:Object.keys(manifest.routes).length,
      presentationReferences:manifest.files.reduce((sum,file)=>sum+file.edges.filter(edge=>edge.status==='presentation-pinned').length,0),
      stablePWAReferences:manifest.files.reduce((sum,file)=>sum+file.edges.filter(edge=>edge.status==='stable-pwa-presentation').length,0),
      excludedDevelopmentFiles:item.excluded,
      sharedMediaFiles:manifest.files.filter(file=>file.url.startsWith(item.mediaPrefix+'/')).length,
      bytesWithoutSharing:manifest.files.reduce((sum,file)=>sum+file.bytes,0),manifestBytes:manifestBytes.length,
      manifestSha256:sha256(manifestBytes),descriptorBytes:descriptor.length,report});
  }
  const stable={};
  async function addStartup(file,bytes) {
    const url='/'+file;
    await writeExclusive(path.join(output,file),bytes);
    total+=bytes.length;emitted.set(url,sha256(bytes));
    stable[url]={sha256:sha256(bytes),bytes:bytes.length};
  }
  const bootstrapURL=`/_sg/start-${recipe.slice(0,16)}.mjs`;
  const source=recipeInputs[1].toString('utf8');
  const modeDefinition='const localOnly = true;';
  if (source.split(modeDefinition).length!==2) throw Error('The stable bootstrap site binding is missing or ambiguous');
  await addStartup(bootstrapURL.slice(1),Buffer.from(source.replace(modeDefinition,`const localOnly = ${localOnly};`)));
  const bridgeURL=`/_sg/legacy-${recipe.slice(0,16)}.mjs`;
  await addStartup(bridgeURL.slice(1),unixLines(await readFile(legacyFile)));
  for(const file of startupPages) await addStartup(file,bootstrapShell(file,bootstrapURL));
  for(const file of ['assets/durable-study-evidence-20261018.js','assets/daily-completed-session-receipts-20261024.js','study/maths/higher-practice/practice.js']) {
    const exports=exportedNames(await readFile(path.join(initial[0].root,file)));
    await addStartup(file,Buffer.from(`import {stopLegacyEntry} from ${JSON.stringify(bridgeURL)};\nstopLegacyEntry();\n`+
      exports.map(name=>`export const ${name}=undefined;`).join('\n')+'\n'));
  }
  await addStartup('release-pointer.json',Buffer.from(JSON.stringify({schema:1,origin,localOnly,generation:1,
    state:localOnly?'active':'maintenance',current:candidates[0],rollback:candidates[1]},null,2)+'\n'));
  if (total>=ceiling) throw Error(`Two-release payload exceeds strict budget: ${total} bytes`);
  const startupBytes=Object.values(stable).reduce((sum,file)=>sum+file.bytes,0);
  const report={schema:1,mode,productionPointer:false,readyToDeploy:false,bytesPublishedPayload:total,byteLimit:ceiling,
    localBootstrapFiles:stable,candidates,deduplicatedBytes:summaries.reduce((sum,item)=>sum+item.bytesWithoutSharing+item.descriptorBytes,0)+startupBytes-total,
    uniquePayloadFiles:emitted.size,releases:summaries};
  await writeExclusive(path.join(output,'reports','summary.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}

if (process.argv[1] && path.resolve(process.argv[1])===own) {
  const [, , output, ...pairs]=process.argv;
  if (!output) throw Error('An unused local output directory is required');
  const productionMaintenance=pairs[0]==='--production-maintenance';
  if (productionMaintenance) pairs.shift();
  await build(output,pairs,productionMaintenance);
}


