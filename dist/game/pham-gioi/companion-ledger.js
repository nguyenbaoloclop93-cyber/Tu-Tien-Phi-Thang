// Observations begin when the player opens the companion operations ledger.
// This module deliberately has no dependency on the companion catalog/engine.
export const companionLedger=c=>c.phamGioi?.companions?.operations;
export const ledgerKind={pet:'pets',puppet:'puppets',artifact:'artifacts'};
export function companionProfile(c,kind,id,now=c.lastAt){
 const s=companionLedger(c);if(!s||!Object.hasOwn(ledgerKind,kind))return null;
 const map=s[ledgerKind[kind]];
 return map[id]??=( {firstAt:now,lastAt:now,battles:0,wins:0,casts:0,damage:0,activeMs:0,expeditions:0,bond:0,careDay:-1,careCount:0,energySpent:0,energyReceived:0,chargeCarry:0,opportunities:0,withheld:0,overlaps:0,spent:'0',items:{},behavior:'cycle',mode:'legacy',policy:'always',threshold:50} );
}
export const counterAdd=(o,k,n)=>{o[k]=Math.min(Number.MAX_SAFE_INTEGER,(o[k]||0)+Math.max(0,Math.floor(n)));};
export function observeCompanionInvestment(c,kind,id,before,now=c.lastAt){
 if(!companionLedger(c))return;
 const p=companionProfile(c,kind,id,now);if(!p)return;
 const spent=BigInt(before.stones)-BigInt(c.stones);if(spent>0n)p.spent=String((BigInt(p.spent)+spent)<10n**500n?BigInt(p.spent)+spent:10n**500n-1n);
 for(const [key,n] of Object.entries(before.inventory||{})){const used=n-(c.inventory[key]||0);if(used>0)counterAdd(p.items,key,used);}
 const energy=c.companions?.puppets?.[id]?.energy;
 if(kind==='puppet'&&Number.isSafeInteger(energy)&&Number.isSafeInteger(before.energy)&&energy>before.energy)counterAdd(p,'energyReceived',energy-before.energy);
 p.lastAt=now;
}
export function rechargePuppetEnergy(c,id,ms,cap=1000,rateMilliPerSecond=2000){
 const state=c.companions?.puppets?.[id];if(!state||ms<=0)return false;
 const p=companionLedger(c)?.puppets?.[id];
 // Preserve energy above a lowered effective cap; recharge never debits it.
 if(state.energy>=cap){if(state.energyCarry!==undefined)state.energyCarry=0;if(p)p.chargeCarry=0;return true;}
 // Older opt-in profiles kept the fraction in chargeCarry (1/1000 energy).
 // Import it only when the canonical per-puppet field (1/1000000) is absent.
 // Thereafter the profile is a mirror, so changing modes cannot replay it.
 const carry=state.energyCarry??((p?.chargeCarry||0)*1000);
 const total=carry+ms*rateMilliPerSecond,gain=Math.min(cap-state.energy,Math.floor(total/1000000));
 state.energy+=gain;state.energyCarry=state.energy===cap?0:total%1000000;
 if(p){p.chargeCarry=Math.floor(state.energyCarry/1000);if(p.mode!=='legacy')counterAdd(p,'energyReceived',gain);}
 return true;
}
export function rechargeObservedPuppet(c,id,ms){
 const p=companionLedger(c)?.puppets?.[id];if(!p||p.mode==='legacy')return false;
 return rechargePuppetEnergy(c,id,ms);
}
