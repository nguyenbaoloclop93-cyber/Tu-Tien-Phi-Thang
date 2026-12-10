import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildScrolls} from '../dist/game/scrolls-factory.js';
import {buildArts} from '../dist/game/arts-factory.js';
import {buildTraits} from '../dist/game/traits-factory.js';
for(const [family,build] of [['scrolls',buildScrolls],['arts',buildArts],['traits',buildTraits]]){
 const data=build(),ids=Object.fromEntries(Object.entries(data).map(([name,rows])=>[name,Object.keys(rows)]));
 const hash=createHash('sha256').update(await readFile(new URL('../dist/game/'+family+'-factory.js',import.meta.url))).digest('hex');
 let output='// Generated from canonical factories; IDs and ordering are persisted contracts.\n// source-sha256: '+hash+'\nexport const CATALOG_IDS='+JSON.stringify(ids)+';\n';
 if(family==='scrolls')output+='export const BOOK_FOR_ART='+JSON.stringify(Object.fromEntries(Object.values(data.SCROLLS).filter(b=>b.spell).map(b=>[b.spell,b.id])))+';\n';
 const target=new URL('../dist/game/'+family+'-metadata.js',import.meta.url);
 if(process.argv.includes('--check')){if(await readFile(target,'utf8')!==output)throw Error('Generated catalogue metadata drift: '+family);}else await writeFile(target,output);
}
