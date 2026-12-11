import {createCharacter} from '../../dist/game/engine.js';
import {performCompanion} from '../../dist/game/companions.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {stats} from '../../dist/game/stats.js';
import {readSave} from '../../dist/game/storage.js';
import {ensureCompanionOperations} from '../../dist/game/pham-gioi/companion-operations.js';
import {learnJob,give} from '../../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../../dist/game/trades/production.js';

export const T=1796967600000;
export const MATERIAL_CASES=[
 ['petBreak','bt_01','beastCore'],['petRarity','bt_01','beastCore'],['petGear','bt_01:claw','mat01'],
 ['puppetUnlock','pp_02','mat01'],['puppetTrain','pp_01','mat01'],['puppetTier','pp_01','mat01'],
 ['puppetRarity','pp_01','mat20'],['puppetGear','pp_01:core','mat01'],['formUpgrade','f_batQuai','mat01'],
 ['artRefine','na_coKinh','mat01'],['artAwaken','na_coKinh','essence']
];
export function materialFixture(){
 const c=createCharacter({name:'Vật liệu đồng hành',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'companion-lot-probe'},T);
 c.id='00000000-0000-4000-8000-000000000011';c.stage=37;c.realmLevel=migratedLevel(37);c.training=false;c.stones='100000';
 for(const id of ['mat01','mat20','beastCore','essence'])c.inventory[id]=100;
 performCompanion(c,'petUnlock','bt_01',T);for(let i=0;i<4;i++)performCompanion(c,'petTrain','bt_01',T);
 performCompanion(c,'puppetUnlock','pp_01',T);performCompanion(c,'formUnlock','f_batQuai',T);performCompanion(c,'artForge','na_coKinh',T);
 ensureCompanionOperations(c,T);c.extensionForFuture={preserved:['companion-material',73]};c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 return readSave(c);
}
export function craftedEssenceFixture(){
 const c=materialFixture();c.inventory.essence=0;learnJob(c,'alchemy');c.trades.jobs.alchemy.xp=3000;c.trades.jobs.alchemy.tool=5;
 const id='brew_essence',r=RECIPES[id];for(const [item,n] of Object.entries(r.input))give(c,item,n*4,2);
 obtain(c,id);learn(c,id);enqueueJob(c,id,2);const job=c.trades.queue.at(-1);stepJob(c,job.ms);queueAction(c,job.id,'claim');
 return readSave(c);
}
