import {spawn} from 'node:child_process';
import {readFile, stat} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const mime = {'.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'};

export async function serve(root, port = 0) {
  root = path.resolve(root);
  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      if (url.pathname === '/__fixture') {
        response.writeHead(200, {'Content-Type': 'text/html'}).end('<!doctype html><title>Fixture</title>');
        return;
      }
      let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      const relative = path.relative(root, file);
      if (relative.startsWith('..') || path.isAbsolute(relative)) throw Error('Outside site');
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const contents = await readFile(file);
      response.writeHead(200, {'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store'}).end(contents);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return {server, origin: 'http://127.0.0.1:' + server.address().port};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [program, ...args] = process.argv.slice(2);
  const site = path.resolve(process.env.SITE ?? 'staging/public');
  const {server, origin} = await serve(site, Number(process.env.QA_PORT ?? 0));
  try {
    const child = spawn(process.execPath, [program, ...args], {
      env: {...process.env, SITE: site, QA_BASE_URL: origin}, stdio: 'inherit'
    });
    process.exitCode = await new Promise((resolve, reject) => {
      child.on('error', reject);
      child.on('exit', (code, signal) => resolve(signal ? 1 : code));
    });
  } finally {
    server.close();
  }
}
