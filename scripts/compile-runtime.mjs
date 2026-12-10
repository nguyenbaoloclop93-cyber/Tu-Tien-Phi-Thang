// Build-only compiler. Canonical dist remains readable and is never overwritten.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {build, transform, version as esbuildVersion} from 'esbuild';
import {parse} from 'acorn';

const VERSION = '0.28.2';
const OPTIONS = Object.freeze({format:'esm', target:'esnext', charset:'utf8',
  minifyWhitespace:true, minifySyntax:false, minifyIdentifiers:false});
const publicCatalogs = new Set(['world.js','items.js','traits.js','arts.js','scrolls.js',
  'trades/production.js','trades/catalog.js','trades/materials.js','trades/remedies.js',
  'trades/sigils.js','trades/merchants.js','trades/supplies.js',
  'expansion/catalog.js','expansion/companion-catalog.js'].map(p=>'game/'+p));
const sourceOnly = p => /(?:-factory|-metadata|-eager)\.js$/.test(p) || p==='game/items-meta.js';
const posix = p => p.split(path.sep).join('/');
const relative = (root,file) => posix(path.relative(root,file));
const specifier = (from,to) => {const p=posix(path.relative(path.dirname(from),to));return p.startsWith('.')?p:'./'+p;};
const nameOf = n => n.type==='Identifier'?n.name:n.value;
const jsName = n => /^[A-Za-z_$][\w$]*$/.test(n)?n:JSON.stringify(n);

function within(root,file){
  const p=relative(root,file);
  if(!p || p.startsWith('../') || path.isAbsolute(p))throw Error('Compiler path escapes its artifact: '+file);
  return p;
}
function inputsByPath(meta,workingDir){
  return new Map(Object.entries(meta.inputs).map(([p,row])=>[path.resolve(workingDir,p),row]));
}
function eagerGraph(meta,workingDir,seeds){
  const inputs=inputsByPath(meta,workingDir), seen=new Set();
  function visit(file){
    if(seen.has(file))return;
    const row=inputs.get(file);if(!row)throw Error('Missing static graph input: '+file);
    seen.add(file);
    for(const item of row.imports){
      if(item.external)throw Error('Unresolved dependency in canonical graph: '+item.path);
      if(item.kind!=='dynamic-import')visit(path.resolve(workingDir,item.path));
    }
  }
  seeds.forEach(visit);return [...seen];
}

// Namespace inspection uses a fresh process, so a second build cannot reuse old
// ESM bindings after a source or generated-catalog change. It reads export names,
// never serializes catalog values or derives game state for the compiled output.
function exportNames(files){
  const code=`import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const files=JSON.parse(fs.readFileSync(0,'utf8')),result={};
for(const file of files)result[file]=Object.keys(await import(pathToFileURL(file)));
fs.writeSync(1,JSON.stringify(result));process.exit(0);`;
  const child=spawnSync(process.execPath,['--input-type=module','-e',code],
    {input:JSON.stringify(files),encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024});
  if(child.error || child.status!==0)throw Error('Cannot inspect compiler exports: '+(child.error?.message||child.stderr));
  return JSON.parse(child.stdout);
}

