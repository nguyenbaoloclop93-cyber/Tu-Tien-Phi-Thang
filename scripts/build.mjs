import fs from 'node:fs/promises';
import path from 'node:path';
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.txt':'text/plain'};
const types={},assets={};
// Flatten only the initial static graph. Optional import() screens must remain
// absent from this list; modulepreload can otherwise parse them before navigation.
async function preloadModules(entries){
 const seen=new Set();
 async function visit(file){
  if(seen.has(file))return;
  seen.add(file);
  const source=await fs.readFile(file,'utf8');
  const imports=/^[ \t]*(?:import\s+(?!\()(?:(?:[\w$*,{}\s])+?\s+from\s+)?|export\s+(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+)['"]([^'"]+)['"]/gm;
  const dependencies=[...source.matchAll(imports)].map(match=>match[1]).filter(specifier=>specifier.startsWith('.'));
  await Promise.all(dependencies.map(specifier=>visit(path.normalize(path.join(path.dirname(file),specifier)))));
 }
 await Promise.all(entries.map(visit));
 return [...seen].map(file=>'./'+path.relative('dist',file)).sort();
}
const preloads=(await preloadModules(['dist/start.js','dist/app.js'])).map(src=>'<link rel="modulepreload" href="'+src+'">').join('');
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
