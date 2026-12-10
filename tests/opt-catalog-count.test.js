import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {codexKeyCount,codexKeys,codexCatalog} from '../dist/game/expansion/sources.js';
import {validCollections,CODEX_MILESTONES} from '../dist/game/expansion/codex.js';

test('OPT catalogue count preserves cold/hot totals and the complete claimed/research validation bounds',()=>{
 const count=codexKeyCount();
 const c=createCharacter({name:'Catalogue count QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'catalogue-count-parity',difficulty:'normal'},1000);
 const keys=codexKeys();assert.equal(count,keys.length);assert.equal(count,Object.keys(codexCatalog()).length);assert.equal(codexKeyCount(),count);
 const e=c.expansion;e.codex.seen=Object.fromEntries(keys.map(key=>[key,true]));
 e.codex.research=Object.fromEntries(keys.map(key=>[key,3]));
 e.codex.claimed=[...keys,...CODEX_MILESTONES.map(n=>'milestone:'+n)];
 const before=structuredClone(e),freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value)}return value};
 freeze(e);assert.equal(validCollections(e),true);assert.deepEqual(e,before,'Validation must not mutate a complete frozen collection');
 for(const extra of ['item:unknown',keys[0],'milestone:999999']){
  const forged=structuredClone(e);forged.codex.claimed.push(extra);assert.equal(validCollections(forged),false,extra);
 }
 const unknown=structuredClone(e);unknown.codex.claimed[0]='item:unknown';assert.equal(validCollections(unknown),false,'An in-bound array cannot contain a forged claim');
 const excessResearch=structuredClone(e);excessResearch.codex.research[keys[0]]=4;assert.equal(validCollections(excessResearch),false,'The catalogue count optimization retains the research cap');
 const unseenResearch=structuredClone(e);delete unseenResearch.codex.seen[keys[0]];assert.equal(validCollections(unseenResearch),false,'Research still requires its discovery');
 assert.equal(codexKeyCount(),count);assert.deepEqual(e,before);
});