function rewriteBindings(source,file,sourceDist,coreRelativePath,contracts){
  const ast=parse(source,{ecmaVersion:'latest',sourceType:'module'}), edits=[];
  for(const node of ast.body){
    if(!node.source || typeof node.source.value!=='string' || !node.source.value.startsWith('.'))continue;
    const target=path.resolve(path.dirname(file),node.source.value), contract=contracts.get(target);
    if(!contract)continue;
    // Namespace/default/side-effect imports retain the original live facade.
    if(node.type==='ImportDeclaration'){
      if(!node.specifiers.length || node.specifiers.some(s=>s.type!=='ImportSpecifier'))continue;
      if(node.attributes?.length || node.assertions?.length)throw Error('Unsupported attributes on private import: '+relative(sourceDist,file));
      const names=node.specifiers.map(s=>{
        const name=nameOf(s.imported),alias=contract.aliases[name];
        if(!alias)throw Error('Missing private import '+name+' in '+relative(sourceDist,file));
        return alias+' as '+jsName(s.local.name);
      });
      edits.push({start:node.start,end:node.end,text:'import {'+names.join(',')+'} from '+JSON.stringify(coreRelativePath)+';'});
    }else if(node.type==='ExportNamedDeclaration'){
      const names=node.specifiers.map(s=>{
        if(s.type!=='ExportSpecifier')throw Error('Unsupported private export declaration');
        const name=nameOf(s.local),alias=contract.aliases[name];
        if(!alias)throw Error('Missing private re-export '+name+' in '+relative(sourceDist,file));
        return alias+' as '+jsName(nameOf(s.exported));
      });
      edits.push({start:node.start,end:node.end,text:'export {'+names.join(',')+'} from '+JSON.stringify(coreRelativePath)+';'});
    }else if(node.type==='ExportAllDeclaration' && !node.exported){
      const names=contract.names.filter(n=>n!=='default').map(n=>contract.aliases[n]+' as '+jsName(n));
      edits.push({start:node.start,end:node.end,text:'export {'+names.join(',')+'} from '+JSON.stringify(coreRelativePath)+';'});
    }
  }
  let result=source;
  for(const edit of edits.sort((a,b)=>b.start-a.start))result=result.slice(0,edit.start)+edit.text+result.slice(edit.end);
  return {source:result,sites:edits.length};
}

