import {createCharacter} from '../../dist/game/engine.js';
import {syncCodex} from '../../dist/game/codex.js';
import {readSave} from '../../dist/game/storage.js';

export const CODEX_ART_TIME=Date.UTC(2026,11,11,4);
export const CODEX_ART_TARGETS=Object.freeze([
 {category:'enemies',kind:'enemy',id:'rootboar',path:'./assets/master/boss-rootboar-r2.webp'},
 {category:'enemies',kind:'enemy',id:'woodking',path:'./assets/master/boss-woodking-r2.webp'},
 {category:'enemies',kind:'enemy',id:'firedragon',path:'./assets/master/boss-firedragon-r2.webp'},
 {category:'enemies',kind:'enemy',id:'ascensionkeeper',path:'./assets/enemies/ascensionkeeper-v1.webp'},
 {category:'beasts',kind:'beast',id:'bt_ex_0',path:'./assets/studio/thanh-van-linh-ho-r1.webp'},
 {category:'puppets',kind:'puppet',id:'pp_01',path:'./assets/studio/moc-ngau-co-quan-r1.webp'}
].map(Object.freeze));
export function codexArtCharacter(mode='unseen'){
 const c=createCharacter({name:'Kiểm chứng ảnh Đồ Giám',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'codex-art-contract'},CODEX_ART_TIME);
 c.id='qa-codex-art';c.training=false;c.extensionForFuture={keep:['codex-art',8,3]};
 if(mode!=='unseen')for(const {category,id} of CODEX_ART_TARGETS){
  (c.codex.seen[category]??={})[id]=true;
  if(mode==='claimed')(c.codex.claimed[category]??={})[id]=true;
 }
 syncCodex(c);return readSave(c);
}
