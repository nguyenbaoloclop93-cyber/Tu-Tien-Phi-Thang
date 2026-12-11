export function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};}
export const flush=()=>new Promise(resolve=>setImmediate(resolve));
export function click(kind='control',options={}){
 const dataset=kind==='navigation'?{nav:'settings'}:kind==='control'?{act:'close'}:kind==='signout'?{act:'signout'}:{uiAudio:kind};
 const target={dataset,disabled:options.disabled===true,getAttribute:key=>key==='aria-disabled'&&options.ariaDisabled?'true':null};
 target.closest=()=>target;
 return {type:'click',isTrusted:true,button:0,defaultPrevented:false,target,...options};
}
export function audioMock({state='running',resumeGate=null,failAt='',closeReject=false}={}){
 const contexts=[],trace=[];
 const parameter=label=>({value:0,calls:[],setValueAtTime(value,time){if(failAt==='envelope'&&label==='voice')throw Error('Synthetic audio parameter failure');this.calls.push(['set',value,time]);},linearRampToValueAtTime(value,time){this.calls.push(['ramp',value,time]);}});
 function createContext(){
  trace.push('create');if(failAt==='constructor')throw Error('Synthetic constructor failure');
  const context={state,currentTime:10,destination:{destination:true},gains:[],oscillators:[],resumeCalls:0,closeCalls:0,onstatechange:null,
   createGain(){
    if(failAt==='master'&&!this.gains.length||failAt==='voiceGain'&&this.gains.length)throw Error('Synthetic gain failure');
    const gain={gain:parameter(this.gains.length?'voice':'master'),connected:null,disconnects:0,connect(target){this.connected=target;if(failAt==='connect'&&context.gains.length>1)throw Error('Synthetic connect failure');},disconnect(){this.disconnects++;this.connected=null;}};
    this.gains.push(gain);return gain;
   },
   createOscillator(){
    if(failAt==='oscillator')throw Error('Synthetic oscillator failure');
    const oscillator={frequency:parameter('frequency'),type:'',connected:null,disconnects:0,starts:[],stops:[],onended:null,connect(target){this.connected=target;},disconnect(){this.disconnects++;this.connected=null;},start(time){if(failAt==='start')throw Error('Synthetic start failure');this.starts.push(time);},stop(time){this.stops.push(time);if(failAt==='stop')throw Error('Synthetic stop failure');},end(){this.onended?.();}};
    this.oscillators.push(oscillator);return oscillator;
   },
   resume(){this.resumeCalls++;trace.push('resume');if(failAt==='resume')return Promise.reject(Error('Synthetic resume failure'));if(resumeGate)return resumeGate.promise;this.state='running';return Promise.resolve();},
   close(){this.closeCalls++;trace.push('close');this.state='closed';return closeReject?Promise.reject(Error('Synthetic close failure')):Promise.resolve();}
  };
  contexts.push(context);return context;
 }
 return {contexts,trace,createContext};
}
