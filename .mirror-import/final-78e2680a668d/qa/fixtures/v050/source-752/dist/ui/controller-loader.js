import {createModuleLoader,pageModules} from './page-loader.js';

const names={adventure:'adventure',bag:'adventure',collection:'collection',companion:'companion',dao:'dao',expansion:'vanPhap',optimization:'optimization',trade:'trade'};
const adventureCommands=new Set(['changes','open-field','pickEnemy','locateMaterial','sourceEnemy','visit','replay','pauseFeed','playReplay','tactics','farmConfig','farmStart','farmStop','claim','bagPrev','bagNext','bagReset','bagLock','bagFavorite','bagStar','bagPin','item','use','equip','unequip','lock','enhance','selectVisible','batchSell','batchSalvage','salvageOne','sellOne','purchase','quick','backups','backupFile']);
export function controllerForCommand(command) {
  const [name]=String(command).split(':');
  if(name==='o')return 'optimization';
  if(name==='v')return 'vanPhap';
  if(name.startsWith('collection'))return 'collection';
  if(name.startsWith('expCompanion')||name.startsWith('expBeast')||name.startsWith('expPuppet')||['expEggIdentify','expEggHatch'].includes(name))return 'companion';
  if(name.startsWith('dao')||name.startsWith('heart'))return 'dao';
  return adventureCommands.has(name)?'adventure':null;
}

// Controllers stay alive after the first load: their pending confirmations,
// receipt tokens and replay cancellation belong to one session instance.
export function createControllerLoader(api) {
  const instances=createModuleLoader({
    trade:async()=>{const m=await import('./trade-actions.js');return m.tradeControls(api)},
    dao:async()=>{const m=await import('./dao-actions.js');return m.daoControls(api)},
    adventure:async()=>{
      // Item dialogs can contain the trade controller's treasure button.
      const [m]=await Promise.all([import('./adventure-actions.js'),instances.load('trade')]);
      return m.adventureControls(api);
    },
    vanPhap:async()=>{const m=await import('./expansion-actions.js');return m.vanPhapControls(api)},
    collection:async()=>{const m=await import('./collection-actions.js');return m.collectionControls(api)},
    companion:async()=>{const m=await import('./companion-actions.js');return m.companionControls(api)},
    optimization:async()=>{const m=await import('./optimization-actions.js');return m.optimizationControls(api)}
  });
  const forPage=(page,character)=>[...new Set(pageModules(page,character).map(name=>names[name]).filter(Boolean))];
  return {
    get:instances.get,load:instances.load,
    ready:(page,character=true)=>forPage(page,character).every(name=>!!instances.get(name)),
    prepare:(page,character=true)=>Promise.all(forPage(page,character).map(instances.load))
  };
}