export async function compileRuntime({projectRoot,sourceDist,outputDist,entries}){
  if(esbuildVersion!==VERSION)throw Error('Compiler version mismatch; expected esbuild '+VERSION);
  const allowed=new Set(entries);
  for(const p of entries)if(sourceOnly(p)||p==='sw.js'||p.startsWith('server/')||p.startsWith('qa-'))throw Error('Forbidden compiler entry: '+p);
  for(const required of ['app.js','start.js','scope.js','session.js'])if(!allowed.has(required))throw Error('Missing runtime entry: '+required);
  const seeds=['app.js','start.js'].map(p=>path.join(sourceDist,p));
  const original=await build({absWorkingDir:projectRoot,entryPoints:seeds,outdir:path.join(outputDist,'__graph_only__'),
    bundle:true,splitting:true,format:'esm',metafile:true,write:false,logLevel:'silent'});
  const selected=eagerGraph(original.metafile,projectRoot,seeds).filter(p=>within(sourceDist,p).startsWith('game/'))
    .sort((a,b)=>relative(sourceDist,a).localeCompare(relative(sourceDist,b),'en'));
  for(const file of selected){const p=within(sourceDist,file);if(!allowed.has(p)||sourceOnly(p)||publicCatalogs.has(p))throw Error('Forbidden eager catalog input: '+p);}
  const selectedSet=new Set(selected), namespaces=exportNames(selected), contracts=new Map();
  selected.forEach((file,index)=>{
    const names=namespaces[file],aliases=Object.fromEntries(names.map((name,n)=>[name,'m'+index+'_'+n]));
    contracts.set(file,{names,aliases});
  });
  const corePath='game/eager-core.js',coreFile=path.join(outputDist,corePath);
  if(allowed.has(corePath))throw Error('Canonical source conflicts with generated private core');
  const barrel=selected.map(file=>{
    const {names,aliases}=contracts.get(file);
    return 'export {'+names.map(n=>jsName(n)+' as '+aliases[n]).join(',')+'} from '+JSON.stringify('./'+relative(sourceDist,file))+';';
  }).join('\n');
  const bundle=await build({absWorkingDir:projectRoot,stdin:{contents:barrel,resolveDir:sourceDist,sourcefile:'eager-private-game-entry.js'},
    outfile:coreFile,...OPTIONS,bundle:true,keepNames:true,minifyIdentifiers:true,metafile:true,write:false,logLevel:'silent',
    plugins:[{name:'retain-external-singletons',setup(api){api.onResolve({filter:/^\./},args=>{
      const file=path.resolve(args.resolveDir,args.path),p=within(sourceDist,file);
      if(selectedSet.has(file))return {path:file};
      if(!allowed.has(p)||sourceOnly(p))throw Error('Invalid external core dependency: '+p);
      return {path:specifier(coreFile,path.join(outputDist,p)),external:true};
    });}}]});
  const virtualEntry=path.join(sourceDist,'eager-private-game-entry.js');
  for(const file of Object.keys(bundle.metafile.inputs)){
    const resolved=path.resolve(projectRoot,file);
    if(resolved===virtualEntry)continue;
    if(!selectedSet.has(resolved))throw Error('Private aggregate pulled an unselected module: '+file);
  }
  if(bundle.outputFiles.length!==1)throw Error('Private core must have exactly one output');
  const emitted=new Map([[corePath,bundle.outputFiles[0].text]]),rewrites=[];
  for(const p of entries){
    const canonical=path.join(sourceDist,p),output=path.join(outputDist,p),contract=contracts.get(canonical);
    let source;
    if(contract){
      source='export {'+contract.names.map(n=>contract.aliases[n]+' as '+jsName(n)).join(',')+'} from '+JSON.stringify(specifier(output,coreFile))+';';
    }else{
      const rewritten=rewriteBindings(await fs.readFile(canonical,'utf8'),canonical,sourceDist,specifier(output,coreFile),contracts);
      source=rewritten.source;
      if(rewritten.sites)rewrites.push({path:p,sites:rewritten.sites});
    }
    // Identifiers and syntax remain intact. No keepNames transform is necessary
    // outside the aggregate because no cross-module symbol renaming occurs.
    emitted.set(p,(await transform(source,{...OPTIONS,loader:'js',sourcefile:p})).code);
  }
  // Inspect the exact emitted modules via a virtual filesystem. Never write a
  // partial artifact; the caller promotes a fully verified staging tree.
  const byAbsolute=new Map([...emitted].map(([p,contents])=>[path.join(outputDist,p),contents]));
  const emittedMeta=await build({absWorkingDir:projectRoot,entryPoints:[...byAbsolute.keys()].sort(),
    outdir:path.join(outputDist,'__graph_only__'),bundle:true,splitting:true,format:'esm',metafile:true,write:false,logLevel:'silent',
    plugins:[{name:'exact-emitted-modules',setup(api){
      api.onResolve({filter:/.*/},args=>{
        const file=args.kind==='entry-point'?path.resolve(args.path):path.resolve(args.resolveDir,args.path);
        if(!byAbsolute.has(file))throw Error('Missing emitted module: '+args.path+' from '+args.importer);
        return {path:file};
      });
      api.onLoad({filter:/.*/},args=>({contents:byAbsolute.get(args.path),loader:'js',resolveDir:path.dirname(args.path)}));
    }}]});
  const graph={};
  for(const [file,row] of inputsByPath(emittedMeta.metafile,projectRoot)){
    const p=within(outputDist,file);
    graph[p]=row.imports.map(item=>{
      if(item.external)throw Error('Unresolved compiled module: '+item.path);
      return {path:within(outputDist,path.resolve(projectRoot,item.path)),kind:item.kind};
    });
  }
  const outputs=[...emitted].map(([p,contents])=>({path:p,contents}));
  // Whitespace printing retains the generated cascade order and declarations.
  for(const p of ['app.css']){
    const source=await fs.readFile(path.join(sourceDist,p),'utf8');
    outputs.push({path:p,contents:(await transform(source,{loader:'css',target:'esnext',charset:'utf8',minifyWhitespace:true,minifySyntax:false,minifyIdentifiers:false})).code});
  }
  return {compiler:{name:'esbuild',version:VERSION,mode:'private-game-core',options:{...OPTIONS,aggregateKeepNames:true,aggregateMinifyIdentifiers:true,parser:'acorn@8.15.0'}},
    outputs,graph,diagnostics:{selectedModules:selected.map(p=>relative(sourceDist,p)),selectedCount:selected.length,corePath,
      coreBytes:Buffer.byteLength(emitted.get(corePath)),rewrites,
      contracts:Object.fromEntries([...contracts].map(([file,value])=>[relative(sourceDist,file),value]))}};
}
