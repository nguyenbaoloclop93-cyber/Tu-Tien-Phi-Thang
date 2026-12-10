// Group only each private lazy family; preserve original factory code and data.
// Public facades retain their original namespace and ordinary objects.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const phase=process.env.TTPT_CATALOG_PHASE||'all';
const wanted=x=>phase==='all'||phase===x;
const imports=/^\s*import\s+\{([^}]+)\}\s+from\s+(['"])([^'"]+)\2;?\s*$/gm;
async function pack(target,files,inlinePaths,removeExports=[],rewrites={}){
 const dependencies=new Map(),parts=[],hash=createHash('sha256');
 for(const file of files){
  let source=await readFile(file,'utf8');hash.update(file+'\n'+source+'\n');
  source=source.replace(imports,(_,bindings,q,from)=>{
   if(!inlinePaths.includes(from)){
    from=rewrites[from]||from;
    if(!dependencies.has(from))dependencies.set(from,new Set());
    for(const name of bindings.split(',').map(x=>x.trim()).filter(Boolean))dependencies.get(from).add(name);
   }
   return '';
  });
  for(const pattern of removeExports)source=source.replace(pattern,'');
  source=source.replace(/export function (build\w+)/g,'function $1');
  parts.push(source.trim());
 }
 const lead=[...dependencies].map(([from,names])=>'import {'+[...names].join(',')+'} from '+JSON.stringify(from)+';').join('\n');
 const output='// Generated private family; canonical inputs remain separate.\n// inputs-sha256: '+hash.digest('hex')+'\n'+lead+'\n'+parts.join('\n')+'\n';
 if(process.argv.includes('--check')){if(await readFile(target,'utf8')!==output)throw Error('Packed catalogue drift: '+target);}else await writeFile(target,output);
}
if(wanted('base'))for(const family of ['world','scrolls','arts','traits'])await pack('dist/game/'+family+'-store.js',[
 'dist/game/'+family+'-metadata.js','dist/game/'+family+'-factory.js','scripts/catalog-templates/'+family+'-store.js'
],['./'+family+'-metadata.js','./'+family+'-factory.js'],family==='world'?[/export \{AREAS\};/g]:[]);
if(wanted('items'))await pack('dist/game/items-store.js',['dist/game/items-metadata.js','dist/game/items-meta.js','dist/game/items-factory.js','scripts/catalog-templates/items-store.js'],['./items-metadata.js','./items-meta.js','./items-factory.js'],[/export \{SLOTS,RARITIES\} from ['"]\.\/items-meta.js['"];?/g]);
if(wanted('recipes'))await pack('dist/game/trades/production-core.js',[
 'dist/game/trades/recipe-metadata.js','dist/game/trades/recipe-factory.js','scripts/catalog-templates/recipe-store.js','scripts/catalog-templates/production-core.js'
],['./recipe-metadata.js','./recipe-factory.js','./recipe-store.js'],[/export \{RECIPES\};/g]);

if(wanted('base'))for(const family of ['materials','remedies','sigils','merchants','supplies'])await pack('dist/game/trades/'+family+'-store.js',[
 'dist/game/trades/'+family+'-metadata.js','dist/game/trades/'+family+'-factory.js','scripts/catalog-templates/'+family+'-store.js'
],['./'+family+'-metadata.js','./'+family+'-factory.js']);
if(wanted('catalog'))await pack('dist/game/trades/catalog-store.js',['dist/game/trades/catalog-metadata.js','dist/game/trades/catalog-factory.js','scripts/catalog-templates/catalog-store.js'],['./catalog-metadata.js','./catalog-factory.js']);

// Expansion/companion families retain ordinary public facades while packing all
// eager constants, canonical constructor bodies and private metadata together.
if(wanted('expansion'))for(const family of ['catalog','companion'])await pack('dist/game/expansion/'+family+'-core.js',[
 'dist/game/expansion/'+family+'-eager.js','dist/game/expansion/'+family+'-metadata.js','dist/game/expansion/'+family+'-factory.js','scripts/catalog-templates/expansion-'+family+'-core.js'
],['./'+family+'-eager.js','./'+family+'-metadata.js','./'+family+'-factory.js'],[],family==='companion'?{'./catalog-eager.js':'./catalog-core.js'}:{});
