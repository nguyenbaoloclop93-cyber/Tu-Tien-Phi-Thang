import {createCharacter,breakthrough} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {normalizeVitals} from '../../dist/game/stats.js';
import {BEASTS} from '../../dist/game/expansion/companion-catalog.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,feedCompanion} from '../../dist/game/expansion/companions.js';
import {give} from '../../dist/game/trades/state.js';

export const T=1796967600000;
export const food='herb04_hoi_xuan';
export const beast=Object.values(BEASTS).find(x=>x.realm===3&&x.legacy).id;
export const egg='egg_'+beast;
export function make(stage=0,level=null){
 const c=createCharacter({name:'Vật tư hiện hữu',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'remaining-material-consumers'},T);
 c.stage=stage;c.realmLevel=level??migratedLevel(stage);c.training=false;c.stones='100000';c.extensionForFuture={keep:['material',8,3]};normalizeVitals(c);return readSave(c);
}
export function fedCharacter(grade=null,n=2){
 const c=make(10);acquireBeast(c,beast);identifyCompanionEgg(c);advanceCompanions(c,c.expansion.companions.egg.remaining);hatchCompanion(c);
 c.inventory[food]=0;give(c,food,n,grade);return readSave(c);
}
export function positiveCases(){
 const eggCase=make(10);give(eggCase,egg,1);
 const novice1=make();novice1.inventory.herb=1;
 const novice9=make(1,8);novice9.inventory.mat01=3;novice9.inventory.herb=1;
 return [{name:'plain food',op:'feed',before:fedCharacter()}, {name:'plain legacy egg',op:'egg',before:eggCase}, {name:'first novice gate',op:'breakthrough',before:novice1}, {name:'two-material novice gate',op:'breakthrough',before:novice9}];
}
export function act(c,op){if(op==='feed')return feedCompanion(c,'beast',beast);if(op==='egg')return acquireBeast(c,beast);return breakthrough(c,T);}
