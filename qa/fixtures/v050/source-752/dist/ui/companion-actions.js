import {BEASTS,PUPPETS} from '../game/expansion/companion-catalog.js';
import {acquireBeast,identifyCompanionEgg,hatchCompanion,craftPuppet,deployCompanion,setCompanionStrategy,equipCompanion,trainCompanion,feedCompanion,chargePuppet,refineCompanionSkill,evolveCompanion,startCompanionExpedition,claimCompanionExpedition} from '../game/expansion/companions.js';
import {companionDialog} from './companion-views.js';
import {normalizeVitals} from '../game/stats.js';

export function companionControls(api){
 const {get,ctx,mutate,show,close,refresh,go,notify}=api;let selected=null;
 function identify(raw){const [kind,id,detail]=String(raw).split('~');const cat=kind==='beast'?BEASTS:kind==='puppet'?PUPPETS:null;if(!cat||!Object.hasOwn(cat,id))throw Error('Đồng hành không hợp lệ.');return {kind,id,detail}}
 function display(kind,id){selected={kind,id,owner:get().id};show(companionDialog(get(),kind,id),'companion')}
 async function handle(action,id){
  if(!action.startsWith('expCompanion')&&!action.startsWith('expBeast')&&!action.startsWith('expPuppet')&&!['expEggIdentify','expEggHatch'].includes(action))return false;
  const c=get();if(!c)return false;
  if(action==='expCompanionTab'){ctx.companionKind=id==='puppet'?'puppet':'beast';close();go('companions');return true}
  if(action==='expCompanionCultivate'){close();go('cultivate');return true}
  if(action==='expCompanion'){const p=identify(id);display(p.kind,p.id);return true}
  if(action==='expEggIdentify'||action==='expEggHatch'||action==='expCompanionTripClaim'){
   await mutate(v=>action==='expEggIdentify'?identifyCompanionEgg(v):action==='expEggHatch'?hatchCompanion(v):claimCompanionExpedition(v));close();refresh();return true;
  }
  if(action==='expBeastEgg'||action==='expBeastCapture'||action==='expPuppetCraft'){
   await mutate(v=>action==='expPuppetCraft'?craftPuppet(v,id):acquireBeast(v,id,action==='expBeastCapture'?'capture':'egg'));close();go('companions');notify('Đã tạo khế ước đồng hành.');return true;
  }
  if(action==='expPuppetCharge'){await mutate(v=>chargePuppet(v,id));display('puppet',id);refresh();return true}
  if(action==='expCompanionTrip'){await mutate(v=>startCompanionExpedition(v,id));close();refresh();return true}
  const {kind,id:companion,detail}=identify(id);
  await mutate(v=>{
   if(action==='expCompanionDeploy'){const s=v.expansion.companions,k=kind==='beast'?'activeBeast':'activePuppet';deployCompanion(v,kind,s[k]===companion?null:companion);normalizeVitals(v)}
   else if(action==='expCompanionFeed')feedCompanion(v,kind,companion);
   else if(action==='expCompanionTrain'||action==='expCompanionTrain20')trainCompanion(v,kind,companion,action.endsWith('20')?20:1);
   else if(action==='expCompanionEvolve')evolveCompanion(v,kind,companion);
   else if(action==='expCompanionStrategy')setCompanionStrategy(v,kind,companion,detail);
   else if(action==='expCompanionSkill')refineCompanionSkill(v,kind,companion,detail);
   else if(action==='expCompanionUnequip')equipCompanion(v,kind,companion,detail,true);
   else throw Error('Thao tác đồng hành không hợp lệ.');
  });display(kind,companion);refresh();return true;
 }
 return {handle,formIds:['expCompanionGearForm'],submit(form){const pending=selected&&{...selected},data=new FormData(form);return async()=>{if(!pending||get()?.id!==pending.owner)throw Error('Hãy mở lại cửa sổ đồng hành.');await mutate(c=>equipCompanion(c,pending.kind,pending.id,String(data.get('uid'))));display(pending.kind,pending.id);refresh();notify('Đã trang bị cho đồng hành.')}} ,change(){return false},input(){return false}};
}
