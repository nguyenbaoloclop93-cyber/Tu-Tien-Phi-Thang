import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildWorld} from '../dist/game/world-factory.js';
const {AREAS,ENEMIES}=buildWorld();
const bytes=await Promise.all(['../dist/game/world-factory.js','../dist/game/encounters.js'].map(p=>readFile(new URL(p,import.meta.url))));
const hash=createHash('sha256');for(const b of bytes)hash.update(b);
const output='// Generated from the canonical world factory. Do not edit IDs or areas by hand.\n// source-sha256: '+hash.digest('hex')+'\nexport const AREAS='+JSON.stringify(AREAS)+';\nexport const ENEMY_IDS=Object.freeze('+JSON.stringify(Object.keys(ENEMIES))+');\n';
const target=new URL('../dist/game/world-metadata.js',import.meta.url);
if(process.argv.includes('--check')){if(await readFile(target,'utf8')!==output)throw Error('Generated world metadata drift.')}else await writeFile(target,output);
