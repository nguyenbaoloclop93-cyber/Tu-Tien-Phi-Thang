// QA-only classic script. Load before app.js on the isolated native-app route.
// It observes native AudioContext calls and trusted DOM input. It does not read
// a character, alter an event's trust, unlock a context, or call game code.
(()=>{
 if(typeof window==='undefined'||window.__ttptR16NativeAudioProbe)return;
 const entries=[],nodes=new Set(),wrapped=new WeakMap();let contexts=0,starts=0,resumes=0,peak=0,nextNode=0;
 const originalAudio=window.AudioContext,originalWebkit=window.webkitAudioContext;
 const snapshot=()=>({kind:'R16_NATIVE_APP_AUDIO_PROBE',contexts,resumes,starts,activeNodes:nodes.size,peakNativeNodes:peak,hidden:document.hidden,route:location.hash,
  settings:[...document.querySelectorAll('input[data-act="uiSound"],input[data-act="combatSound"]')].map(x=>({action:x.dataset.act,checked:x.checked})),events:entries.slice(-40),acousticOutputMeasured:false});
 const publish=()=>{const out=document.getElementById('r16-native-audio-proof');if(out)out.textContent=JSON.stringify(snapshot(),null,2);};
 const note=(type,data={})=>{entries.push({type,...data});if(entries.length>128)entries.shift();publish();};
 const instrument=context=>{
  contexts++;const create=context.createOscillator.bind(context),resume=context.resume.bind(context),close=context.close.bind(context);
  context.resume=(...args)=>{resumes++;note('resume-request',{state:context.state});const pending=resume(...args);pending.then(()=>note('resume-result',{state:context.state}),error=>note('resume-failure',{name:error.name}));return pending;};
  context.close=(...args)=>{note('close-request',{state:context.state});return close(...args);};
  context.createOscillator=()=>{
   const oscillator=create(),id=++nextNode,start=oscillator.start.bind(oscillator),stop=oscillator.stop.bind(oscillator);
   oscillator.addEventListener('ended',()=>{nodes.delete(id);note('ended',{id});});
   oscillator.start=(...args)=>{const result=start(...args);starts++;nodes.add(id);peak=Math.max(peak,nodes.size);note('start',{id,wave:oscillator.type,frequency:oscillator.frequency.value,active:nodes.size});return result;};
   oscillator.stop=(...args)=>{const result=stop(...args),immediate=args.length===0||args[0]<=context.currentTime;if(immediate)nodes.delete(id);note('stop',{id,immediate,active:nodes.size});return result;};
   return oscillator;
  };note('context-created',{state:context.state});return context;
 };
 const wrap=Original=>{
  if(typeof Original!=='function')return Original;if(wrapped.has(Original))return wrapped.get(Original);
  const Wrapped=new Proxy(Original,{construct(target,args,newTarget){return instrument(Reflect.construct(target,args,newTarget===Wrapped?target:newTarget));}});wrapped.set(Original,Wrapped);return Wrapped;
 };
 if(originalAudio)window.AudioContext=wrap(originalAudio);if(originalWebkit)window.webkitAudioContext=wrap(originalWebkit);
 window.__ttptR16NativeAudioProbe=Object.freeze({snapshot});
 document.addEventListener('click',event=>{
  const target=event.target.closest?.('[data-act],a[href^="#"]');if(!target)return;
  note('input',{isTrusted:event.isTrusted,eventType:event.type,action:target.dataset.act||target.getAttribute('href'),checked:target.matches('input')?target.checked:undefined});queueMicrotask(publish);
 },true);
 document.addEventListener('visibilitychange',event=>note('visibility',{isTrusted:event.isTrusted,hidden:document.hidden}));
 window.addEventListener('hashchange',event=>note('route',{isTrusted:event.isTrusted,hash:location.hash}));
 window.addEventListener('pagehide',event=>{note('pagehide',{isTrusted:event.isTrusted,persisted:event.persisted});queueMicrotask(publish);});
 const mount=()=>{
  if(document.getElementById('r16-native-audio-proof'))return;
  const details=document.createElement('details');details.setAttribute('data-r16-native-audio-probe','');details.innerHTML='<summary>R16 QA — native audio API evidence</summary><pre id="r16-native-audio-proof" aria-label="R16 native audio evidence"></pre>';
  document.body.append(details);publish();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
