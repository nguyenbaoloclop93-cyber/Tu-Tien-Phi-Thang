// Canonical UI source remains in scripts/ui-templates. The runtime receives a
// single foundation module and exact named-export facades at the public paths.
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const groups=['icons','helpers','shell','guide','ownership-view','session-views'];
const cssOrder=['style.css','adventure.css','dao.css','trades.css','expansion.css','optimization.css'];
const verify=process.argv.includes('--check');
const imports=/^\s*import\s+\{([^}]+)\}\s+from\s+(['"])([^'"]+)\2;?\s*$/gm;
const exports=new Map(),sources=new Map(),dependencies=new Map(),localBindings=new Map(),aliases=new Map(),parts=[];
const hash=createHash('sha256');
async function emit(file,output){if(verify){if(await fs.readFile(file,'utf8')!==output)throw Error('Generated UI asset drift: '+file);}else await fs.writeFile(file,output);}
for(const name of groups){
 const file='scripts/ui-templates/'+name+'.js',source=await fs.readFile(file,'utf8');sources.set(name,source);hash.update(file+'\n'+source+'\n');
 const names=[...source.matchAll(/^export\s+(?:const|let|var|function|class)\s+(\w+)/gm)].map(match=>match[1]);
 if(!names.length)throw Error('Unsupported or empty UI export contract: '+file);exports.set(name,names);
 for(const match of source.matchAll(/^(?:export\s+)?(?:const|let|var|function|class)\s+(\w+)/gm)){if(localBindings.has(match[1]))throw Error('Duplicate UI binding '+match[1]);localBindings.set(match[1],name);}
}
for(const name of groups){
 let source=sources.get(name);
 source=source.replace(imports,(_all,bindings,_quote,from)=>{
  const internal=groups.find(group=>from==='./'+group+'.js');
  for(const binding of bindings.split(',').map(x=>x.trim()).filter(Boolean)){
   const match=binding.match(/^(\w+)(?:\s+as\s+(\w+))?$/);if(!match)throw Error('Unsupported UI import binding: '+binding);
   const imported=match[1],local=match[2]||imported;
   if(internal){if(!exports.get(internal).includes(imported))throw Error('Missing canonical UI export '+imported);if(local!==imported){if(aliases.has(local)&&aliases.get(local)!==imported||localBindings.has(local))throw Error('Conflicting UI alias '+local);aliases.set(local,imported);}continue;}
   const original=localBindings.get(local);if(original&&original!==from+':'+imported)throw Error('Conflicting UI dependency '+local);localBindings.set(local,from+':'+imported);
   if(!dependencies.has(from))dependencies.set(from,new Set());dependencies.get(from).add(binding);
  }
  return '';
 });
 if(/^\s*import\s/m.test(source))throw Error('Unsupported canonical UI import syntax: '+name);
 parts.push('// Canonical '+name+'\n'+source.trim());
}
const lead=[...dependencies].map(([from,names])=>'import {'+[...names].join(',')+'} from '+JSON.stringify(from)+';').join('\n');
const aliasSource=[...aliases].map(([local,imported])=>'const '+local+'='+imported+';').join('\n');
// Alias values are used only by function bodies; placing them after declarations
// keeps the same initialized const binding as the original named imports.
await emit('dist/ui/core.js','// Generated UI foundation; source-sha256: '+hash.digest('hex')+'\n'+lead+'\n'+parts.join('\n')+'\n'+aliasSource+'\n');
for(const name of groups)await emit('dist/ui/'+name+'.js',"// Public compatibility facade.\nexport {"+exports.get(name).join(',')+"} from './core.js';\n");
const roots=new Map(groups.map(name=>[path.resolve('dist/ui/'+name+'.js'),name]));
async function rewriteImports(dir){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);if(entry.isDirectory()){if(entry.name!=='server'&&!entry.name.startsWith('.'))await rewriteImports(file);continue;}
  if(!file.endsWith('.js')||roots.has(path.resolve(file))||file==='dist/ui/core.js')continue;
  const source=await fs.readFile(file,'utf8');
  const output=source.replace(/\b(import|export)\s+([^;'"\n]*?)\s*from\s*(['"])(\.[^'"]+)\3/g,(all,kind,bindings,quote,specifier)=>{
   const name=roots.get(path.resolve(path.dirname(file),specifier));if(!name)return all;
   if(kind==='import'&&bindings.trim().startsWith('*'))return all; // Preserve namespace shape via its facade.
   let relative=path.relative(path.dirname(file),'dist/ui/core.js').split(path.sep).join('/');if(!relative.startsWith('.'))relative='./'+relative;
   const names=kind==='export'&&bindings.trim()==='*'?'{'+exports.get(name).join(',')+'}':bindings;
   return kind+' '+names+' from '+quote+relative+quote;
  });
  if(output!==source)await emit(file,output);
 }
}
await rewriteImports('dist');
const css=(await Promise.all(cssOrder.map(file=>fs.readFile('dist/'+file,'utf8')))).join('\n');await emit('dist/app.css',css);

