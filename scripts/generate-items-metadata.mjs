import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildItems} from '../dist/game/items-factory.js';
const {GEAR,GOODS}=buildItems(),ids={GEAR:Object.keys(GEAR),GOODS:Object.keys(GOODS)};
const inputHash=createHash('sha256').update(await readFile(new URL('../dist/game/items-factory.js',import.meta.url))).digest('hex');
const output='// Generated canonical item IDs.\n// input-sha256: '+inputHash+'\nexport const ITEM_IDS='+JSON.stringify(ids)+';\n';
const file=new URL('../dist/game/items-metadata.js',import.meta.url);
const names=[...new Map(Object.values({...GEAR,...GOODS}).map(x=>[x.name,x.id]))];
const labels=new URL('../dist/ui/item-label.js',import.meta.url),before=await readFile(labels,'utf8');
const after=before.replace(/^const names=new Map\([^\n]+/m,'const names=new Map('+JSON.stringify(names)+');');
if(after===before&&!/^const names=new Map\(/m.test(before))throw Error('Missing canonical item label marker');
if(process.argv.includes('--check')){if(await readFile(file,'utf8')!==output||before!==after)throw Error('Item ID/name metadata drift');}
else {await writeFile(file,output);await writeFile(labels,after);}
