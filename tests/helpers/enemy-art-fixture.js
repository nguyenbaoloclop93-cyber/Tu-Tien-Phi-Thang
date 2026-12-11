import {createCharacter,stats} from '../../dist/game/engine.js';
import {startBattle} from '../../dist/game/combat.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {ENEMIES} from '../../dist/game/world.js';
import {readSave} from '../../dist/game/storage.js';

export const ENEMY_ART_TIME=Date.UTC(2026,11,11,4);
export const ENEMY_ART_BOSSES=Object.freeze(['rootboar','woodking','firedragon','ascensionkeeper']);
export const ENEMY_ART_CASES=Object.freeze([
 ...ENEMY_ART_BOSSES.flatMap(id=>[1,2,20].map(count=>Object.freeze({id,count}))),
 Object.freeze({id:'wolf',count:1}),Object.freeze({id:'wolf',count:20})
]);

export function enemyArtCharacter(id='ascensionkeeper',count=1){
 const enemy=ENEMIES[id];if(!enemy)throw Error('Unknown fixture enemy');
 const c=createCharacter({name:'Chân dung đối thủ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'enemy-art-'+id+'-'+count},ENEMY_ART_TIME);
 c.id='qa-enemy-art';c.training=false;c.stage=40;c.realmLevel=migratedLevel(c.stage);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=enemy.area;c.journey.visits[enemy.area]=10;
 if(enemy.rank==='hidden')c.journey.hidden[enemy.area]=true;
 // This synthetic endgame fixture carries the already-existing unlock flag.
 // No test claims to earn the unlock through story gameplay.
 if(count>10)c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 c.extensionForFuture={keep:['enemy-art',8,3]};readSave(c);return c;
}

export function enemyArtBattle(id='ascensionkeeper',count=1){
 const c=enemyArtCharacter(id,count);startBattle(c,id,ENEMY_ART_TIME,false,count);readSave(c);return c;
}
