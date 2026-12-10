import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {VERSION} from '../dist/game/data.js';
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.txt':'text/plain'};
const types={},assets={};
// Preload only the eager static graph. modulepreload also parses/compiles, so
// preloading lazy screens would undo their memory and cold-start savings.
const eager=new Set();
async function preloadModule(file){
 if(eager.has(file))return;eager.add(file);
 const source=await fs.readFile(file,'utf8');
 const imports=source.matchAll(/\b(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"](\.[^'"]+)['"]/g);
 for(const match of imports)await preloadModule(path.normalize(path.join(path.dirname(file),match[1])));
}
await preloadModule('dist/start.js');await preloadModule('dist/app.js');
// Preserve bootstrap order. Alphabetical preloads put scope/session/start
// behind the whole game graph and delayed the required access check.
const bootModules=new Set(['dist/start.js','dist/scope.js','dist/session.js']);
const preloads=[...eager].map(file=>'<link rel="modulepreload"'+(bootModules.has(file)?' fetchpriority="high"':'')+' href="./'+path.relative('dist',file)+'">').join('');
const indexFile=await fs.readFile('dist/index.html','utf8');
const cleanIndex=indexFile.replace(/<!--opt-preloads-->[\s\S]*?<!--\/opt-preloads-->/,'');
await fs.writeFile('dist/index.html',cleanIndex.replace('</head>','<!--opt-preloads-->'+preloads+'<!--/opt-preloads--></head>'));
async function walk(dir){
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  const full=path.join(dir,e.name),url='/'+path.relative('dist',full);
  if(e.name.startsWith('.')||/^(qa-|server$)/.test(e.name)||url==='/access-check.json')continue;
  if(e.isDirectory())await walk(full);else{
   types[url]=mime[path.extname(e.name)];
   if(!types[url])throw Error('Unknown asset: '+url);
   assets[url]=(await fs.readFile(full)).toString('base64');
  }
 }
}
await walk('dist');
// Every lazy module is cached for an already authenticated offline session.
// The cache key follows bytes, so a failed install cannot delete the active shell.
const cachePaths=Object.keys(assets).filter(url=>url!=='/sw.js'&&!url.endsWith('.html')).sort();
const hash=createHash('sha256');for(const url of cachePaths)hash.update(url+'\n'+assets[url]+'\n');
const swSource=await fs.readFile('dist/sw.js','utf8');
hash.update(swSource.replace(/const CACHE = ['"][^'"]+['"];/,'const CACHE = "generated";')
 .replace(/const ASSETS = \[[\s\S]*?\];/,'const ASSETS = [];'));
const cacheName='tu-tien-shell-'+VERSION+'-cancovungdao-'+hash.digest('hex').slice(0,12);
const sw=swSource.replace(/const CACHE = '[^']+';/,'const CACHE = '+JSON.stringify(cacheName)+';')
 .replace(/const CACHE = "[^"]+";/,'const CACHE = '+JSON.stringify(cacheName)+';')
 .replace(/const ASSETS = \[[\s\S]*?\];/,'const ASSETS = '+JSON.stringify(cachePaths.map(url=>'.'+url),null,2)+';');
await fs.writeFile('dist/sw.js',sw);assets['/sw.js']=Buffer.from(sw).toString('base64');
const auth=await fs.readFile('server/access.js','utf8');
const code=auth+'\nconst assets='+JSON.stringify(assets)+';\nconst types='+JSON.stringify(types)+`;
export default {async fetch(request){
 const url=new URL(request.url),key=url.pathname==='/'?'/index.html':url.pathname;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 if(key==='/access-check.json')return access(request);
 if(!Object.hasOwn(assets,key))return new Response('Not found',{status:404});
 const bytes=request.method==='HEAD'?null:Uint8Array.from(atob(assets[key]),ch=>ch.charCodeAt(0));
 return new Response(bytes,{headers:{'Content-Type':types[key],'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff'}});
}};`;
await fs.mkdir('dist/server',{recursive:true});await fs.writeFile('dist/server/index.js',code);
await fs.mkdir('dist/.openai',{recursive:true});await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json');
console.log(Object.keys(assets).length+' game assets compiled.');
