import {performance} from 'node:perf_hooks';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import {createCharacter} from '../dist/game/engine.js';
import {shadowPower,POWER_BALANCE_VERSION} from '../dist/game/master/power.js';
import {stageForLevel} from '../dist/game/realm-level.js';
const rows=[];
for(const realm of [0,10]){
 const c=createCharacter({name:'Power benchmark',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'master-power-benchmark'},1740000000000);
 c.stage=stageForLevel(realm,1);c.realmLevel=realm?1:0;
 const original=JSON.stringify(c),start=performance.now(),cold=shadowPower(c),coldMs=performance.now()-start;
 const durations=[];let deterministic=true;
 for(let i=0;i<21;i++){const start=performance.now(),result=shadowPower(c);durations.push(performance.now()-start);deterministic&&=JSON.stringify(result)===JSON.stringify(cold);}
 durations.sort((a,b)=>a-b);
 rows.push({realm,coldMs,samples:durations.length,medianMs:durations[Math.floor(durations.length/2)],p95Ms:durations[Math.ceil(.95*durations.length)-1],deterministic,inputUnchanged:JSON.stringify(c)===original,score:cold.score,lowerBound:cold.lowerBound,scenarios:cold.scenarios.map(x=>({kind:x.kind,elapsedMs:x.elapsedMs,steps:x.steps,stopped:x.stopped}))});
}
const paths=['dist/game/combat.js','dist/game/stats.js','dist/game/master/power.js','dist/game/master/skill-contract.js'];
const report={kind:'node_cpu_synthetic_reference_not_browser',balanceVersion:POWER_BALANCE_VERSION,node:process.version,platform:process.platform,arch:process.arch,sourceFiles:Object.fromEntries(paths.map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')])),rows};
const destination=process.argv[2]||'docs/master/evidence/power-benchmark.json';mkdirSync(dirname(destination),{recursive:true});writeFileSync(destination,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
