// Generate readable canonical modules first, then compile an independent client.
// Only a complete, validated staging tree can replace .build/runtime.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {parse} from 'acorn';
import {compileRuntime} from './compile-runtime.mjs';
import {MIME,listFiles,publicSource,relativePath,sourceSnapshot,writeManifest,promoteRuntime} from './client-artifact.mjs';

const projectRoot=path.resolve('.'),sourceDist=path.join(projectRoot,'dist');
for(const generator of ['generate-catalogs.mjs','generate-ui-assets.mjs']){
  const result=spawnSync(process.execPath,[path.join(projectRoot,'scripts',generator)],{cwd:projectRoot,stdio:'inherit'});
  if(result.error || result.status!==0)throw Error('Canonical generation failed: '+generator,{cause:result.error});
}
const source=await sourceSnapshot(projectRoot);
const {VERSION}=await import(pathToFileURL(path.join(sourceDist,'game/data.js')));
const buildRoot=path.join(projectRoot,'.build');
await fs.mkdir(buildRoot,{recursive:true});
const stagingRoot=await fs.mkdtemp(path.join(buildRoot,'staging-')),outputDist=path.join(stagingRoot,'dist');
await fs.mkdir(outputDist);

// The compiler returns bytes and a graph parsed from those exact emitted bytes.
// The stage writer is the sole owner of filesystem output.
try{
  const canonical=await listFiles(sourceDist,{accept:publicSource,
    skipDirectory:name=>name.split('/').some(part=>part.startsWith('.')||part==='server'||part.startsWith('qa-'))});
  const entries=canonical.filter(name=>name.endsWith('.js')&&name!=='sw.js');
  const compiled=await compileRuntime({projectRoot,sourceDist,outputDist,entries});
  const output=new Map();
  for(const name of canonical)output.set(name,await fs.readFile(path.join(sourceDist,name)));
  const emitted=new Set();
  for(const file of compiled.outputs){
    const name=relativePath(file.path);
    if(!publicSource(name)||name==='sw.js'||!MIME[path.extname(name)])throw Error('Forbidden compiler output: '+name);
    if(emitted.has(name))throw Error('Duplicate compiler output: '+name);
    if(typeof file.contents!=='string' && !(file.contents instanceof Uint8Array))throw Error('Invalid compiler bytes: '+name);
    emitted.add(name);output.set(name,Buffer.from(file.contents));
  }
  for(const name of entries)if(!emitted.has(name))throw Error('Compiler omitted public module: '+name);
  for(const name of output.keys())if(!MIME[path.extname(name)])throw Error('Unknown client asset: '+name);

  const graph={};
  for(const name of [...output.keys()].filter(name=>name.endsWith('.js')&&name!=='sw.js').sort()){
    const imports=compiled.graph[name];
    if(!Array.isArray(imports))throw Error('Missing emitted module graph: '+name);
    graph[name]=imports.map(item=>{
      const target=relativePath(item.path);
      if(item.external||!output.has(target)||!publicSource(target)||!target.endsWith('.js'))throw Error('Missing emitted dependency '+target+' from '+name);
      if(!['import-statement','dynamic-import'].includes(item.kind))throw Error('Unsupported module dependency kind: '+item.kind);
      return {path:target,kind:item.kind};
    });
  }
  for(const name of Object.keys(compiled.graph))if(!Object.hasOwn(graph,name))throw Error('Graph describes an unshipped module: '+name);
  const eager=new Set();
  function visit(name){
    if(eager.has(name))return;
    if(!Object.hasOwn(graph,name))throw Error('Missing eager module: '+name);
    eager.add(name);for(const dependency of graph[name])if(dependency.kind!=='dynamic-import')visit(dependency.path);
  }
  visit('start.js');visit('app.js');
  const urgent=new Set(['start.js','scope.js','session.js']);
  const links=[...eager].map(name=>'<link rel="modulepreload"'+(urgent.has(name)?' fetchpriority="high"':'')+' href="./'+name+'">').join('');
  let index=output.get('index.html')?.toString('utf8');
  if(!index||!index.includes('</head>'))throw Error('Missing client HTML head.');
  index=index.replace(/<!--opt-preloads-->[\s\S]*?<!--\/opt-preloads-->/g,'')
    .replace('</head>','<!--opt-preloads-->'+links+'<!--/opt-preloads--></head>');
  output.set('index.html',Buffer.from(index));

  // Only replace the initializers of the real declarations. The worker body is
  // kept readable and intact, and the hash follows every emitted cache byte.
  const workerTemplate=output.get('sw.js')?.toString('utf8');
  if(!workerTemplate)throw Error('Missing canonical service worker.');
  const workerAst=parse(workerTemplate,{ecmaVersion:'latest',sourceType:'script'}),fields={};
  for(const statement of workerAst.body)if(statement.type==='VariableDeclaration')for(const declaration of statement.declarations){
    if(declaration.id.type==='Identifier'&&['CACHE','ASSETS'].includes(declaration.id.name)){
      if(fields[declaration.id.name]||!declaration.init)throw Error('Ambiguous worker cache declaration.');
      fields[declaration.id.name]=declaration.init;
    }
  }
  if(!fields.CACHE||!fields.ASSETS)throw Error('Missing worker cache declarations.');
  function workerWith(cache,assets){
    let worker=workerTemplate;
    const edits=[{...fields.CACHE,value:JSON.stringify(cache)},{...fields.ASSETS,value:JSON.stringify(assets,null,2)}];
    for(const edit of edits.sort((a,b)=>b.start-a.start))worker=worker.slice(0,edit.start)+edit.value+worker.slice(edit.end);
    return worker;
  }
  const cachePaths=[...output.keys()].filter(name=>name!=='sw.js'&&name!=='access-check.json'&&!name.endsWith('.html')).sort();
  const cacheHash=createHash('sha256');
  for(const name of cachePaths)cacheHash.update(name+'\n').update(output.get(name)).update('\n');
  cacheHash.update(workerWith('generated',[]));
  const cacheName='tu-tien-shell-'+VERSION+'-cancovungdao-'+cacheHash.digest('hex').slice(0,12);
  output.set('sw.js',Buffer.from(workerWith(cacheName,cachePaths.map(name=>'./'+name))));

  for(const [name,bytes] of [...output].sort(([a],[b])=>a<b?-1:a>b?1:0)){
    const file=path.join(outputDist,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
  }
  // The Sites adapter retains dynamic account authentication. Its embedded map
  // is made from the same client bytes, excluding the standalone Beta scope.
  const assets={},types={};
  for(const [name,bytes] of [...output].sort(([a],[b])=>a<b?-1:a>b?1:0))if(name!=='access-check.json'){
    assets['/'+name]=bytes.toString('base64');types['/'+name]=MIME[path.extname(name)];
  }
  const auth=await fs.readFile(path.join(projectRoot,'server/access.js'),'utf8');
  const adapter=auth+'\nconst assets='+JSON.stringify(assets)+';\nconst types='+JSON.stringify(types)+`;
export default {async fetch(request){
 const url=new URL(request.url),key=url.pathname==='/'?'/index.html':url.pathname;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 if(key==='/access-check.json')return access(request);
 if(!Object.hasOwn(assets,key))return new Response('Not found',{status:404});
 const bytes=request.method==='HEAD'?null:Uint8Array.from(atob(assets[key]),ch=>ch.charCodeAt(0));
 return new Response(bytes,{headers:{'Content-Type':types[key],'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff'}});
}};`;
  await fs.mkdir(path.join(stagingRoot,'sites/server'),{recursive:true});
  await fs.writeFile(path.join(stagingRoot,'sites/server/index.js'),adapter);
  await fs.mkdir(path.join(stagingRoot,'sites/.openai'),{recursive:true});
  await fs.copyFile(path.join(projectRoot,'.openai/hosting.json'),path.join(stagingRoot,'sites/.openai/hosting.json'));
  await fs.writeFile(path.join(stagingRoot,'package.json'),JSON.stringify({private:true,type:'module'},null,2)+'\n');
  const manifest=await writeManifest(projectRoot,stagingRoot,{compiler:compiled.compiler,
    compilerDiagnostics:compiled.diagnostics,clientGraph:graph,entryPoints:['start.js','app.js']},source);
  await promoteRuntime(projectRoot,stagingRoot);
  console.log(JSON.stringify({status:'PASS',runtime:'.build/runtime',publicAssets:output.size,
    eagerModules:eager.size,precacheAssets:cachePaths.length,cacheName,
    canonicalSha256:manifest.source.sha256,compiledClientSha256:manifest.clientSha256,compiler:manifest.compiler}));
}catch(error){
  await fs.rm(stagingRoot,{recursive:true,force:true});
  throw error;
}
