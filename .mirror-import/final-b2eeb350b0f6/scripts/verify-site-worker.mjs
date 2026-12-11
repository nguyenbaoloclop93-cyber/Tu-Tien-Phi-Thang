import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,webcrypto} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';

// Verify the generated Worker in memory. No HTTP server, browser, network,
// account session or source rewrite is involved. Run after prepare:release/build.
// Usage: node scripts/verify-site-worker.mjs --output docs/SITES_R3_QA_WORKER.json
const root=fileURLToPath(new URL('../',import.meta.url));
const mime=Object.freeze({
 '.js':'text/javascript','.json':'application/json','.css':'text/css',
 '.html':'text/html','.webmanifest':'application/manifest+json',
 '.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg',
 '.svg':'image/svg+xml','.woff':'font/woff','.txt':'text/plain'
});
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const object=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const args=process.argv.slice(2);
let output;
for(let i=0;i<args.length;i++){
 if(args[i]==='--output'&&!output&&args[i+1]&&!args[i+1].startsWith('--'))output=path.resolve(root,args[++i]);
 else if(args[i]==='--help'&&args.length===1){
  console.log('Usage: node scripts/verify-site-worker.mjs [--output docs/SITES_R3_QA_WORKER.json]');
  process.exit(0);
 }else throw Error('Unknown or incomplete argument: '+args[i]);
}

let checkCount=0;
const counts={manifest:0,assetBytesAndMime:0,staticHead:0,serviceWorker:0,release:0,identity:0,routing:0,excludedRoutes:0};
function check(condition,group,message){
 if(!condition)throw Error('Worker verification failed ['+group+']: '+message);
 checkCount++;counts[group]++;
}
function equal(actual,expected,group,message){check(actual===expected,group,message+' (expected '+expected+', received '+actual+')');}
async function runtimeFiles(dir=path.join(root,'dist'),prefix=''){
 const files=[];
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='server'||entry.name.startsWith('qa-'))continue;
  const name=prefix+entry.name;if(name==='access-check.json')continue;
  if(entry.isDirectory())files.push(...await runtimeFiles(path.join(dir,entry.name),name+'/'));
  else if(entry.isFile())files.push(name);
  else throw Error('Unexpected runtime filesystem entry: '+name);
 }
 return files.sort();
}

