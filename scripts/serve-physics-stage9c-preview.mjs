import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const {values} = parseArgs({options: {
  host: {type: 'string', default: '127.0.0.1'},
  port: {type: 'string', default: '4173'},
  cert: {type: 'string'}, key: {type: 'string'},
  rollback: {type: 'boolean'}
}});
const {host, port, cert, key, rollback} = values;
if (!!cert !== !!key) throw Error('Provide both --cert and --key to serve HTTPS.');
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const folders = new Set(['__grok','art','assets','assessment','content','extras','garden','pet','play','progress','repair','scholar','session','study']);
const permittedScience = new Set(['science-visuals-20261205','science-visuals-20261206','science-real-micrographs-20261206']);
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json',
  '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml',
  '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2', '.pdf':'application/pdf'};

function serve(request, response) {
  if (!['GET','HEAD'].includes(request.method)) return response.writeHead(405).end();
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname); }
  catch { return response.writeHead(400).end(); }
  const segments = pathname.split('/').filter(Boolean);
  const [top, second] = segments;
  if (segments.some(part => part.startsWith('.') || part.includes('\\') || part.includes(':')) ||
      (segments.length > 1 && !folders.has(top) && !(top==='qa-staging'&&permittedScience.has(second))))
    return response.writeHead(404).end();
  let file = path.resolve(root, '.' + pathname);
  if (file !== root && !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  if (fs.statSync(file,{throwIfNoEntry:false})?.isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) && fs.existsSync(file+'.html')) file += '.html';
  const type = types[path.extname(file)];
  if (!type || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return response.writeHead(404).end();
  response.writeHead(200, {'Content-Type':type, 'Cache-Control':'no-store', 'X-Robots-Tag':'noindex, nofollow'});
  if (request.method==='HEAD') return response.end();
  if (rollback && pathname==='/assets/physics-stage9c.js') {
    const source=fs.readFileSync(file,'utf8');
    return response.end(source.replace('PHYSICS_WORKBOOK_ISSUANCE = true','PHYSICS_WORKBOOK_ISSUANCE = false'));
  }
  fs.createReadStream(file).pipe(response);
}

const server=cert ? https.createServer({cert:fs.readFileSync(cert),key:fs.readFileSync(key)},serve) : http.createServer(serve);
server.listen(Number(port),host,()=>console.log((cert?'https':'http')+'://'+host+':'+server.address().port+'/?preview=physics-stage9c'));
