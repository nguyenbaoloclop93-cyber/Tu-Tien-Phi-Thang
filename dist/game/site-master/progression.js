import {PET_SLOTS,PUPPET_SLOTS} from '../companions.js';
import {MERIDIANS} from '../traits.js';

// Suggestions contain identifiers only. Cost, gates, and actual mutations are
// evaluated by the existing handler through the shared action transaction.
// Discovery is pure: opening a screen cannot trigger an upgrade or RNG roll.
export function progressionCandidates(c){
 if(c.battle)return [];
 const result=[],comp=c.companions;
 const add=(actionId,op,targetId)=>result.push({actionId,op,targetId});
 const petId=comp?.activePet,pet=comp?.pets?.[petId];
 if(pet){
  if(pet.level<60)add('companion','petTrain',petId);
  for(let i=0;i<3;i++)if(pet.skills[i]<10)add('companion','petSkill',petId+':'+i);
  for(const slot of Object.keys(PET_SLOTS))if((pet.gear[slot]?.lv??50)<50)add('companion','petGear',petId+':'+slot);
 }
 const puppetId=comp?.activePuppet,puppet=comp?.puppets?.[puppetId];
 if(puppet){
  if(puppet.level<60)add('companion','puppetTrain',puppetId);
  for(let i=0;i<3;i++)if(puppet.skills[i]<10)add('companion','puppetSkill',puppetId+':'+i);
  for(const slot of Object.keys(PUPPET_SLOTS))if((puppet.parts[slot]?.lv??50)<50)add('companion','puppetGear',puppetId+':'+slot);
 }
 const form=comp?.activeFormation,art=comp?.activeArtifact;
 if(form&&comp.formations[form]<10)add('companion','formUpgrade',form);
 if(art&&comp.artifacts[art]?.level<30)add('companion','artRefine',art);
 const spirit=c.systems?.spirit;
 if(spirit?.active&&spirit.unlocked[spirit.active]&&spirit.levels[spirit.active]<10)add('system','spiritUpgrade',spirit.active);
 if(c.dao&&!c.dao.study)for(const [id,spec] of Object.entries(MERIDIANS)){
  if(c.stage>=spec.stage&&(c.dao.channels[id]||0)<spec.max&&(!spec.previous||c.dao.channels[spec.previous]>0))add('dao','channel',id);
 }
 return result.sort((a,b)=>(a.actionId+':'+a.op+':'+a.targetId).localeCompare(b.actionId+':'+b.op+':'+b.targetId));
}
