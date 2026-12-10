import {COUNTERS} from './catalog-core.js';
import {validArtifacts} from './artifacts.js';
import {validCollections} from './codex.js';
import {validCompanions} from './companions.js';
import {synergies} from './synergy.js';
export function validExpansion(c){
 const e=c.expansion,obj=v=>v&&typeof v==='object'&&!Array.isArray(v),int=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 if(!obj(e)||e.version!==1||!obj(e.counters)||Object.keys(e.counters).length!==COUNTERS.length||!COUNTERS.every(k=>int(e.counters[k]))||!int(e.clock,8640000000000000)||!int(e.cultivationMs)||!Array.isArray(e.receipts)||e.receipts.length>64||new Set(e.receipts).size!==e.receipts.length||e.receipts.some(x=>typeof x!=='string'||!x||x.length>100)||!(e.tracked===null||typeof e.tracked==='string'&&e.tracked.length<=150))return false;
 if(!validArtifacts(e,c)||!validCollections(e)||!validCompanions(c))return false;
 const events=e.encounters,ids=new Set(synergies(c).map(x=>x.id));
 if(!obj(events)||!int(events.pity,20)||!Array.isArray(events.found)||!Array.isArray(events.claimed)||events.found.length>ids.size||new Set(events.found).size!==events.found.length||events.found.some(id=>!ids.has(id))||new Set(events.claimed).size!==events.claimed.length||events.claimed.some(id=>!events.found.includes(id)))return false;
 return true;
}
