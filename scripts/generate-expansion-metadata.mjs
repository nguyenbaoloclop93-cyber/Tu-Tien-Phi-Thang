import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildExpansionCatalog} from '../dist/game/expansion/catalog-factory.js';
import {buildCompanionCatalog} from '../dist/game/expansion/companion-factory.js';
for(const [family,build] of [['catalog',buildExpansionCatalog],['companion',buildCompanionCatalog]]){
 const data=build(),ids=Object.fromEntries(Object.entries(data).map(([name,rows])=>[name,Object.keys(rows)]));
 const hash=createHash('sha256');
 for(const part of ['eager','factory'])hash.update(await readFile(new URL('../dist/game/expansion/'+family+'-'+part+'.js',import.meta.url)));
 const output='// Generated from canonical constructors; exact IDs/order are persistent contracts.\n// source-sha256: '+hash.digest('hex')+'\nexport const CATALOG_IDS='+JSON.stringify(ids)+';\n';
 const target=new URL('../dist/game/expansion/'+family+'-metadata.js',import.meta.url);
 if(process.argv.includes('--check')){if(await readFile(target,'utf8')!==output)throw Error('Generated expansion catalogue drift: '+family);}else await writeFile(target,output);
}
