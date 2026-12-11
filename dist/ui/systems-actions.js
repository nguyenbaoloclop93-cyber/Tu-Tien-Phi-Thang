import {performSystem} from '../game/systems.js';
import {trackMission} from '../game/missions.js';
import {normalizeVitals} from '../game/stats.js';

export function systemsControls({ctx,mutate,refresh,notify}){
 async function handle(command){
  if(command.startsWith('sysTab:')){
   ctx.sysTab=command.slice(7);
   refresh();
   return true;
  }
  if(!command.startsWith('sys:'))return false;
  const [,op,arg='']=command.split(':');
  const msg=await mutate((c,t)=>{
   const out=performSystem(c,op,arg,t);
   if(['towerChallenge','towerSweep','sectTask','expStart','tribAdvance','marrowAdvance','caveUpgrade'].includes(op))trackMission(c,'system',1,t);
   normalizeVitals(c);
   return out;
  });
  refresh();
  if(msg)notify(msg);
  return true;
 }
 return {handle};
}
