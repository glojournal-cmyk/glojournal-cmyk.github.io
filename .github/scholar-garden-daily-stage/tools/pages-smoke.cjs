const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

const origin='https://glojournal-cmyk.github.io';
const routes=['/','/study/french/practise/','/study/latin/practise/','/study/biology/practise/',
  '/study/chemistry/practise/','/study/physics/practise/','/study/english/practise/','/study/maths/higher-practice/'];
const type={
  '.html':['text/html'],'.json':['application/json'],'.webmanifest':['application/manifest+json','application/json'],
  '.mjs':['text/javascript','application/javascript'],'.js':['text/javascript','application/javascript'],
  '.css':['text/css'],'.png':['image/png'],'.svg':['image/svg+xml']
};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');

async function smoke(directory, phase, generation, server=origin) {
  assert.ok(['stage','maintenance','active','rollback'].includes(phase),'Unknown publication phase');
  assert.ok(server===origin||/^http:\/\/127\.0\.0\.1:\d+$/.test(server),'Unknown test or production host');
  const load=file=>JSON.parse(fs.readFileSync(path.join(directory,file),'utf8'));
  const summary=load('reports/summary.json');
  const baked=load('release-pointer.json');
  assert.equal(summary.mode,'production-maintenance');
  assert.equal(baked.state,'maintenance');
  assert.equal(baked.origin,origin);
  async function read(url, expected, extension=path.extname(new URL(url,origin).pathname)) {
    const address=new URL(url,server);
    assert.equal(address.origin,server);
    const response=await fetch(address,{redirect:'error',cache:'no-store',headers:{'cache-control':'no-cache'},
      signal:AbortSignal.timeout(12000)});
    assert.equal(response.status,200,url);
    const mime=response.headers.get('content-type')?.split(';')[0].trim();
    if(type[extension])assert.ok(type[extension].includes(mime),`${url} MIME: ${mime}`);
    const body=Buffer.from(await response.arrayBuffer());
    if(expected)assert.equal(sha(body),expected,url);
    return body;
  }
  const files=new Map();
  const allow=(file,digest,extension)=>{
    assert.match(digest,/^[a-f0-9]{64}$/,file);
    if(files.has(file))assert.equal(files.get(file).digest,digest,file);
    files.set(file,{digest,extension});
  };
  for(const ref of [baked.current,baked.rollback]){
    const descriptor=load('.'+ref.descriptor);
    allow(ref.descriptor,ref.descriptorSha256);
    for(const route of routes){
      const shell=descriptor.routes[route];
      assert.ok(shell?.startsWith(`/releases/${ref.id}/`),route);
      allow(shell,descriptor.integrity[shell]);
      for(const resource of descriptor.essential[shell]||[]){
        const pathname=new URL(resource,origin).pathname;
        if(phase==='stage'&&!pathname.startsWith(`/releases/${ref.id}/`))continue;
        allow(resource,descriptor.integrity[pathname]);
      }
    }
  }
  if(phase!=='stage'){
    assert.ok(Number.isSafeInteger(generation)&&generation>=1,'Specify the approved pointer generation');
    const pointer=JSON.parse(await read('/release-pointer.json'));
    const rollback=phase==='rollback';
    assert.deepEqual(pointer,{...baked,generation,state:phase==='maintenance'?'maintenance':'active',
      current:rollback?baked.rollback:baked.current,rollback:rollback?baked.current:baked.rollback});
    for(const route of routes)allow(route,summary.localBootstrapFiles[route+'index.html'].sha256,'.html');
    for(const [file,record] of Object.entries(summary.localBootstrapFiles)){
      if(file.startsWith('/_sg/')||file.startsWith('/__grok/')||['/favicon.svg','/assets/durable-study-evidence-20261018.js',
        '/assets/daily-completed-session-receipts-20261024.js','/study/maths/higher-practice/practice.js'].includes(file))
        allow(file,record.sha256);
    }
  }
  const pending=[...files];
  for(let i=0;i<pending.length;i+=8)
    await Promise.all(pending.slice(i,i+8).map(([url,{digest,extension}])=>read(url,digest,extension)));
  return {phase,generation:phase==='stage'?null:generation,server,checked:files.size+(phase==='stage'?0:1),pass:true};
}

if(require.main===module) {
  const [directory,phase,generation]=process.argv.slice(2);
  smoke(directory,phase,Number(generation)).then(result=>console.log(JSON.stringify(result))).catch(error=>{
    console.error(error.message);
    process.exitCode=1;
  });
}
module.exports={smoke};