// Generate hints from the actual loaders without evaluating their imported
// modules. The browser only preloads the chosen route and its controller code.
const pageSource=await fs.readFile('dist/ui/page-loader.js','utf8'),appSource=await fs.readFile('dist/app.js','utf8');
const imported=[],moduleStub=new Proxy({}, {get:(_target,key)=>key==='then'?undefined:()=>({})});
const context={importHint:relative=>{imported.push(relative);return Promise.resolve(moduleStub);},Promise,Set,Map};
const pageCode=pageSource.replace(/^import .*;\n/gm,'').replace(/\bimport\(/g,'importHint(').replace(/^export /gm,'');
vm.runInNewContext(pageCode+'\nglobalThis.routeLoaders=loaders;',context);
const shellCode=sources.get('shell').replace(imports,'').replace(/^export /gm,'');
const shellContext={};vm.runInNewContext(shellCode+'\nglobalThis.canonicalNavs=navs;',shellContext);
assert.deepEqual(Object.keys(context.routeLoaders).sort(),Object.keys(shellContext.canonicalNavs).sort());
const factories=appSource.match(/const factories=({[\s\S]*?\n  });/),controllers=appSource.match(/const pageControllers=({[^\n]+});/);
if(!factories||!controllers)throw Error('Controller loader shape changed; refuse stale route hints.');
vm.runInNewContext('const api={};let tradeUI,daoUI,expansion,vanPhapUI,collectionUI,companionUI,optimizationUI;const factories='+factories[1].replace(/\bimport\(/g,'importHint(')+';globalThis.controllerLoaders=factories;globalThis.pageControllers='+controllers[1]+';',context);
const routeAssets={};
for(const page of Object.keys(shellContext.canonicalNavs)){
 imported.length=0;await context.routeLoaders[page]();const paths=imported.map(relative=>'./ui/'+relative.replace(/^\.\//,''));
 imported.length=0;for(const name of context.pageControllers[page]||[])await context.controllerLoaders[name]();paths.push(...imported);
 routeAssets[page]=[...new Set(paths)];for(const relative of routeAssets[page]){assert.match(relative,/^\.\/ui\/[a-z-]+\.js$/);await fs.access(path.join('dist',relative));}
}
const hintCode=`(()=>{const assets=${JSON.stringify(routeAssets)},page=location.hash.slice(1);for(const href of Object.hasOwn(assets,page)?assets[page]:assets.overview){const link=document.createElement('link');link.rel='modulepreload';link.href=href;document.head.append(link);}})();`;
let html=await fs.readFile('dist/index.html','utf8');
html=html.replace(/<!--opt-route-hints-->[\s\S]*?<!--\/opt-route-hints-->/,'');
if(!html.includes('<meta charset="utf-8">'))throw Error('Missing early UTF-8 declaration.');
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><!--opt-route-hints--><script>'+hintCode+'</script><!--/opt-route-hints-->');
let stylesheetSeen=false;
html=html.replace(/<link rel="stylesheet" href="\.\/([^\"]+\.css)">/g,(tag,file)=>{if(file!=='app.css'&&!cssOrder.includes(file))return tag;if(stylesheetSeen)return '';stylesheetSeen=true;return '<link rel="stylesheet" href="./app.css">';});
if(!stylesheetSeen)throw Error('Missing canonical application stylesheet link.');
html=html.replace('<script type="module" src="./start.js"></script>','<script type="module" async src="./start.js"></script>');
await emit('dist/index.html',html);
