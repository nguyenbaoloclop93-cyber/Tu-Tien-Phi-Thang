import {validBreakthroughReceipts} from '../game/breakthrough-receipts.js';
import {skillFxBudget} from './skill-effects.js';
import {ASCENSION_TRIALS} from '../game/ascension-trials.js';
import {STAGES} from '../game/data.js';

export const BREAKTHROUGH_FX_LIMIT=1;
const safely=fn=>{try{return fn();}catch{return undefined;}};
function snapshot(c){
 if(c?.saveVersion!==8||typeof c.id!=='string'||!c.id||c.id.length>100)return null;
 const s=c.dao?.breakthroughs;
 if(!validBreakthroughReceipts(s))return null;
 const r=s?.receipts[0],visible=r&&!s.prepared&&r.serial>s.stabilizedSerial&&r.ownerId===c.id&&r.success&&r.to.stage===c.stage&&r.to.level===c.realmLevel;
 if(!visible)return {key:c.id,serial:s?.serial||0,receipt:null};
 const realm=STAGES[r.from.stage].realm,newRealm=realm!==STAGES[r.to.stage].realm;
 const trial=ASCENSION_TRIALS[realm]?.kind;
 const theme=newRealm&&r.from.level===60&&['thunder','final'].includes(trial)?'thunder':newRealm?'realm':'minor';
 return {key:c.id,serial:s.serial,receipt:{id:r.id,ownerId:r.ownerId,serial:r.serial,theme}};
}

// The inline receipt remains the static result. This observer decorates only a
// newly committed result already on screen, never old/imported/offline history.
export function createBreakthroughEffects({get,context=()=>({}),page=()=>'',doc=globalThis.document,setTimer=setTimeout,clearTimer=clearTimeout}){
 let key=null,highWater=0,layer=null,glow=null,disposed=false;
 const media=safely(()=>doc?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)'));
 function clear(){
  const previous=glow,oldLayer=layer;glow=null;layer=null;
  if(previous){safely(()=>clearTimer(previous.timer));safely(()=>previous.node.remove());}
  safely(()=>oldLayer?.remove());
 }
 function reset(){clear();key=null;highWater=0;}
 function observe(current){key=current?.key??null;highWater=current?.serial??0;}
 function frame(){
  const rect=doc.querySelector('[data-breakthrough-phase="stabilize"]')?.getBoundingClientRect();
  if(!rect||!['left','top','width','height'].every(k=>Number.isFinite(rect[k]))||rect.width<=0||rect.height<=0)return null;
  const width=doc.documentElement?.clientWidth||doc.defaultView?.innerWidth||rect.left+rect.width,height=doc.documentElement?.clientHeight||doc.defaultView?.innerHeight||rect.top+rect.height;
  const left=Math.max(0,rect.left),top=Math.max(0,rect.top),right=Math.min(width,rect.left+rect.width),bottom=Math.min(height,rect.top+rect.height);
  return right>left&&bottom>top?{left,top,width:Math.min(640,right-left),height:Math.min(360,bottom-top)}:null;
 }
 function illuminate(rect,quality,receipt){
  clear();
  layer=doc.createElement('div');layer.className='breakthrough-fx-layer';layer.setAttribute('aria-hidden','true');layer.setAttribute('inert','');doc.body.append(layer);
  const node=doc.createElement('i');node.className='breakthrough-fx-glow breakthrough-fx-'+quality+' breakthrough-fx-'+receipt.theme;
  for(const k of ['left','top','width','height'])node.style[k]=rect[k]+'px';
  const current={node,timer:null,receipt:JSON.stringify([key,receipt.ownerId,receipt.id])};glow=current;layer.append(node);
  current.timer=setTimer(()=>{if(glow===current)clear();},950);current.timer?.unref?.();
 }
 function sync(){
  if(disposed)return {visible:0,budget:0,emitted:0};
  try{
   const current=snapshot(get()),settings=context(),root=doc?.documentElement;
   const mode=settings.breakthroughEffect;
   const performance=settings.performance==='economy'||!['quality','balanced'].includes(mode)?settings.performance:mode;
   const allowance=skillFxBudget({...settings,performance,enabled:mode!=='off',adaptiveMode:root?.dataset?.uiEffects||'manual',reducedMotion:!!media?.matches||root?.dataset?.uiMotion==='reduce'}),budget=allowance?BREAKTHROUGH_FX_LIMIT:0;
   if(!current||!doc?.body||doc.hidden||page()!=='cultivate'||settings.paused||!budget){reset();return {visible:0,budget,emitted:0};}
   if(current.key!==key){clear();observe(current);return {visible:0,budget,emitted:0};}
   const previous=highWater;highWater=Math.max(highWater,current.serial);
   const rect=frame();
   if(!rect||!current.receipt||current.serial<previous){clear();return {visible:0,budget,emitted:0};}
   if(layer&&!layer.isConnected)clear();
   if(glow&&glow.receipt!==JSON.stringify([current.key,current.receipt.ownerId,current.receipt.id]))clear();
   // A commit can contain many auto attempts. Decorate its current inline
   // result once; never queue obsolete intermediate levels or replay renders.
   if(current.serial>previous){illuminate(rect,allowance===32?'quality':'balanced',current.receipt);return {visible:1,budget,emitted:1};}
   return {visible:Number(!!glow),budget,emitted:0};
  }catch{reset();return {visible:0,budget:0,emitted:0};}
 }
 const hidden=()=>{if(doc.hidden)reset();},changed=()=>reset();
 safely(()=>doc?.addEventListener?.('visibilitychange',hidden));
 safely(()=>media?.addEventListener?.('change',changed));
 safely(()=>doc?.defaultView?.addEventListener?.('pagehide',changed));
 return {sync,reset,dismiss:clear,dispose(){reset();disposed=true;safely(()=>doc?.removeEventListener?.('visibilitychange',hidden));safely(()=>media?.removeEventListener?.('change',changed));safely(()=>doc?.defaultView?.removeEventListener?.('pagehide',changed));}};
}
