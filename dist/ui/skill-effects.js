import {MASTER_SKILLS} from '../game/site-master/skill-catalog.js';

// Presentation tokens reuse the real catalog. No RNG, damage, clock or save owner.
const tokenFor=skill=>{
 const effects=skill.effects||[];
 if(skill.family==='summon'||effects.some(x=>x.type==='summon'))return 'summon';
 if(skill.category==='domain')return 'domain';
 if(effects.some(x=>x.type==='heal'))return 'heal';
 if(effects.some(x=>x.type==='shield'||x.status==='shield'))return 'shield';
 if(effects.some(x=>x.status==='burn'))return 'fire';
 if(effects.some(x=>x.status==='poison'))return 'poison';
 if(effects.some(x=>['freeze','stun','root','silence'].includes(x.status)))return 'control';
 return effects.some(x=>x.type==='damage')?'strike':'aura';
};
export const SKILL_FX_TOKENS=Object.freeze(Object.fromEntries(MASTER_SKILLS.map(s=>[s.id,tokenFor(s)])));
export const SKILL_FX_LIMIT=32;
export function skillFxBudget({performance='balanced',adaptiveMode='manual',motion=false,reducedMotion=false,enabled=true}={}){
 if(!enabled||motion||reducedMotion||performance==='economy'||adaptiveMode==='economy')return 0;
 return performance==='quality'&&adaptiveMode!=='balanced'?32:16;
}
const validCount=n=>Number.isSafeInteger(n)&&n>=0;
function snapshot(c){
 const b=c?.battle;
 if(c?.saveVersion!==8||typeof c.id!=='string'||b?.model!==2||b.masterRules!==2||typeof b.receipt!=='string'||!b.receipt||b.receipt.length>180)return null;
 const casts=b.masterRuntime?.casts;
 if(!casts||typeof casts!=='object'||Array.isArray(casts))return null;
 return {key:JSON.stringify([c.id,b.receipt]),counts:new Map(Object.entries(casts).filter(([id,n])=>Object.hasOwn(SKILL_FX_TOKENS,id)&&validCount(n)))};
}

// Observe only committed, visible cast counters. Initial/opened/restored battles
// establish a baseline; old or suppressed casts never queue for later playback.
export function createSkillEffects({get,context=()=>({}),page=()=>'',doc=globalThis.document,setTimer=setTimeout,clearTimer=clearTimeout}){
 let key=null,counts=new Map(),layer=null,disposed=false;
 const particles=new Set(),media=doc?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
 const remove=particle=>{if(!particles.delete(particle))return;clearTimer(particle.timer);particle.node.remove();};
 function clear(){for(const p of [...particles])remove(p);layer?.remove();layer=null;}
 function reset(){clear();key=null;counts=new Map();}
 function observe(current){key=current?.key??null;counts=current?.counts??new Map();}
 function burst(token,rect,amount){
  if(!layer){layer=doc.createElement('div');layer.className='skill-fx-layer';layer.setAttribute('aria-hidden','true');layer.setAttribute('inert','');doc.body.append(layer);}
  for(let i=0;i<amount;i++){
   const node=doc.createElement('i'),angle=(i*360/amount+22)*Math.PI/180;
   node.className='skill-fx-particle skill-fx-'+token;
   node.style.left=(rect.left+rect.width/2)+'px';node.style.top=(rect.top+Math.min(rect.height/2,100))+'px';
   node.style.setProperty('--fx-x',Math.round(Math.cos(angle)*Math.min(52,rect.width/4))+'px');
   node.style.setProperty('--fx-y',Math.round(Math.sin(angle)*38)+'px');
   node.style.setProperty('--fx-angle',Math.round(angle*180/Math.PI)+'deg');
   const particle={node,timer:null};particles.add(particle);layer.append(node);
   // Timeout cleanup also works when CSS animations are disabled or interrupted.
   particle.timer=setTimer(()=>remove(particle),700);particle.timer?.unref?.();
  }
 }
 function sync(){
  if(disposed)return {visible:0,budget:0,emitted:0};
  try{
   const current=snapshot(get()),settings=context(),root=doc?.documentElement;
   const budget=skillFxBudget({...settings,adaptiveMode:root?.dataset?.uiEffects||'manual',reducedMotion:!!media?.matches||root?.dataset?.uiMotion==='reduce'});
   if(!current||!doc?.body||doc.hidden||page()!=='combat'||settings.paused||!budget){reset();return {visible:0,budget,emitted:0};}
   const target=doc.querySelector('.arena .duel'),rect=target?.getBoundingClientRect();
   if(!rect||!Number.isFinite(rect.width)||!Number.isFinite(rect.height)||rect.width<=0||rect.height<=0){clear();observe(current);return {visible:0,budget,emitted:0};}
   if(current.key!==key){clear();observe(current);return {visible:0,budget,emitted:0};}
   if(particles.size>budget||layer&&!layer.isConnected)clear();
   let emitted=0;
   for(const [id,total] of current.counts){
    const previous=counts.get(id)||0;
    // A replayed/stale snapshot must never move the high-water mark backwards.
    counts.set(id,Math.max(previous,total));
    const perCast=budget===32?8:4,available=Math.floor((budget-particles.size)/perCast);
    const accepted=Math.min(Math.max(0,total-previous),available);
    for(let n=0;n<accepted;n++){burst(SKILL_FX_TOKENS[id],rect,perCast);emitted++;}
   }
   return {visible:particles.size,budget,emitted};
  }catch{
   // Decorative failures cannot turn a successful save/render into an error.
   reset();return {visible:0,budget:0,emitted:0};
  }
 }
 const hidden=()=>{if(doc.hidden)reset();};
 const changed=()=>reset();
 doc?.addEventListener?.('visibilitychange',hidden);
 media?.addEventListener?.('change',changed);
 return {sync,reset,dispose(){reset();disposed=true;doc?.removeEventListener?.('visibilitychange',hidden);media?.removeEventListener?.('change',changed);}};
}
