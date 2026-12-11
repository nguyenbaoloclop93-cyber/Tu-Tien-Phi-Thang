import {createCharacter,stats} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {performCompanion} from '../../dist/game/companions.js';
import {performSystem} from '../../dist/game/systems.js';
import {readSave} from '../../dist/game/storage.js';
import {MASTER_SKILLS} from '../../dist/game/site-master/skill-catalog.js';
import {artForMaster} from '../../dist/ui/master-art.js';

export const SKILL_ART_TIME=Date.UTC(2026,11,11,4);
export function skillArtCharacter(owners=false){
 const c=createCharacter({name:'Kiểm chứng hình kỹ năng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'skill-art-contract'},SKILL_ART_TIME);
 c.id='qa-skill-art';c.training=false;c.extensionForFuture={keep:['skill-art',8,3]};
 if(owners){
  c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;
  c.inventory.mat01=100;c.inventory.mat20=100;c.inventory.beastCore=100;c.dao.insight=10000;
  for(const [op,id] of [['petUnlock','bt_ex_0'],['puppetUnlock','pp_01'],['artForge','na_coKinh'],['formUnlock','f_batQuai']])performCompanion(c,op,id,SKILL_ART_TIME);
  performSystem(c,'spiritUnlock','chuTuoc',SKILL_ART_TIME);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 }
 readSave(c);return c;
}

export function skillArtDetailSample(){
 const ids=new Set(),seen={glyph:new Set(),family:new Set(),category:new Set(),element:new Set()};
 for(const skill of MASTER_SKILLS){
  const keys={glyph:artForMaster('skill',skill.id).icon,family:skill.family,category:skill.category,element:skill.element};
  if(Object.entries(keys).some(([key,value])=>!seen[key].has(value))){ids.add(skill.id);for(const [key,value] of Object.entries(keys))seen[key].add(value);}
 }
 for(let i=0;i<MASTER_SKILLS.length&&ids.size<120;i+=5)ids.add(MASTER_SKILLS[i].id);
 for(const skill of MASTER_SKILLS){if(ids.size>=120)break;ids.add(skill.id);}
 return [...ids];
}
