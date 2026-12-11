// Event simulation: use the production prices, attributes, loss, seeded roll and
// payment code. Supply gate pills/fees and average the 10% cultivation crit.
// Measures effective training time separately from farming and device absences.
import {createCharacter,advanceInfo,breakthrough,stats} from '../dist/game/engine.js';
import {DIFFICULTIES,STAGES} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import assert from 'node:assert/strict';
const result=[];
for(const difficulty of Object.keys(DIFFICULTIES))for(const build of ['normal','optimized']){
  for(let seed=1;seed<=12;seed++){
    const c=createCharacter({name:'QA',root:build==='optimized'?'thuy':'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',difficulty,seed:'pace-'+seed},0);
    if(build==='optimized'){c.quality='thuong';c.dao.foundation=5;c.dao.awake=2}
    const startingMoney=1000000;c.stones=String(startingMoney);
    const byRealm=Array(11).fill(0);
    let hours=0, failures=0,pills=0;
    for(let step=0;step<5000;step++){
      let a=advanceInfo(c);
      const h=Number(a.need-BigInt(c.qi))/(stats(c).rate*1100*3600);
      hours+=h;byRealm[STAGES[c.stage].realm]+=h;c.qi=String(a.need);
      if(a.final)break;
      if(a.required){c.inventory[a.id]=(c.inventory[a.id]||0)+1;pills++}
      if(!breakthrough(c,Math.round(hours*3600000)))failures++;
    }
    assert(advanceInfo(c).final && Number.isFinite(hours) && hours>24);
    readSave(c);
    result.push({difficulty,build,seed,hours,failures,pills,stones:startingMoney-Number(c.stones),byRealm});
  }
}
console.log(JSON.stringify(result));