async function verify(){
 if(!globalThis.crypto)globalThis.crypto=webcrypto;
 const [manifestText,releaseBytes,workerBytes,previewText]=await Promise.all([
  fs.readFile(path.join(root,'docs/SITES_RUNTIME_MANIFEST.json'),'utf8'),
  fs.readFile(path.join(root,'dist/release.json')),
  fs.readFile(path.join(root,'dist/server/index.js')),
  fs.readFile(path.join(root,'scripts/preview.mjs'),'utf8')
 ]);
 const manifest=JSON.parse(manifestText),release=JSON.parse(releaseBytes);
 check(object(manifest)&&Array.isArray(manifest.files)&&manifest.files.length>0,'manifest','Missing runtime file records.');
 check(typeof manifest.release_id==='string'&&/^[a-zA-Z0-9.-]+$/.test(manifest.release_id),'manifest','Invalid release identifier.');
 const names=manifest.files.map(row=>row?.path);
 check(manifest.files.every(row=>object(row)&&typeof row.path==='string'&&/^[a-zA-Z0-9._/-]+$/.test(row.path)&&
  !row.path.startsWith('/')&&!row.path.split('/').some(part=>!part||part==='.'||part==='..'||part.startsWith('.')||part==='server'||part.startsWith('qa-'))&&
  !['release.json','access-check.json'].includes(row.path)&&Number.isSafeInteger(row.bytes)&&row.bytes>=0&&/^[0-9a-f]{64}$/.test(row.sha256)),
 'manifest','Invalid or forbidden runtime record.');
 equal(new Set(names).size,names.length,'manifest','Runtime paths must be unique.');
 check(same(names,[...names].sort()),'manifest','Runtime manifest must be sorted.');
 equal(sha256(JSON.stringify(manifest.files)),manifest.runtime_sha256,'manifest','Manifest aggregate digest.');
 equal(release.release_id,manifest.release_id,'release','Manifest and release identifier.');
 equal(release.runtime_sha256,manifest.runtime_sha256,'release','Release aggregate digest.');

 const shipped=[...names,'release.json'].sort();
 check(same(await runtimeFiles(),shipped),'manifest','Manifest omits a runtime file or contains a non-runtime file. Run prepare:release after the last source edit.');
 const rows=await Promise.all(manifest.files.map(async row=>{
  const bytes=await fs.readFile(path.join(root,'dist',row.path));
  equal(bytes.length,row.bytes,'manifest',row.path+' disk byte length.');
  equal(sha256(bytes),row.sha256,'manifest',row.path+' disk SHA-256.');
  return {...row,body:bytes};
 }));
 rows.push({path:'release.json',bytes:releaseBytes.length,sha256:sha256(releaseBytes),body:releaseBytes});
 const byPath=new Map(rows.map(row=>[row.path,row]));
 for(const required of ['index.html','sw.js','boot.js'])check(byPath.has(required),'release','Missing '+required+'.');

 // Also reject extra embedded assets, including a QA fixture accidentally
 // bundled in a file that was absent from the release manifest.
 const workerText=workerBytes.toString('utf8'),start=workerText.indexOf('\nconst assets='),end=workerText.indexOf(';\nconst types=',start);
 check(start>=0&&end>start,'manifest','Generated asset table was not found.');
 const embedded=JSON.parse(workerText.slice(start+'\nconst assets='.length,end));
 check(same(Object.keys(embedded).sort(),shipped.map(name=>'/'+name)),'manifest','Generated asset paths differ from the runtime manifest.');

 const originalFetch=globalThis.fetch;
 let networkRequests=0;
 globalThis.fetch=async()=>{networkRequests++;throw Error('Network is forbidden during generated Worker verification.');};
 try{
  const worker=(await import(pathToFileURL(path.join(root,'dist/server/index.js')).href+'?verify='+sha256(workerBytes))).default;
  check(worker&&typeof worker.fetch==='function','routing','Generated default export has no fetch handler.');
  const request=(route,options={})=>worker.fetch(new Request('https://site-worker-verifier.invalid'+route,options));
  const responseBytes=async response=>Buffer.from(await response.arrayBuffer());
  for(const row of rows){
   const type=mime[path.extname(row.path)];
   check(!!type,'assetBytesAndMime','Unsupported expected MIME for '+row.path+'.');
   const response=await request('/'+row.path);
   equal(response.status,200,'assetBytesAndMime',row.path+' GET status.');
   equal(response.headers.get('content-type'),type,'assetBytesAndMime',row.path+' MIME.');
   equal(response.headers.get('x-content-type-options'),'nosniff','assetBytesAndMime',row.path+' content-type guard.');
   equal(response.headers.get('cache-control'),'private, no-cache','assetBytesAndMime',row.path+' cache policy.');
   const body=await responseBytes(response);
   equal(body.length,row.bytes,'assetBytesAndMime',row.path+' response byte length.');
   equal(sha256(body),row.sha256,'assetBytesAndMime',row.path+' response SHA-256.');
   check(body.equals(row.body),'assetBytesAndMime',row.path+' response bytes differ from disk.');
   const head=await request('/'+row.path,{method:'HEAD'});
   equal(head.status,200,'staticHead',row.path+' HEAD status.');
   equal(head.headers.get('content-type'),type,'staticHead',row.path+' HEAD MIME.');
   equal((await responseBytes(head)).length,0,'staticHead',row.path+' HEAD body must be empty.');
  }

  const sw=byPath.get('sw.js').body.toString('utf8'),assetsMatch=sw.match(/\bconst\s+ASSETS\s*=\s*(\[[\s\S]*?\])\s*;/),lazyMatch=sw.match(/\bconst\s+LAZY_ASSETS\s*=\s*(\[[\s\S]*?\])\s*;/);
  check(!!assetsMatch,'serviceWorker','Missing literal ASSETS array.');
  check(!!lazyMatch,'serviceWorker','Missing literal LAZY_ASSETS array.');
  const assets=JSON.parse(assetsMatch[1]),lazyAssets=JSON.parse(lazyMatch[1]);
  check(Array.isArray(assets)&&assets.every(value=>typeof value==='string'),'serviceWorker','ASSETS must contain only file paths.');
  check(Array.isArray(lazyAssets)&&lazyAssets.every(value=>typeof value==='string'),'serviceWorker','LAZY_ASSETS must contain only file paths.');
  equal(new Set(assets).size,assets.length,'serviceWorker','Precache paths must be unique.');
  equal(new Set(lazyAssets).size,lazyAssets.length,'serviceWorker','On-demand paths must be unique.');
  check(assets.every(name=>!lazyAssets.includes(name)),'serviceWorker','Precache and on-demand paths must be disjoint.');
  const expectedCacheable=shipped.filter(name=>!['index.html','sw.js','access-check.json'].includes(name)).map(name=>'./'+name);
  const lazyImage=name=>/\.webp$/i.test(name)||/^\.\/assets\/items\/.*\.svg$/i.test(name);
  const expectedLazy=expectedCacheable.filter(lazyImage);
  const expectedPrecache=expectedCacheable.filter(name=>!lazyImage(name));
  check(same([...assets].sort(),expectedPrecache),'serviceWorker','Precache must contain shell/code/fonts/icons without catalog WebP or item SVG images.');
  check(same([...lazyAssets].sort(),expectedLazy),'serviceWorker','Every catalog WebP and item SVG must be listed for on-demand caching.');
  check(same([...assets,...lazyAssets].sort(),expectedCacheable),'serviceWorker','Cache partitions must cover every eligible runtime file.');
  const masterRasters=expectedLazy.filter(name=>name.startsWith('./assets/master/'));
  check(masterRasters.length>=32,'serviceWorker','Master R2 must retain at least 32 real runtime images.');
  check(masterRasters.every(name=>lazyAssets.includes(name)&&!assets.includes(name)),'serviceWorker','Master images must not be eagerly precached.');
  equal(sw.match(/\bconst\s+RELEASE\s*=\s*['"]([^'"]+)['"]/)?.[1],release.release_id,'release','Service worker release identifier.');
  equal(byPath.get('boot.js').body.toString('utf8').match(/\bconst\s+RELEASE\s*=\s*['"]([^'"]+)['"]/)?.[1],release.release_id,'release','Boot release identifier.');
  equal(byPath.get('index.html').body.toString('utf8').match(/name="app-version"\s+content="([^"]+)"/)?.[1],release.application_version,'release','HTML application version.');

  async function identity(headers,expectedStatus){
   const response=await request('/access-check.json',{headers});
   equal(response.status,expectedStatus,'identity','Identity HTTP status.');
   equal(response.headers.get('content-type'),'application/json','identity','Identity MIME.');
   check(response.headers.get('cache-control')?.includes('no-store')&&response.headers.get('cache-control')?.includes('private'),'identity','Identity must be private and never cached.');
   equal(response.headers.get('vary'),'Cookie','identity','Identity Vary header.');
   return response.json();
  }
  const anonymous=await identity({},401);
  check(same(anonymous,{}),'identity','Anonymous response must not disclose a scope.');
  const emailOnly=await identity({'oai-authenticated-user-email':'worker-qa@example.invalid'},401);
  check(same(emailOnly,{}),'identity','Email alone must not authenticate a user.');
  const userA='site-worker-verifier-synthetic-a',userB='site-worker-verifier-synthetic-b',email='worker-qa@example.invalid';
  const a=await identity({'oai-authenticated-user-id':userA,'oai-authenticated-user-email':email},200);
  const b=await identity({'oai-authenticated-user-id':userB,'oai-authenticated-user-email':email},200);
  for(const [id,record] of [[userA,a],[userB,b]]){
   equal(record.site,'tu-tien-phi-thang','identity','Authenticated Site identifier.');
   equal(record.scope,sha256('ttpt-slot-owner/'+id),'identity','Scope must derive from the authenticated user ID.');
   equal(record.legacy,false,'identity','Synthetic identities must not receive legacy owner access.');
   check(!Object.hasOwn(record,'email')&&!Object.hasOwn(record,'id'),'identity','Response should expose scope rather than raw identity.');
  }
  check(a.scope!==b.scope,'identity','Two authenticated users must have distinct scopes even when email is identical.');
  const again=await identity({'oai-authenticated-user-id':userA},200);
  equal(again.scope,a.scope,'identity','Scope must remain stable without the email header.');

  for(const route of ['/','/?v='+release.release_id,'/app.js?v='+release.release_id]){
   const response=await request(route),expected=byPath.get(route.startsWith('/app.js')?'app.js':'index.html');
   equal(response.status,200,'routing',route+' status.');
   check((await responseBytes(response)).equals(expected.body),'routing',route+' must return the exact runtime bytes.');
  }
  const rootHead=await request('/',{method:'HEAD'});
  equal(rootHead.status,200,'staticHead','Root HEAD status.');
  equal((await responseBytes(rootHead)).length,0,'staticHead','Root HEAD body must be empty.');
  const missing=await request('/__site-worker-verifier-missing__.js');
  equal(missing.status,404,'routing','Missing assets must not fall back to HTML.');
  equal(await missing.text(),'Not found','routing','Missing asset body.');
  for(const route of ['/','/app.js','/access-check.json'])for(const method of ['POST','PUT','PATCH','DELETE']){
   const response=await request(route,{method});
   equal(response.status,405,'routing',method+' '+route+' must be rejected.');
   equal((await responseBytes(response)).length,0,'routing',method+' '+route+' rejection body.');
  }

  const qaRoutes=[...previewText.matchAll(/['"](qa-[^"'\\]+)['"]\s*:/g)].map(match=>'/'+match[1]);
  check(qaRoutes.length>0,'excludedRoutes','Could not discover the preview-only QA routes.');
  const excludedRoutes=[...new Set([...qaRoutes,
   '/qa-check.html','/qa-sites-beta-storage-browser.js',
   '/server/index.js','/server/access.js','/scripts/build.mjs','/scripts/preview.mjs',
   '/scripts/verify-site-worker.mjs','/tests/browser.html','/tests/fixtures/v0.4.0.json',
   '/docs/SITES_RUNTIME_MANIFEST.json','/.openai/hosting.json','/AGENTS.md'
  ])].sort();
  for(const route of excludedRoutes){
   equal((await request(route)).status,404,'excludedRoutes',route+' must not be publicly packaged.');
   check(!Object.hasOwn(embedded,route),'excludedRoutes',route+' must be absent from the generated asset table.');
  }
  equal(networkRequests,0,'routing','Verification must not perform network requests.');
  return {
   status:'PASS',checkedAt:new Date().toISOString(),releaseId:release.release_id,
   applicationVersion:release.application_version,runtimeSha256:manifest.runtime_sha256,
   generatedWorkerSha256:sha256(workerBytes),generatedWorkerBytes:workerBytes.length,
   runtimeAssetsCompared:rows.length,staticHeadRequests:rows.length+1,precacheAssets:assets.length,lazyAssets:lazyAssets.length,lazyMasterRasters:masterRasters.length,
   excludedRoutesChecked:excludedRoutes.length,syntheticUsers:2,distinctAccountScopes:true,
   networkRequests,checkCount,checks:counts,
   scope:'Generated Worker responses invoked locally; excludes browser, deployment and live identity-provider verification.'
  };
 }finally{globalThis.fetch=originalFetch;}
}

const result=await verify();
const json=JSON.stringify(result,null,2)+'\n';
if(output){await fs.mkdir(path.dirname(output),{recursive:true});await fs.writeFile(output,json);}
process.stdout.write(json);
