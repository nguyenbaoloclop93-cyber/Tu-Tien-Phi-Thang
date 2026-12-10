import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildRecipes} from '../dist/game/trades/recipe-factory.js';
const RECIPES=buildRecipes();
const bytes=await Promise.all(['../dist/game/trades/recipe-factory.js','../dist/game/items.js','../dist/game/trades/catalog.js'].map(p=>readFile(new URL(p,import.meta.url))));
const hash=createHash('sha256');for(const b of bytes)hash.update(b);
const output='// Generated IDs from canonical recipe construction; do not edit by hand.\n// source-sha256: '+hash.digest('hex')+'\nexport const RECIPE_IDS=Object.freeze('+JSON.stringify(Object.keys(RECIPES))+');\n';
const target=new URL('../dist/game/trades/recipe-metadata.js',import.meta.url);
if(process.argv.includes('--check')){if(await readFile(target,'utf8')!==output)throw Error('Generated recipe metadata drift.')}else await writeFile(target,output);
