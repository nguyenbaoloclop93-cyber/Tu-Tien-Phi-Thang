import {createUiAudio} from '../../dist/ui/audio-ui.js';
export const trustedAudioClick=()=>({type:'click',isTrusted:true});
function surface(){const listeners=new Map();return {addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);},removeEventListener(type,fn){listeners.get(type)?.delete(fn);},emit(type){for(const fn of listeners.get(type)||[])fn();}};}
export function combatAudioRig(options={}){
 const stored=new Map(Object.entries(options.initial||{})),nodes=[],doc={...surface(),hidden:false,defaultView:surface()};let contexts=0,resumes=0,attempts=0;
 const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const ctx={state:'suspended',currentTime:1,destination:{},resume(){resumes++;if(options.resume)return options.resume(ctx);ctx.state='running';return Promise.resolve();},
  createOscillator(){attempts++;if(options.failOscillator)throw Error('device failure');const node={frequency:param(),connect(){},disconnect(){},start(){node.started=true;},stop(at){node.stopAt=at;if(at===undefined)node.stopped=true;}};nodes.push(node);return node;},
  createGain(){return {gain:param(),connect(){},disconnect(){}};},close(){ctx.state='closed';return Promise.resolve();}};
 const audio=createUiAudio({read(key){if(options.readFailure)throw Error('read failure');return stored.get(key);},write(key,value){if(options.quota)throw Error('quota');stored.set(key,value);},visible:()=>!doc.hidden,createContext(){contexts++;return options.unsupported?null:ctx;}});
 return {audio,doc,stored,nodes,ctx,options,get contexts(){return contexts;},get resumes(){return resumes;},get attempts(){return attempts;},end(){for(const n of nodes)if(!n.ended){n.ended=true;n.onended?.();}},hide(hidden=true){doc.hidden=hidden;doc.emit('visibilitychange');}};
}
