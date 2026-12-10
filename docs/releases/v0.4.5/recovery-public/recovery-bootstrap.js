// Generated recovery bootstrap. It never reads or writes player storage.
const SOURCE='a69dd2daa50a2fb6d41175583e40cd285f788cd6',IDENTITY='468222781999adb5913c4f94ab641499fedae82d813ce7c0e2e177569a08b6e3';
function identifyController(){
 return new Promise(resolve=>{
  const controller=navigator.serviceWorker.controller;
  if(!controller){resolve(null);return}
  const channel=new MessageChannel();
  const finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value)};
  const timer=setTimeout(()=>finish(null),350);
  channel.port1.onmessage=event=>finish(event.data);
  try{controller.postMessage({type:'TTPT_RECOVERY_STATUS'},[channel.port2])}catch{finish(null)}
 });
}
async function start(){
 if('serviceWorker' in navigator&&isSecureContext){
  const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  await registration.update();
  const deadline=performance.now()+15000;
  let verified=false;
  while(performance.now()<deadline){
   const status=await identifyController();
   if(status?.ready===true&&status.mode==='readonly-recovery'&&status.source===SOURCE&&status.identity===IDENTITY){verified=true;break}
   await new Promise(resolve=>setTimeout(resolve,120));
  }
  if(!verified)throw Error('Chưa xác minh được bộ nhớ đệm của trang bảo toàn. Hãy đóng các thẻ game cũ rồi thử lại.');
  document.documentElement.dataset.recoveryWorker=IDENTITY;
 }else document.documentElement.dataset.recoveryWorker='unavailable';
 document.documentElement.dataset.recoveryArtifact=IDENTITY;
 await import('./recovery.js');
}
start().catch(error=>{
 document.documentElement.dataset.gate='unavailable';
 document.getElementById('recovery-slots')?.replaceChildren();
 const message=document.getElementById('gate-message');
 if(message)message.textContent='Chưa mở được trang bảo toàn. '+error.message+' Dữ liệu trên thiết bị vẫn được giữ nguyên.';
});
