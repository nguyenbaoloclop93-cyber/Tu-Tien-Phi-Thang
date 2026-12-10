import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildMaterials} from '../dist/game/trades/materials-factory.js';
import {buildRemedies} from '../dist/game/trades/remedies-factory.js';
import {buildSigils} from '../dist/game/trades/sigils-factory.js';
import {buildMerchants} from '../dist/game/trades/merchants-factory.js';
import {buildSupplies} from '../dist/game/trades/supplies-factory.js';
for(const [family,build] of [['materials',buildMaterials],['remedies',buildRemedies],['sigils',buildSigils],['merchants',buildMerchants],['supplies',buildSupplies]]){
 const data=build(),ids=Object.fromEntries(Object.entries(data).map(([name,rows])=>[name,rows.map(row=>row.id)]));
 const hash=createHash('sha256').update(await readFile(new URL('../dist/game/trades/'+family+'-factory.js',import.meta.url))).digest('hex');
 let output='// Generated from the unchanged canonical constructor.\n// source-sha256: '+hash+'\nexport const ARRAY_IDS='+JSON.stringify(ids)+';\n';
 if(['remedies','merchants','materials'].includes(family))output+='export const EAGER_ROWS='+JSON.stringify(family==='remedies'?{FURNACES:data.FURNACES,FLAMES:data.FLAMES}:family==='merchants'?{TOOLS:data.TOOLS}:{PETS:data.PETS})+';\n';
 const file=new URL('../dist/game/trades/'+family+'-metadata.js',import.meta.url);
 if(process.argv.includes('--check')){if(await readFile(file,'utf8')!==output)throw Error('Generated catalogue metadata drift: '+family);}else await writeFile(file,output);
}
