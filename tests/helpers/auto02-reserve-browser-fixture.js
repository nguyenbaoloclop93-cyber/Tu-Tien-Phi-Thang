// Shared by the browser harness and its Node-only fixture preflight.
// Prerequisites and Qi are provisioned; this is not a natural progression run.
export function auto02ReserveBrowserFixture(engine,opt,name,surplus,now){
 const c=engine.createCharacter({name,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'core-reserve-r15'},now);
 c.stage=13;c.realmLevel=1;c.training=false;c.stones='100000';c.threshold=20;c.breakPlan={qiReserve:600};
 c.qi=String(engine.advanceInfo(c).need+BigInt(surplus));c.hp=engine.stats(c).hp;c.journey.mp=engine.stats(c).mana;
 for(const action of Object.values(c.optimization.automation.actions))action.enabled=false;
 opt.setAutomationAction(c,'AUTO-02',true,{minChance:100,minGrade:1},now);
 opt.configureAutomation(c,{enabled:true,offline:true,strategy:'custom',weights:{cultivation:100,combat:0,equipment:0,companions:0,reserve:0},budget:{periodLimit:'100000',reserveStones:'0',reservePercent:0,protectBreakthrough:false,itemLimit:999}},now);
 c.extensionForFuture={keep:['auto02-reserve',8,3]};return c;
}

export function reserveReadbackScript(base,id){
 if(!/^\/site-r4-qa-[a-f0-9]{16}\/$/.test(base))throw Error('Expected the fresh functional QA runtime prefix.');
 return `const [{verifyAccess},{rawSlot,selectCopy}]=await Promise.all([import(${JSON.stringify(base+'session.js')}),import(${JSON.stringify(base+'game/storage.js')})]);const pre=document.createElement('pre');pre.id='reserve-readback';try{if(await verifyAccess()!=='open')throw Error('Synthetic verification failed');const raw=await rawSlot(${JSON.stringify(id)}),before=JSON.stringify(raw),selected=selectCopy(raw);pre.textContent=JSON.stringify({raw,character:selected.c,recovered:selected.recovered,readPure:JSON.stringify(raw)===before});}catch(error){pre.textContent=JSON.stringify({error:String(error.message)});}document.body.append(pre);`;
}
